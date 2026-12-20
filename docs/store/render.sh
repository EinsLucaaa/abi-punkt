#!/bin/zsh
# Renders docs/store/slides.html into 1290x2796 PNGs (App Store 6.9" size) with headless Chrome.
cd "$(dirname "$0")"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for i in 1 2 3 4 5 6 7; do
  "$CH" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --window-size=1290,2796 --force-device-scale-factor=1 \
    --screenshot="$PWD/appstore-$i.png" "file://$PWD/slides.html#s$i" >/dev/null 2>&1
done
ls appstore-*.png
