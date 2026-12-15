#!/usr/bin/env bash
# Build KrishiLoop.apk: the built web app (apps/web/dist) packed into an Android app that runs with no internet.
# Uses only the Android SDK's own tools and a JDK: no Gradle, no downloads.
# shortcut: makes an APK only; move to Gradle when a Play Store bundle (.aab) or a native library is needed.
#
#   (cd ../web && npm run build) && ./build.sh
#
# Signing: set KRISHILOOP_KEYSTORE (a .jks) and KRISHILOOP_KEYSTORE_PASS_FILE (a file holding its password) for a
# release build. Without them the APK is signed with this machine's Android debug key: fine to test, not to hand out.
set -euo pipefail
cd "$(dirname "$0")"

VERSION_NAME="${VERSION_NAME:-1.0.0}"
VERSION_CODE="${VERSION_CODE:-1}"
MIN_SDK=24 # Android 7.0
TARGET_SDK=36

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-${LOCALAPPDATA:-$HOME}/Android/Sdk}}"
BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
PLATFORM="$SDK/platforms/android-$TARGET_SDK/android.jar"
WEB=../web
[ -f "$PLATFORM" ] || { echo "Android platform $TARGET_SDK is not installed in $SDK" >&2; exit 1; }
[ -f "$WEB/dist/index.html" ] || { echo "Build the web app first: (cd $WEB && npm run build)" >&2; exit 1; }
tool() { if [ -f "$BT/$1.bat" ]; then echo "$BT/$1.bat"; else echo "$BT/$1"; fi; }

rm -rf build
mkdir -p build/assets/www build/res/mipmap-xxxhdpi build/classes

# 1. The pages. Left out: the static docs (they open in the browser), any earlier APK, the browser's offline worker (the
#    APK is the offline copy) and the old v0 photo model, which must not be redistributed (ml/vision/MODEL_CARD.md).
cp -r "$WEB/dist/." build/assets/www/
rm -rf build/assets/www/docs build/assets/www/design-system build/assets/www/download
rm -f build/assets/www/sw.js build/assets/www/workbox-*.js build/assets/www/models/*.onnx

# 2. The icon is the web app's own.
cp "$WEB/public/icons/icon-192.png" build/res/mipmap-xxxhdpi/ic_launcher.png
cp "$WEB/public/icons/maskable-512.png" build/res/mipmap-xxxhdpi/ic_launcher_fg.png

# 3. Resources and the manifest.
"$BT/aapt2" compile --dir res -o build/res-static.zip
"$BT/aapt2" compile --dir build/res -o build/res-icons.zip
"$BT/aapt2" link -o build/unsigned.apk -I "$PLATFORM" --manifest AndroidManifest.xml \
  --min-sdk-version "$MIN_SDK" --target-sdk-version "$TARGET_SDK" \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  build/res-static.zip build/res-icons.zip

# 4. The code.
javac --release 11 -Xlint:-options -cp "$PLATFORM" -d build/classes src/app/krishiloop/*.java
"$(tool d8)" --release --lib "$PLATFORM" --min-api "$MIN_SDK" --output build $(find build/classes -name '*.class')
# The pages go in with aapt, not "aapt2 link -A": on Windows aapt2 writes their paths with backslashes, which Android cannot open.
(cd build && find classes.dex assets -type f -print0 | xargs -0 "$BT/aapt" add unsigned.apk >/dev/null)

# 5. Align and sign.
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
if [ -n "${KRISHILOOP_KEYSTORE:-}" ]; then
  KS="$KRISHILOOP_KEYSTORE"; PASS="file:$KRISHILOOP_KEYSTORE_PASS_FILE"; SIGNED=release
else
  KS="$HOME/.android/debug.keystore"; PASS="pass:android"; SIGNED=debug
  [ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
  echo "WARNING: no KRISHILOOP_KEYSTORE set: signed with the debug key. Do not hand this APK out." >&2
fi
"$(tool apksigner)" sign --ks "$KS" --ks-pass "$PASS" --out build/KrishiLoop.apk build/aligned.apk
"$(tool apksigner)" verify build/KrishiLoop.apk

# 6. Where the website serves it from (the binary is not in git), and the facts the download page shows.
mkdir -p "$WEB/public/download"
cp build/KrishiLoop.apk "$WEB/public/download/KrishiLoop.apk"
BYTES=$(wc -c < build/KrishiLoop.apk | tr -d ' ')
SHA=$(sha256sum build/KrishiLoop.apk | cut -d' ' -f1)
cat > "$WEB/src/data/apk.json" <<EOF
{
  "version": "$VERSION_NAME",
  "code": $VERSION_CODE,
  "bytes": $BYTES,
  "sha256": "$SHA",
  "minAndroid": "7.0",
  "signed": "$SIGNED"
}
EOF
echo "Built build/KrishiLoop.apk  v$VERSION_NAME ($VERSION_CODE)  $BYTES bytes  $SIGNED-signed  sha256 $SHA"
