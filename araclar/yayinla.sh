#!/bin/bash
# Oyunu derler, giris sistemiyle birlestirir ve "yayin" dalina yeni kayit olarak ekler (sunucu bu dali ceker).
set -e; cd "$(dirname "$0")/.."; npx vite build >/dev/null; K=$(pwd)
python3 araclar/site_dene.py   # giris yapip butun dosyalarin sunucu kurallariyla yuklendigini dener; hata varsa yayin durur
U=$(git remote get-url origin); A=$(git config user.name || echo oyun); M=$(git config user.email || echo oyun@example.com); S=$(git rev-parse --short HEAD)
Y=$(mktemp -d); git clone -q --depth 1 -b yayin "$U" "$Y"; cd "$Y"; git rm -rq . ; cp -r "$K"/site/. .; cp -r "$K"/dist oyun
find oyun -type f \( -name '*.js' -o -name '*.json' -o -name '*.glb' \) -exec gzip -9 -k -n {} \;
git config user.name "$A"; git config user.email "$M"; git add -A; git commit -qm "Yayin $S"; git push -q origin yayin; du -sh --exclude=.git .; cd /; rm -rf "$Y"
