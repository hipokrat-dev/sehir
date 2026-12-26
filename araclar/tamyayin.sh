#!/bin/bash
# Kaydet, gonder, dene, yayin dalina koy
set -e; cd "$(dirname "$0")/.."; git add -A; git commit -qm "$1" || true; git push -q origin main; ./araclar/yayinla.sh 2>&1 | grep -v "agent\|accounts\|Allowed\|If a host\|Use the\|anton" | tail -3; ls dist/assets
