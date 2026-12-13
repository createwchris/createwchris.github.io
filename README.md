# createwithchris.com — your new site

Everything is already built. `site/` is the finished website (plain files, no database, no logins, no monthly fees).

## Go live (about 15 minutes, one time)

1. **Add your photos** (optional now, you can do it later). Put image files in `site/images/` with these exact names (jpg, png, webp or avif all work):
   - Projects: `cdk`, `colorado`, `forterra`, `eyeq`
   - Blog covers (in `site/images/posts/`): `dont-sweat-the-pink-bottle`, `ai-and-ml-in-real-life`, `the-manager-becomes-the-product`, `my-first-startup`, `expanding-passionate-segments-midsize-trucks`, `overland-from-the-factory`
   - Images inside posts: `posts/<post-name>-1`, `-2`, ... (in order of appearance). Without a file, that spot is simply hidden.
   - Missing images show a tasteful green/grey placeholder.
2. **Résumé:** `site/resume.pdf` is the résumé PDF you sent me. Replace it with your latest if you like.
3. **Follow GITHUB-SETUP.md** (GitHub Pages hosting). Quick preview alternative: app.netlify.com/drop, drag the `site` folder.
4. In Netlify: **Domain management → Add a domain → createwithchris.com**. Netlify shows DNS records (or nameservers). Enter them where you registered the domain. HTTPS turns on automatically (can take up to an hour).
5. Check the preview, then **cancel the WordPress/Elementor hosting before its January renewal** (keep the domain registration).

Cost: $0 hosting (Netlify free tier) + your domain renewal. Cloudflare Pages also works the same way (upload `site` folder) if you prefer.

## Updating the site later

- **New blog post:** copy any file in `source/content/posts/`, edit it (title, date, slug, category, excerpt, then your text), run `node build.mjs` inside `source/`, then drag the `site` folder to Netlify again. Or just send the post to Claude and ask for it to be added.
- **Edit wording:** home page text is in `source/content/site.json`; case studies are in `source/content/creations/`. Same rebuild + re-upload.
- Newest 3 posts appear on the home page automatically.

## What's included
Home (hero, marquee, experience strip, Creations, Competencies, Commentary, contact), 4 case study pages with related commentary, blog index + 6 posts, mobile layout, sitemap, robots.txt, 404 page, SEO tags, and `_redirects` that forward all your old WordPress URLs (including the résumé PDF) to the new ones.

## Please double-check
- Colorado badge now reads **MotorTrend Truck of the Year 2024** (matches your outcomes list; the old doc header said 2023).
- CDK badge is **$2M+** per your edited case study (your Framer build showed $1M+).
- "Related commentary" picks on each case study are my suggestions; change `related:` in the case study file.
- Contact is a simple email button (no form to maintain).
