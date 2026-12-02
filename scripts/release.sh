#!/usr/bin/env bash
# Publish a built frontend (dist/) as a new release and switch it live
# without breaking open tabs.
#
# Run on the production host by the self-hosted runner, as the server user (izhevskman)
# (.github/workflows/deploy.yml):
#
#   scripts/release.sh [dist-dir]
#
# Steps:
#   1. copy dist/ into releases/<name>, write .version and RELEASE_INFO
#   2. copy in the previous release's own hashed assets (see below)
#   3. probe: index.html exists and every local file it references exists
#   4. switch `current` atomically
#   5. probe PUBLIC_URL; on failure switch back to the previous release
#   6. prune to KEEP_RELEASES
#
# Why old assets are kept: a tab opened before the switch still runs the old
# index.html and lazy loads old chunk names (/assets/Page-abc123.js). If the
# new release lacks them, that tab gets a 404 and a blank screen on its next
# route change. So each release also carries the previous release's own
# assets. A tab older than two deploys can still miss chunks; a reload fixes it.
#
# No nginx reload: nginx resolves `root /var/www/izhevsk/web/current` through
# the symlink on every request (open_file_cache is off), so the switch takes
# effect at once. Set RELOAD_CMD only if that ever changes.
set -euo pipefail

DIST="${1:-dist}"
APP_ROOT="${APP_ROOT:-/var/www/izhevsk/web}"
PUBLIC_URL="${PUBLIC_URL:-}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"
RELOAD_CMD="${RELOAD_CMD:-}"
CURRENT="${APP_ROOT}/current"
RELEASES="${APP_ROOT}/releases"

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

[ -f "${DIST}/index.html" ] || die "${DIST}/index.html is missing. Build first (npm run build)."
{ [ -d "${RELEASES}" ] && [ -w "${RELEASES}" ]; } || die "${RELEASES} is missing or not writable. Run the API repo's scripts/server-setup.sh first."
[[ "${KEEP_RELEASES}" =~ ^[1-9][0-9]*$ ]] || die "KEEP_RELEASES must be a positive number, got '${KEEP_RELEASES}'."

exec 9>"${APP_ROOT}/.deploy.lock"
flock -n 9 || die "Another deploy or rollback holds ${APP_ROOT}/.deploy.lock."

COMMIT="${GITHUB_SHA:-$(git rev-parse HEAD)}"
SHA="${COMMIT:0:12}"
NAME="${SHA}"
n=1
while [ -e "${RELEASES}/${NAME}" ]; do
    NAME="${SHA}-r${n}"
    n=$((n + 1))
done
RELEASE_DIR="${RELEASES}/${NAME}"
PREVIOUS_RELEASE="$(readlink -f "${CURRENT}" 2>/dev/null || true)"
[ -d "${PREVIOUS_RELEASE}" ] || PREVIOUS_RELEASE=""

SWITCHED=0
cleanup() {
    status=$?
    if [ "${status}" -ne 0 ] && [ "${SWITCHED}" -eq 0 ] && [ -d "${RELEASE_DIR}" ]; then
        echo "Release failed before the switch; removing ${RELEASE_DIR}. Live release unchanged." >&2
        rm -rf "${RELEASE_DIR}"
    fi
}
trap cleanup EXIT

log "Building release ${NAME} (live: ${PREVIOUS_RELEASE:-none})"
mkdir "${RELEASE_DIR}"
cp -a "${DIST}/." "${RELEASE_DIR}/"
# This build's own assets, so the next release carries only these forward
# (and not every older release's too).
(cd "${RELEASE_DIR}" && find assets -type f 2>/dev/null | sort > .own-assets) || true

printf '%s\n' "${SHA}" > "${RELEASE_DIR}/.version"
{
    echo "Release:    ${NAME}"
    echo "Repository: ${GITHUB_REPOSITORY:-local}"
    echo "Branch:     ${GITHUB_REF_NAME:-unknown}"
    echo "Commit:     ${COMMIT}"
    echo "Built:      $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
    echo "Runner:     ${RUNNER_NAME:-$(hostname)}"
} > "${RELEASE_DIR}/RELEASE_INFO"

