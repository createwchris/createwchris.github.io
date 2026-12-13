# Everything on GitHub (account → live site), ~30 min one time

GitHub stores the files AND hosts the site (GitHub Pages, free). Every time you save a change, it rebuilds and publishes automatically.

## 1. Create your GitHub account
1. github.com → **Sign up**. Choose a professional username (it shows in your repo URL). Verify your email.

## 2. Put the project on GitHub (GitHub Desktop, no terminal)
1. Install from desktop.github.com and **sign in**.
2. Unzip the package. **File → Add local repository…** → choose the `createwithchris-site` folder → when it says it isn't a repository, click **create a repository**. Name: `createwithchris`. Click **Create**.
3. **Commit to main** (summary "Initial site"), then **Publish repository**. Leave "Keep this code private" **unchecked**.

## 3. Turn on GitHub Pages
1. On github.com open your repo → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Click the **Actions** tab. The "Publish site" run should be going (or click it → *Run workflow*). When it shows a green check (~1 min), your site is live at `https://<your-username>.github.io/createwithchris/` (this temporary address won't look right — images/styles use root paths — so move straight on to the domain).

## 4. Connect createwithchris.com
1. Repo → **Settings → Pages → Custom domain** → enter `createwithchris.com` → **Save**.
2. At your domain registrar's DNS settings, add:
   - **A records** for `@` (the bare domain): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **CNAME** for `www` → `<your-username>.github.io` (username only, no repo name)
   - Delete any old A/CNAME records pointing at your WordPress host.
3. Back in Settings → Pages, wait for the DNS check to pass, then tick **Enforce HTTPS** (certificate can take up to an hour).

## Adding a blog post (no terminal)
1. On github.com open `source/content/posts/` → **Add file → Create new file** → name it `07-my-post.md`.
2. Paste the header from any existing post (title, date, slug, category, excerpt between `---` lines) and write your post below it.
3. **Commit changes**. About a minute later it's live. Cover image: **Add file → Upload files** into `site/images/posts/` named `<slug>.jpg`.

## Photos
Copy files into `site/images/` (names in README.md). With GitHub Desktop: copy files in, then **Commit** and **Push origin**.

## Preserve the old WordPress site (do this BEFORE cancelling hosting in January)
1. In WordPress install the free **Simply Static** plugin → Settings → Destination URLs: **Relative paths** → Generate and download the zip.
2. Unzip into `site/archive/wordpress-2025/`, commit and push with GitHub Desktop (large — GitHub Desktop handles it; the browser uploader does not).
3. It will be viewable at createwithchris.com/archive/wordpress-2025/ and hidden from Google (robots.txt).
4. The export's `wp-content/uploads` folder contains your original photos for the new site. Also take a full backup with **UpdraftPlus**.

## Old links
Old WordPress addresses (e.g. `/dont-sweat-the-pink-bottle/`) forward to the new pages via small forwarding pages the build creates automatically. The old résumé PDF address serves your current `resume.pdf`.
