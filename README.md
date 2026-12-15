# NovaClient.com — website

Production static download site for the NovaClient launcher and mod.
No backend, no database, no accounts, no cookies, no trackers — by design.
Everything is served as static files behind HTTPS with strict security headers.

## Project overview

- **Purpose:** let anyone download the current NovaClient launcher (`.zip`) and the
  standalone Fabric 26.3 mod jar (`novaclient-V1.2.4.jar`), and learn what NovaClient does.
- **Stack:** semantic HTML5 + a single shared stylesheet + two small vanilla-JS files.
  Zero runtime dependencies, zero build step, zero third-party scripts.
- **Privacy posture:** the site collects nothing. The help chat is a local rule-based
  widget; no keystrokes, searches or clicks leave the visitor's browser.

## Architecture

```
website/
├── index.html              Landing page (hero, features, gallery, explorer demo,
│                           safety/VirusTotal proof, install steps, FAQ, chatbot shell)
├── 404.html                Branded not-found page (served by the host for unknown paths)
├── privacy.html            Privacy policy (no-cookies / no-tracking statement)
├── terms.html              Terms of use
├── robots.txt              Crawl rules + sitemap reference
├── sitemap.xml             https://novaclient.com/ (+ privacy/terms)
├── _headers                CSP/HSTS/cache rules for Cloudflare Pages & Netlify
├── .gitignore              Secrets/build artefacts exclusions
├── assets/
│   ├── css/styles.css      All presentation (single stylesheet, no inline styles)
│   ├── js/main.js          Petals canvas, reveal-on-scroll, counters, hero tilt,
│   │                       gallery tabs, module explorer demo, download toast
│   ├── js/chat.js          Help chatbot (local knowledge base, textContent-only rendering)
│   ├── home.png            Launcher screenshot (hero + gallery)
│   ├── installations.png   ┐
│   ├── mods.png            │
│   ├── modpacks.png        │  Gallery screenshots (page captures, account details blurred)
│   ├── nova-page.png       │
│   ├── lab.png             │
│   ├── account.png         │  (username/UUID blurred before publishing)
│   └── settings.png        ┘
│   ├── nova.png            Logo
│   └── nova.ico            Favicon
└── downloads/
    ├── NovaClient-V<version>.exe  Launcher (single file, versioned; release asset)
    └── novaclient-V<version>.jar  Standalone Fabric 26.3 mod
```

Request flow at runtime: browser → CDN/host (TLS) → static files. No API, no server code,
so there is no database, session, or auth surface to attack. The only dynamic behaviour
(petals, gallery, explorer demo, chat) runs locally in the visitor's browser.

## Local development

No build step. Either open `index.html` directly, or serve the folder:

```powershell
cd C:\NovaHQ\NovaClient\website
python -m http.server 8000
# visit http://localhost:8000
```

Editing rules that keep the security posture intact:

- **No inline `<script>` / `style=`** — everything lives in `assets/js/*` and
  `assets/css/styles.css` so the strict CSP in `_headers` holds (the one exception is the
  JSON-LD block, which is hash-pinned in the CSP; recompute its hash after editing it —
  command below).
- **User-controlled text is only ever written with `textContent`** (chat log, explorer).
  The gallery caption uses `innerHTML` with values copied from our own static
  `data-cap` attributes — never feed user input into it.
- Keep the chat knowledge base factual: it may only state things the shipped
  launcher/mod actually does.

## Environment variables

None are required — the site is fully static. For reference, the only values that
change per environment are handled by the host, not by code:

| Variable | Required | Purpose |
|---|---|---|
| *(none)* | — | No secrets, API keys, or config are used by this site. If you ever add analytics, do it only behind the consent rules in the privacy policy and document it here first. |

## Environments

| Environment | How | URL |
|---|---|---|
| Development | `python -m http.server 8000` locally | `http://localhost:8000` |
| Staging | A preview deployment on your host (Cloudflare Pages preview / Netlify deploy preview) | `*.pages.dev` / `*.netlify.app` |
| Production | Custom domain on the same host | `https://novaclient.com` |

## Deployment

### Cloudflare Pages (recommended — free SSL + custom domain)