if [ -n "${PREVIOUS_RELEASE}" ] && [ -f "${PREVIOUS_RELEASE}/.own-assets" ]; then
    carried=0
    while read -r asset; do
        if [ -f "${PREVIOUS_RELEASE}/${asset}" ] && [ ! -e "${RELEASE_DIR}/${asset}" ]; then
            mkdir -p "$(dirname "${RELEASE_DIR}/${asset}")"
            cp -a "${PREVIOUS_RELEASE}/${asset}" "${RELEASE_DIR}/${asset}"
            carried=$((carried + 1))
        fi
    done < "${PREVIOUS_RELEASE}/.own-assets"
    echo "Carried ${carried} asset files over from ${PREVIOUS_RELEASE##*/} for open tabs."
fi

# Local references in index.html: src="/..." and href="/...", not "//host".
refs() { grep -oE '(src|href)="/[^/"][^"]*"' "$1" | sed -E 's/^[a-z]+="//; s/"$//; s/[?#].*$//' | sort -u; }

log "Probing the new release before the switch"
ENTRY=""
while read -r ref; do
    [ -f "${RELEASE_DIR}${ref}" ] || die "index.html references ${ref}, which is not in the build."
    case "${ref}" in /assets/*.js) ENTRY="${ENTRY:-${ref}}" ;; esac
done < <(refs "${RELEASE_DIR}/index.html")
[ -n "${ENTRY}" ] || die "index.html references no /assets/*.js entry. Is this a Vite build?"
echo "index.html and its files are present (entry ${ENTRY})"

touch "${RELEASE_DIR}"

switch_to() {
    ln -sfn "$1" "${CURRENT}.new"
    mv -T "${CURRENT}.new" "${CURRENT}"
    if [ -n "${RELOAD_CMD}" ]; then
        set -f
        # shellcheck disable=SC2086 # RELOAD_CMD is a command with arguments.
        ${RELOAD_CMD} || echo "WARNING: '${RELOAD_CMD}' failed." >&2
        set +f
    fi
}

log "Switching current -> ${RELEASE_DIR}"
switch_to "${RELEASE_DIR}"
SWITCHED=1

# Through the public address: the new entry point must be what is served.
probe_public() {
    [ -n "${PUBLIC_URL}" ] || { echo "PUBLIC_URL is not set; skipping the public probe." >&2; return 0; }
    for _ in 1 2 3 4 5; do
        if curl -fsS --max-time 10 "${PUBLIC_URL}/index.html" | grep -qF "${ENTRY}" &&
            curl -fsS --max-time 10 -o /dev/null "${PUBLIC_URL}${ENTRY}"; then
            echo "${PUBLIC_URL} serves the new index.html and ${ENTRY}"
            return 0
        fi
        sleep 2
    done
    return 1
}

log "Probing ${PUBLIC_URL:-PUBLIC_URL}"
if ! probe_public; then
    if [ -n "${PREVIOUS_RELEASE}" ]; then
        echo "Public probe failed. Switching back to ${PREVIOUS_RELEASE}." >&2
        switch_to "${PREVIOUS_RELEASE}"
        echo "Switched back. ${RELEASE_DIR} is kept for inspection." >&2
    else
        echo "Public probe failed and this was the first release: nothing to switch back to." >&2
    fi
    exit 1
fi

# A fixed path for the rollback tool, since releases hold only the built site.
cp "$(dirname "${BASH_SOURCE[0]}")/rollback.sh" "${APP_ROOT}/rollback.sh"

log "Pruning releases, keeping ${KEEP_RELEASES}"
find "${RELEASES}" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | cut -d' ' -f2- |
    tail -n "+$((KEEP_RELEASES + 1))" | while read -r old; do
        if [ "${old}" = "${RELEASE_DIR}" ] || [ "${old}" = "${PREVIOUS_RELEASE}" ]; then continue; fi
        echo "  removing ${old}"
        rm -rf "${old}"
    done

log "Live: ${NAME}"
cat "${RELEASE_DIR}/RELEASE_INFO"
