# Get novaclient.js.org — step by step

This folder (`C:\NovaHQ\NovaClient\github-pages\`) is your finished GitHub Pages site.
It already contains a `CNAME` file with `novaclient.js.org` in it.

## 1. Create the GitHub repo

1. Create a free account at <https://github.com> (turn on 2FA in Settings → Password and authentication).
2. **New repository** → name it anything, e.g. `novaclient-site` → **Public** → Create.
   (Name doesn't matter because js.org will be the public address.)

## 2. Put these files in the repo root

Easiest reliable way (the launcher zip is 62 MB — too big for the web uploader's 25 MB limit):

- **GitHub Desktop** (free): Clone the empty repo, copy everything from this
  `github-pages` folder into the cloned folder (overwrite), commit, push.
- Or **git CLI**: `git init` here, add/commit/push to the repo remote.

Don't skip files: `index.html`, `CNAME`, `assets/…`, `downloads/…` must all land in the repo root.

## 3. Turn on Pages

Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, Folder: `/ (root)` → Save.
Wait a minute, then visit `https://YOUR-USERNAME.github.io/novaclient-site/` — the site should be live there.

Also in Settings → Pages set **Custom domain** to `novaclient.js.org` and tick **Enforce HTTPS** once GitHub offers it.
It won't verify until step 4's DNS exists — that's expected.

## 4. Claim novaclient.js.org (the PR)

1. Go to <https://github.com/js-org/js.org>, Fork it (top-right).
2. Open `cnames_active.js` in your fork, find the alphabetical spot for `novaclient`
   (look for entries starting with "nova…"), and add exactly this line:

   ```js
   "novaclient": "YOUR-USERNAME.github.io",
   ```

   (Replace `YOUR-USERNAME` with your GitHub username. Keep the trailing comma and the file's formatting.)
3. Commit to your fork, then open a Pull Request against `js-org/js.org` (`master`).
   Suggested PR title: `Add novaclient.js.org`
   Suggested body: "NovaClient — a free Minecraft launcher. Site: username.github.io/novaclient-site, custom domain set. Thanks!"
4. Wait for a maintainer to merge (usually 1–3 days). They may ask questions on the PR — answer them; it's mostly anti-spam checks.

## 5. After the merge

- DNS propagates within minutes–hours. `https://novaclient.js.org` should load the site.
- In repo Settings → Pages, confirm the custom domain shows **Verified** and **Enforce HTTPS** is on.
- Tell me it's live and I'll update the site's canonical/OG URLs from `novaclient.com` to
  `novaclient.js.org`, re-pin the CSP hash if needed, and do a final link check.

## Updating the site later

Edit files in `C:\NovaHQ\NovaClient\website\` first (that's the source of truth),
then copy changed files into this folder and push. For launcher updates, replace
`downloads/novaclient-V<version>.jar` (+ the versioned release exe) here the same way, and update the hashes on the page.
