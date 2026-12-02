#!/usr/bin/env bash
# Switch the frontend back to an earlier release.
#
# Each deploy copies this script to /var/www/izhevsk/web/rollback.sh (the
# release directories hold only the built site). On the server, as izhevskman:
#
#   /var/www/izhevsk/web/rollback.sh            # the previous release
#   /var/www/izhevsk/web/rollback.sh <name>     # a named release (ls -1t /var/www/izhevsk/web/releases)
#
# "Previous" is the newest release directory older than the live one. Run it
# again to go one more release back. No nginx reload is needed (see release.sh).
set -euo pipefail

APP_ROOT="${APP_ROOT:-/var/www/izhevsk/web}"
PUBLIC_URL="${PUBLIC_URL:-https://izhevsk-place.online}"
CURRENT="${APP_ROOT}/current"
RELEASES="${APP_ROOT}/releases"

die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

exec 9>"${APP_ROOT}/.deploy.lock"
flock -n 9 || die "Another deploy or rollback holds ${APP_ROOT}/.deploy.lock."

LIVE="$(readlink -f "${CURRENT}" 2>/dev/null || true)"
[ -d "${LIVE}" ] || die "${CURRENT} does not point at a release."

if [ -n "${1:-}" ]; then
    TARGET="${RELEASES}/${1##*/}"
else
    TARGET="$(find "${RELEASES}" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | cut -d' ' -f2- |
        awk -v live="${LIVE}" 'found { print; exit } $0 == live { found = 1 }')"
    [ -n "${TARGET}" ] || die "There is no release older than ${LIVE##*/}."
fi

[ -f "${TARGET}/index.html" ] || die "${TARGET} is not a complete release."
[ "${TARGET}" != "${LIVE}" ] || die "${TARGET##*/} is already live."

echo "Rolling back: ${LIVE##*/} -> ${TARGET##*/}"
ln -sfn "${TARGET}" "${CURRENT}.new"
mv -T "${CURRENT}.new" "${CURRENT}"
echo "current -> $(readlink "${CURRENT}")"

if [ -n "${PUBLIC_URL}" ]; then
    curl -fsS --max-time 10 -o /dev/null "${PUBLIC_URL}/index.html" ||
        die "${PUBLIC_URL}/index.html does not answer 200 after the rollback."
    echo "${PUBLIC_URL}/index.html answers 200"
fi
