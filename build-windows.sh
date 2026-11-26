#!/usr/bin/env bash
# Assembles a ready-to-run Windows folder + zip. Needs: curl, unzip, zip.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"; OUT="$ROOT/dist"; PKG="$OUT/Book Bag App"
EV=33.4.11
rm -rf "$PKG"; mkdir -p "$PKG" "$OUT/cache"
[ -f "$OUT/cache/electron-win.zip" ] || curl -fL -o "$OUT/cache/electron-win.zip" \
  "https://github.com/electron/electron/releases/download/v$EV/electron-v$EV-win32-x64.zip"
unzip -q "$OUT/cache/electron-win.zip" -d "$PKG"
mv "$PKG/electron.exe" "$PKG/Book Bag.exe"; rm -f "$PKG/resources/default_app.asar"
mkdir -p "$PKG/resources/app"
cp -r "$ROOT/app/main.js" "$ROOT/app/preload.js" "$ROOT/app/package.json" "$ROOT/app/renderer" "$ROOT/app/vendor" "$PKG/resources/app/"
for s in English Irish Maths Science History Geography "Business Studies" CSPE French Religion "Home Economics"; do mkdir -p "$PKG/Book Bag/$s"; done
cp "$ROOT/sample/Sample - Welcome to Book Bag.pdf" "$PKG/Book Bag/Science/"
cp "$ROOT/README-BookBag.txt" "$PKG/READ ME FIRST.txt"
(cd "$OUT" && rm -f BookBag-Windows.zip && zip -qr BookBag-Windows.zip "Book Bag App")
echo "Built: $OUT/BookBag-Windows.zip"
