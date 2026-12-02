# Deploying the frontend

The site is served as static files by nginx from `/var/www/izhevsk/web/current` on the production VPS, next to the API. The server is provisioned by `scripts/server-setup.sh` in the API repository (`IggsGrey/izhevsk-api`, see its `docs/DEPLOYING.md`). That script also writes the nginx server block for this site (SPA fallback to `index.html`, long cache for `/assets/`, no cache for `index.html`).

## How a deploy works

1. Push to the `deploy` branch. Merging to `main` does not deploy.
2. `.github/workflows/deploy.yml` builds on a GitHub-hosted runner: `npm ci`, `npm run lint`, `npm run build` with `VITE_API_URL` from the repository variable, and uploads `dist/` as an artifact.
3. The deploy job runs on the self-hosted runner **on the production host** (labels `izhevsk-web`, user `izhevskman`). It downloads `dist/` and runs `scripts/release.sh dist`:
   1. Copy `dist/` into `releases/<sha>` (`<sha>-r1` and so on when that sha already has a directory). Write `.version` and `RELEASE_INFO`.
   2. Copy in the previous release's own hashed assets (below).
   3. Probe: `index.html` exists and every local file it references exists. A failure removes the new release; the live one is untouched.
   4. Switch: `ln -sfn releases/<name> current.new`, then `mv -T current.new current` (atomic rename).
   5. Probe `https://izhevsk-place.online/index.html` for the new entry script, and fetch that script. On failure, switch back to the previous release.
   6. Keep the newest 5 releases.

**Open tabs.** A tab opened before the switch still runs the old `index.html` and lazy loads old chunk names. Each release therefore also holds the previous release's own files under `assets/`, so those requests do not 404. A tab older than two deploys can still miss a chunk; a reload fixes it.

**No nginx reload.** nginx resolves `root .../current` through the symlink on every request, so the switch takes effect at once. A reload is needed only if `open_file_cache` is ever turned on.

## Setup (once)

1. Provision the VPS with the API repository's `scripts/server-setup.sh`.
2. Install this repository's runner on the VPS with the API repository's `scripts/server-setup.sh` and a registration token from Settings, Actions, Runners, New self-hosted runner (valid one hour, not stored):
   ```bash
   sudo RUNNER_TOKEN=<token> ./server-setup.sh runner web
   ```
3. Set the repository variable `VITE_API_URL` (Settings, Secrets and variables, Actions, Variables). The build fails without it.
4. Create the environment `production` (Settings, Environments).

## Deploy

```bash
git fetch origin
git push origin origin/main:deploy
```

## Rollback

On the server, as `izhevskman` (each deploy copies the script there):

```bash
/var/www/izhevsk/web/rollback.sh            # the previous release
/var/www/izhevsk/web/rollback.sh <name>     # a named release
ls -1t /var/www/izhevsk/web/releases        # the release names
```

The site has no state of its own, so a rollback is complete. Check that the API it talks to still supports the old build.
