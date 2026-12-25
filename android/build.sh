#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:?Set ANDROID_HOME}
bt=${BUILD_TOOLS:-$sdk/build-tools/35.0.0}
jar=${ANDROID_JAR:-$sdk/platforms/android-35/android.jar}
mkdir -p out/assets out/classes
cp index.html styles.css app.js workspace.js mobile.js model.js icons.js out/assets/
"$bt/aapt" package -f -M android/AndroidManifest.xml -S android/res -A out/assets -I "$jar" -F out/base.apk
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$bt/core-lambda-stubs.jar:$jar" -d out/classes android/MainActivity.java
"$bt/d8" --lib "$jar" --min-api 26 --output out out/classes/in/anujtiwari/qpm/*.class
(cd out && zip -q base.apk classes.dex)
"$bt/zipalign" -f 4 out/base.apk out/aligned.apk
"$bt/apksigner" sign --ks "${KEYSTORE:?}" --ks-pass env:STORE_PASS --out out/AuraPaper.apk out/aligned.apk
"$bt/apksigner" verify --verbose out/AuraPaper.apk
