"""
audit.py - Em-dash and AI-slop audit for tutorials-site content.

Run after every build to catch voice violations before shipping.

Usage:
    python audit.py                       # audit dist/ + src/content/
    python audit.py --src src/content     # audit source only
    python audit.py --dist dist           # audit built HTML only
    python audit.py --strict              # exit 1 on any violation

Designed for Brian Ackerman's voice profile (em-dash ban, AI-slop don't-list).
For other voices, edit SLOP_PHRASES below.
"""

import argparse
import os
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------------------
# Em-dash audit (the hard floor)
# ---------------------------------------------------------------------------

EM_DASH = "\u2014"


def count_em_dashes_in_text(text: str) -> int:
    """Count em-dashes, excluding code blocks and the --Brian sign-off."""
    # Strip fenced code blocks
    text = re.sub(r"```.*?```", "", text, flags=re.DOTALL)
    # Strip inline code
    text = re.sub(r"`[^`]+`", "", text)
    # The double-hyphen sign-off --Brian is not an em-dash
    text = text.replace("--Brian", "")
    return text.count(EM_DASH)


def audit_em_dashes(path: Path) -> list[tuple[int, str]]:
    """Return list of (line_number, context) for every em-dash in the file."""
    issues = []
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return issues
    # Strip fenced code blocks for line-by-line scan but keep line numbers
    in_code_block = False
    for i, line in enumerate(text.splitlines(), 1):
        if line.strip().startswith("```"):
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue
        # Skip the --Brian sign-off pattern
        cleaned = line.replace("--Brian", "")
        if EM_DASH in cleaned:
            for m in re.finditer(rf".{{0,40}}{EM_DASH}.{{0,40}}", cleaned):
                issues.append((i, m.group(0)))
    return issues


# ---------------------------------------------------------------------------
# AI-slop audit (the soft floor)
# ---------------------------------------------------------------------------

SLOP_PHRASES = [
    r"\bin today's\b",
    r"\blet's dive in\b",
    r"\binnovative\b",
    r"\brevolutionary\b",
    r"\bgame-changing\b",
    r"\bunlock the power\b",
    r"\belevate your\b",
    r"\bthe future of\b",
    r"\bdelve into\b",
    r"\bharness the potential\b",
    r"\brobust\b",
    r"\bseamless\b",
    r"\bcutting-edge\b",
    r"\bnext-generation\b",
    r"\bparadigm shift\b",
    r"\bsynergy\b",
    r"\bleverage\b",
    r"\bat the end of the day\b",
    r"\bcircle back\b",
    r"\blow-hanging fruit\b",
    r"\bmove the needle\b",
    r"\bbest-in-class\b",
    r"\bworld-class\b",
    r"\bstreamline\b",
    r"\bsynergize\b",
    r"\boperationalize\b",
    r"\bvalue-add\b",
    r"\bideate\b",
    r"\bactionable insights\b",
    r"\bthought leader\b",
    r"\bI'm passionate about\b",
    r"\bI'm excited to announce\b",
    r"\bI cannot wait to\b",
    r"^Furthermore,",
    r"^Moreover,",
    r"^Additionally,",
    r"^In conclusion,",
    r"^To summarize,",
    r"^In summary,",
    r"\bIt is important to note that\b",
    r"\bAs we navigate\b",
    r"\bthe realm of\b",
    r"\bwhen it comes to\b",
]

# Markers that indicate the slop phrase is being quoted and rejected, not used.
# Reuse from voice-of-brian / static-blog-from-scratch skill heuristics.
DEFENSIVE_MARKERS = [
    r"I will not ",
    r"I will never ",
    r"I do not ",
    r"I don't ",
    r"I cut them on sight",
    r"in any form\. no\.",
    r"explicit rejection",
    r"veto",
    r"don't",
    r"reject",
    r"what to skip",
    r"AI-?tell",
    r"AI-?slop",
    r"AI slop like",
    r"slop like",
    r"banned",
    r"No \"",
    r"no '",
]


def is_defensive_reference(context: str) -> bool:
    """Return True if the slop phrase appears in a defensive context
    (a don't-list, a quoted reject, etc.)."""
    for marker in DEFENSIVE_MARKERS:
        if re.search(marker, context, re.IGNORECASE):
            return True
    return False


def audit_slop(path: Path) -> list[tuple[int, str, str]]:
    """Return list of (line_number, phrase, line_text) for slop violations."""
    issues = []
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return issues

    # Strip frontmatter
    text = re.sub(r"^---\n.*?\n---\n", "", text, flags=re.DOTALL)
    # Strip fenced code blocks
    text_no_code = re.sub(r"```.*?```", "", text, flags=re.DOTALL)

    # Track which lines are blockquotes (lines starting with >)
    in_blockquote = False
    for i, line in enumerate(text_no_code.splitlines(), 1):
        stripped = line.lstrip()
        if stripped.startswith(">"):
            in_blockquote = True
            continue
        if not stripped:
            in_blockquote = False
            continue
        # Check if the line is in a "don't list" / "veto" / "what I will not do" section.
        # The simplest heuristic: if the line itself starts with "I do not" or
        # "I will not" or "no 'innovative'" style patterns, skip.
        line_lower = line.lower()
        if any(re.search(m, line_lower) for m in DEFENSIVE_MARKERS):
            continue
        if in_blockquote:
            continue

        for pattern in SLOP_PHRASES:
            m = re.search(pattern, line, re.IGNORECASE)
            if m:
                # Check 200 chars of preceding context for defensive markers
                # (across the whole file, simplified to current line for performance)
                if is_defensive_reference(line):
                    continue
                issues.append((i, pattern, line.strip()[:120]))
                break  # one report per line is enough

    return issues


# ---------------------------------------------------------------------------
# Audit runner
# ---------------------------------------------------------------------------


def audit_directory(root: Path, extensions: tuple[str, ...]) -> dict[str, dict]:
    """Walk root, audit every file with matching extension. Return issues per file."""
    results = {}
    for dirpath, _, files in os.walk(root):
        for f in files:
            if not f.endswith(extensions):
                continue
            p = Path(dirpath) / f
            em = audit_em_dashes(p)
            sl = audit_slop(p)
            if em or sl:
                results[str(p)] = {"em_dashes": em, "slop": sl}
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit tutorials site for em-dashes and AI slop.")
    parser.add_argument("--src", default="src/content", help="Source content directory")
    parser.add_argument("--dist", default="dist", help="Built HTML directory")
    parser.add_argument("--strict", action="store_true", help="Exit 1 on any violation")
    args = parser.parse_args()

    all_issues = {}
    src_path = Path(args.src)
    dist_path = Path(args.dist)

    if src_path.exists():
        all_issues.update(audit_directory(src_path, (".md",)))
    if dist_path.exists():
        all_issues.update(audit_directory(dist_path, (".html",)))

    if not all_issues:
        print("Clean. No em-dashes or AI-slop violations found.")
        return 0

    total_em = sum(len(v["em_dashes"]) for v in all_issues.values())
    total_sl = sum(len(v["slop"]) for v in all_issues.values())

    print(f"Found {total_em} em-dashes and {total_sl} AI-slop hits across {len(all_issues)} files.\n")
    for path, issues in all_issues.items():
        print(f"=== {path}")
        for line_no, ctx in issues["em_dashes"]:
            print(f"  em-dash @ line {line_no}: ...{ctx}...")
        for line_no, phrase, line in issues["slop"]:
            print(f"  slop [{phrase}] @ line {line_no}: {line}")
        print()

    return 1 if args.strict and (total_em or total_sl) else 0


if __name__ == "__main__":
    sys.exit(main())
