# Deploying the Frontend to cPanel (Next.js 16)

- Frontend: `https://transmissionlinemonitoring.com` (cPanel Node.js App)
- Backend (Laravel): `https://system.transmissionlinemonitoring.com`
- Repo: GitHub `PalisthaMaharjan/Transmission-monitoring-frontend`, branch `live`
- App folder on server: `/home/transmi1/Transmission-monitoring-frontend` (capital T; Linux is case-sensitive)

## Why it is set up this way

- Next 16 needs Node 20.9+. The cPanel app uses **Node 22**.
- The hosting account limits threads and processes, so `next build` crashes on the server. We **build on the Mac and upload `.next`**.
- cPanel makes `node_modules` a link to `~/nodevenv/...`. pnpm fails with `ENOTDIR`, so we use **npm on the server**, and never `npm ci`, which deletes the link.
- `NEXT_PUBLIC_API_URL` is baked in at build time, so it must be set when building on the Mac.

## One-time setup

### 1. Local environment (Mac)

`.env.local` (local dev only, git-ignored):

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Push the code

Push to the `live` branch, including `package.json` and `package-lock.json`. Do not push `.env`.

### 3. Create the app (cPanel -> Setup Node.js App -> Create Application)

- Node.js version: 22
- Application mode: Production
- Application root: `Transmission-monitoring-frontend`
- Application URL: `transmissionlinemonitoring.com` (leave the path box empty)
- Startup file: `server.js`
- Environment variables: none

Back up anything important in `public_html` first; creating the app adds Passenger rules to its `.htaccess`.

### 4. Clone the repo (cPanel Terminal)

```bash
cd ~
git clone https://github.com/PalisthaMaharjan/Transmission-monitoring-frontend.git Transmission-monitoring-frontend
cd Transmission-monitoring-frontend
git checkout live
```

### 5. Activate Node (do this in every new terminal)

```bash
source /home/transmi1/nodevenv/Transmission-monitoring-frontend/22/bin/activate && cd /home/transmi1/Transmission-monitoring-frontend
node -v        # should print v22.x
```

### 6. Install dependencies (once, and whenever dependencies change)

```bash
npm install
```

Do not use `npm ci` or pnpm on the server.

### 7. Build on the Mac and upload

```bash
cd ~/Documents/transmission-monitor-frontend
npm install
NEXT_PUBLIC_API_URL=https://system.transmissionlinemonitoring.com npx next build --webpack
zip -r next-build.zip .next -x ".next/dev/*" -x ".next/cache/*"
```

Stop `npm run dev` first. Upload `next-build.zip` with cPanel File Manager to
`/home/transmi1/Transmission-monitoring-frontend/`.

### 8. Extract and restart (server terminal, Node active)

```bash
cd ~/Transmission-monitoring-frontend
rm -rf .next
unzip -q next-build.zip
ls .next/BUILD_ID .next/static .next/server
rm -rf .next/dev
rm next-build.zip
mkdir -p tmp && touch tmp/restart.txt
```

### 9. Domains

cPanel -> Domains -> enable **Force HTTPS Redirect** for both domains.

## Updating later

On the Mac:

```bash
git add . && git commit -m "change" && git push origin live
NEXT_PUBLIC_API_URL=https://system.transmissionlinemonitoring.com npx next build --webpack
zip -r next-build.zip .next -x ".next/dev/*" -x ".next/cache/*"
```

Upload the zip, then on the server (Node active):

```bash
git pull
rm -rf .next && unzip -q next-build.zip && rm next-build.zip
mkdir -p tmp && touch tmp/restart.txt
```

Run `npm install` on the server only when dependencies changed.

## Backend (Laravel) checklist

- `.env`: `APP_ENV=production`, `APP_DEBUG=false`, then `php artisan config:clear`.
- CORS (`config/cors.php`): allow `https://transmissionlinemonitoring.com` and
  `https://www.transmissionlinemonitoring.com` for `api/*`.
- `https://system.transmissionlinemonitoring.com/.env` must return 403 or 404.

## Troubleshooting

| Problem | Cause / fix |
| --- | --- |
| `node: command not found` | Node not active. Run the activate command in step 5. |
| `ENOTDIR ... node_modules` with pnpm | cPanel `node_modules` link. Use npm. |
| pnpm 12 `OS can't spawn worker thread` | Account thread limit. Do not use pnpm on the server. |
| `Could not find the Next.js package` with Turbopack | `node_modules` link points outside the project. Build with `--webpack`. |
| `next build` aborts (`uv_thread_create`, `SIGABRT`, `Killed`) | Thread or memory limit. Build on the Mac and upload `.next`. |
| `git pull` fails: untracked `package-lock.json` would be overwritten | `rm package-lock.json && git pull` |
| `npm install` very slow | No lockfile or slow registry. Keep `package-lock.json` committed. |
| 503 or app will not start | `tail -50 stderr.log` in the app folder. Usually `.next` is missing or the Node version is wrong. |
| Requests go to `localhost:8000` | API URL was not set at build time. Rebuild on the Mac with `NEXT_PUBLIC_API_URL=...`. |
| Mixed-content errors | API URL must be `https://`. |
