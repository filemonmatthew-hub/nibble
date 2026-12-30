#!/bin/bash
# Needs: npm, javac, aapt, dalvik-exchange, zipalign, apksigner, android.jar, Python
set -e
cd "$(dirname "$0")"
: "${KEYSTORE:?path to your keystore}" "${KEYSTORE_PASS:?keystore password}"
export KEYSTORE_PASS
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf out && mkdir -p out/cls out/assets/fonts out/res/mipmap-xxxhdpi out/npm
(cd out/npm && npm i --silent @fontsource/fredoka@5 @fontsource/nunito@5 >/dev/null)
for f in fredoka-latin-{500,700} nunito-latin-{600,800}; do
  cp out/npm/node_modules/@fontsource/${f%-latin-*}/files/$f-normal.woff2 out/assets/fonts/
done
cp ../jatah.js ../game.js ../gabung.js ../data.js ../akun.js ../ui.js ../icon.png out/assets/
cp -r ../img out/assets/
cp ../icon.png out/res/mipmap-xxxhdpi/ic_launcher.png
python3 - <<'P'
import re
css = ''.join("@font-face{font-family:'%s';font-weight:%d;src:url(fonts/%s-latin-%d-normal.woff2)}" % (f, w, f.lower(), w)
    for f, ws in [('Fredoka', (500, 700)), ('Nunito', (600, 800))] for w in ws)
html = open('../index.html', encoding='utf-8').read()
html, n = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>', lambda m: '<style>' + css + '</style>', html)
assert n == 1
open('out/assets/index.html', 'w', encoding='utf-8').write(html)
P
javac --release 8 -cp "$J" -d out/cls MainActivity.java Reminder.java
dalvik-exchange --dex --output=out/classes.dex out/cls
aapt package -f -M AndroidManifest.xml -S out/res -A out/assets -I "$J" -F out/u.apk
(cd out && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 out/u.apk out/a.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --key-pass env:KEYSTORE_PASS --out out/Nibble.apk out/a.apk
