#!/usr/bin/env bash
# Fails if a Telegram session (string or file) is committed. Sessions must only ever live
# in the user's own browser/app storage (localStorage) — never in the source or the server env.
set -e
cd "$(dirname "$0")/.."
bad=0
if git ls-files | grep -Ei '\.(session|session-journal)$|^sessions?/'; then echo "ERROR: session file tracked"; bad=1; fi
if git grep -nIE '[A-Za-z0-9_=-]{300,}' -- . ':!package-lock.json' ':!desktop/package-lock.json' ':!*.svg' ':!*.png' ':!*.webmanifest' ':!android/gradle/**' | grep -v 'data:image' | head -5 | grep .; then echo "ERROR: long token-like string committed"; bad=1; fi
exit $bad
