# DEPLOYMENT - ctrlaltbrian.com

The new Astro site (635 pages) is built, committed, pushed, and packaged.
The domain currently serves the OLD static site from Hostinger.

## What's ready

- `D:/hermes/ctrlaltbrian-astro/dist/` - full build, verified (211 tutorials + books/courses/tags)
- `D:/hermes/ctrlaltbrian-astro/dist-upload.zip` (3.7 MB) - for hPanel File Manager upload
- GitHub repo `bjackerman/makercode` (private) with deploy workflow (`.github/workflows/deploy.yml`) + CNAME already pushed

## Path A - Hostinger upload (fastest, ~10 min)

1. hPanel → Files → File Manager → open `public_html` (or the folder serving ctrlaltbrian.com)
2. Delete/move the old site files (index.html, style.css, posts/, etc.) - keep a backup folder
3. Upload `dist-upload.zip`, extract into `public_html`, delete the zip
4. Done - check https://ctrlaltbrian.com

## Path B - GitHub Pages (keeps repo as deploy source)

1. Repo → Settings → Pages → Source: **GitHub Actions**
2. Registrar DNS for ctrlaltbrian.com:
   - A records: `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - CNAME: `www` → `bjackerman.github.io`
3. Remove/replace existing Hostinger A records. DNS propagates 5-60 min.
4. Push any commit (or Actions → Deploy → Run) and the site goes live automatically.

## After deploy (either path)

- Verify: https://ctrlaltbrian.com/tutorials/ and /tutorials/esp32-bh1750-ambient-light/
- Sitemap: https://ctrlaltbrian.com/sitemap-index.xml (submit to Google Search Console)
- robots.txt points at the sitemap already

## FTP credentials

If you want me to deploy for you (Path A automated), send the FTP/SSH host + user (password via vault save prompt) and I'll push it up.