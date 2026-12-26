#!/bin/bash
# Oyunu derler, giris sistemiyle birlestirir ve "yayin" dalina koyar.
set -e; cd "$(dirname "$0")/.."; npx vite build >/dev/null
Y=$(mktemp -d); cp -r site/. "$Y/"; cp -r dist "$Y/oyun"
find "$Y/oyun" -type f \( -name '*.js' -o -name '*.json' -o -name '*.glb' \) -exec gzip -9 -k -n {} \;
U=$(git remote get-url origin); A=$(git config user.name || echo oyun); M=$(git config user.email || echo oyun@example.com)
S=$(git rev-parse --short HEAD); cd "$Y"; git init -q -b yayin; git config user.name "$A"; git config user.email "$M"; git add -A; git commit -qm "Yayin $S"
git push -qf "$U" yayin; du -sh --exclude=.git .; rm -rf "$Y"
