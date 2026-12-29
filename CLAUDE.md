# createwithchris.com: instructions for Claude

Static portfolio site for Chris Allen (createwithchris.com), hosted on GitHub Pages from this repo (`createwchris/createwchris.github.io`, branch `main`). Pushing to `main` runs `.github/workflows/pages.yml`, which runs `node source/build.mjs` and publishes `site/`. Edit sources under `source/`, never hand-edit the built files in `site/` (except images in `site/images/`).

## Publishing a Commentary post (the usual request)
1. **Start:** if the repo isn't in the session yet, attach it with `add_repo` (owner `createwchris`, repo `createwchris.github.io`, access `push`), clone it, and run `register_repo_root`.
2. **Template:** when Chris says he wants to write a post, give him the header to fill in (copy of `source/templates/post-template.md`) and ask for: title, date (`Month D, YYYY`; ask, don't assume), category (one word), one-sentence excerpt, and whether he has a cover image. Slug = lowercase title words with dashes. He writes the body in a Claude doc or Word file.
3. **Wording:** his text is his own. Change ONLY blatant spelling or grammar errors; list anything else as a suggestion and leave it. Keep curly quotes and ellipses as written (convert Word with `pandoc -t markdown-smart --wrap=none`). Then diff the built page text against his document to confirm only intended changes.
4. **Files:** `source/content/posts/NN-<slug>.md` (next number; header `title/date/slug/category/excerpt`, optional `short_title`, then `# Title`, then body). Links are `[text](url)`; the build makes them open in a new tab. Images inside a post: `*(Image: caption)*` on its own line plus `site/images/posts/<slug>-1.webp`, `-2`, ... in order. Never put non-post files in `source/content/posts/`.
5. **Cover:** `site/images/posts/<slug>.webp` (1600 px wide, under 400 KB). Use his image if he supplies one; otherwise `python3 -I source/tools/make_cover.py <slug> "<LABEL>"` (logo on brand green).
6. **Check:** `node source/build.mjs`, confirm the post page and the Commentary/home cards build, and look at the page.
7. **Approval, then publish:** show Chris the title, date, category, excerpt, cover and any suggestions. Only after he says go: commit the post file(s) and image(s) only, `git pull --rebase`, push to `main`. If the deploy step fails (GitHub Pages "Deployment failed, try again later"), tell him to start a fresh run: Actions > Publish site > Run workflow. Tell him to hard-refresh (Ctrl+Shift+R) to see it.

## Site facts
- Design: dark green `#0C1E10`, surface `#132818`, border `#1E3E24`, accent orange `#D4580C`, text `#E8EDE9`, muted `#6B8B70`; DM Sans (self-hosted).
- Page text lives in `source/content/site.json` (home page copy, tools, redirects), `source/content/creations/*.md` (case studies) and `source/build.mjs` (layout and a few strings). Styles: `source/assets/style.css`.
- Photos: `site/images/` named per `README.md`; the site finds them by file name.
- The old WordPress site is archived under `site/archive/wordpress-2025/`; the build rewrites its links to stay inside the archive. Leave it alone.
- Chris's standing preferences: minimal effort and setup on his side; follow approved mockups exactly; do not change the copyright year; the site showcases his work only (no "open to opportunities" wording, keep copy evergreen); links in posts open in a new tab.
- Do not push anything except what he asked for. Do not delete branches (the proxy can't), and never force-push `main`.