1. Register/check `NovaClient.com` at any registrar (Cloudflare Registrar sells at cost).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Upload assets** → upload the
   zipped contents of this `website` folder.
3. Project → **Custom domains** → add `NovaClient.com` and `www.NovaClient.com`.
   Cloudflare provisions DNS + HTTPS automatically. The `_headers` file in this repo is
   picked up automatically (HSTS, CSP, cache rules).
4. If the domain lives at another registrar, either transfer it to Cloudflare or point its
   DNS at the Pages targets shown in the dashboard.

### Netlify Drop

1. Drag this folder into <https://app.netlify.com/drop>.
2. **Domain management → Custom domains** → add `NovaClient.com`, then add the DNS records
   Netlify shows at your registrar. `_headers` is honoured by Netlify too.

### GitHub Pages

1. Push this folder to a repo; enable Pages from the repo root (or `/docs`).
2. Settings → Pages → Custom domain: `NovaClient.com`.
3. Registrar DNS: the four A records GitHub lists (185.199.108–111.153) + `www` CNAME.
   Note: GitHub Pages does **not** read `_headers` — copy those header values into your
   CDN/host rules or accept the GitHub defaults.

### Other hosts (Apache/nginx)

Add the equivalents of `_headers` to your vhost, e.g. nginx:

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'sha256-VGvWhtDqOW0huKXwn3V1jyRJbzag48+//sZdJUcwnno='; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## Updating releases

1. Publish the launcher (`NovaClient-portable` in the main repo) and build the mod jar.
2. Upload the single-file exe to the GitHub Release as
   `NovaClient-V<version>.exe`, and copy the new jar to
   `downloads/novaclient-V<version>.jar` (remove the previous jar).
3. Compute the new SHA-256 hashes (`Get-FileHash … -Algorithm SHA256`) and update the
   “Scanned clean” section + VirusTotal search link in `index.html`.
4. Upload the new exe to VirusTotal so the published hash has a fresh scan.
5. Redeploy (re-upload the folder / push). Bump `lastmod` in `sitemap.xml`.

## Security model (summary)

- **No attack surface:** static files only — no auth, sessions, cookies, forms, uploads,
  databases, APIs, or server-side code. Attack classes that need a backend (SQLi, CSRF,
  account attacks, SSRF…) have nothing to target.
- **Transport:** HTTPS-only at the host (HSTS preload-ready header in `_headers`); the host
  terminates TLS 1.2/1.3 with automatic certificates.
- **CSP:** `default-src 'self'`, scripts only from `'self'` plus the pinned JSON-LD hash,
  no inline handlers, `frame-ancestors 'none'`, `object-src 'none'`. No third-party
  scripts exist, so no SRI surface either.
- **Privacy:** no cookies, no analytics, no fingerprinting, no external requests. The chat
  widget is 100% local.
- **Binary integrity:** SHA-256 hashes are published on the page; the launcher build
  used for downloads is published without PDB symbols.
- **Secrets:** none in this repo (`.gitignore` excludes `.env*`, keys, certs). The
  security contact mailbox (`security@novaclient.com`) must be created at the registrar
  when the domain goes live.

## JSON-LD CSP hash

If you edit the `<script type="application/ld+json">` block, recompute its CSP hash:

```powershell
$h=[IO.File]::ReadAllText('index.html')
$m=[regex]::Match($h,'(?s)<script type="application/ld\+json">(.*?)</script>')
$sha=[Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($m.Groups[1].Value))
' sha256-'+[Convert]::ToBase64String($sha)
```

then update the hash in `_headers` (and the nginx snippet above).

## Maintenance

- **Monthly:** re-check the download hashes match the published files; review host logs
  for anomalies; test the 404 page and chatbot.
- **Quarterly:** full re-check of headers (securityheaders.com), Lighthouse pass,
  dependency-free means no patch treadmill — just confirm nothing new crept in.
- **Per release:** new hashes on the page + fresh VirusTotal scan (see “Updating releases”).
- **Annually:** renew domain early (auto-renew on + registrar 2FA), rotate any host
  credentials, review this README and the privacy/terms pages for accuracy.
