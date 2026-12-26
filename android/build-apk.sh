#!/usr/bin/env bash
# Live TV FZ APK build (bina Gradle ke, seedha Android build-tools se).
# Zaroori: JAVA_HOME (JDK 17) aur ANDROID_HOME set hon, aur
# $ANDROID_HOME/platforms/android-34 + build-tools mojood hon.
# Signing keystore: $KEYSTORE (default: ~/.livetvfz-release.keystore)
# Keystore kabhi repo mein mat dalna — woh app ki master chaabi hai.
set -euo pipefail
cd "$(dirname "$0")"
BT="$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)"
AJAR="$ANDROID_HOME/platforms/android-34/android.jar"
KEYSTORE="${KEYSTORE:-$HOME/.livetvfz-release.keystore}"
OUT="${OUT:-../Live-TV-FZ.apk}"
rm -rf build && mkdir -p build/classes build/dex build/res-compiled
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  if [ ! -f "res/mipmap-$d/ic_launcher.png" ] && [ -f "res/mipmap-$d/ic_launcher.png.b64" ]; then
    base64 -d "res/mipmap-$d/ic_launcher.png.b64" > "res/mipmap-$d/ic_launcher.png"
  fi
done
"$BT/aapt2" compile --dir res -o build/res-compiled/res.zip
"$BT/aapt2" link -o build/unsigned.apk -I "$AJAR" --manifest AndroidManifest.xml \
  --java build/gen build/res-compiled/res.zip
mkdir -p build/gen
"$JAVA_HOME/bin/javac" -source 8 -target 8 -bootclasspath "$AJAR" \
  -d build/classes $(find src build/gen -name '*.java' 2>/dev/null) 2>/dev/null || \
"$JAVA_HOME/bin/javac" -source 8 -target 8 -bootclasspath "$AJAR" \
  -d build/classes $(find src -name '*.java')
"$BT/d8" --lib "$AJAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
if [ ! -f "$KEYSTORE" ]; then
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KEYSTORE" -alias livetvfz \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "${KEYSTORE_PASS:-livetvfz}" -keypass "${KEYSTORE_PASS:-livetvfz}" \
    -dname "CN=Live TV FZ, O=Live TV FZ, C=PK"
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "pass:${KEYSTORE_PASS:-livetvfz}" \
  --out "$OUT" build/aligned.apk
"$BT/apksigner" verify --print-certs "$OUT" | head -3
ls -lh "$OUT"
