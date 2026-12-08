---
name: release
description: Bump the LinguaNova version and build the Windows .exe and Android APK. Usage /release [patch|minor|major|X.Y.Z] (default patch).
disable-model-invocation: true
---

# Release LinguaNova

Argument: `$ARGUMENTS` — `patch` (default), `minor`, `major`, or an exact version `X.Y.Z`.

## 1. Bump the version

- The only version to change is `"version"` in the root `package.json`.
- Android follows automatically: `mobile/android-patch.js` sets `versionName` from it and `versionCode` = major*10000 + minor*100 + patch (0.31.1 → 3101). Do **not** edit `mobile/android/app/build.gradle` by hand (the folder is recreated on every APK build).
- `mobile/package.json` has its own independent version — leave it alone.
- Check that the new versionCode is greater than the current one in `mobile/android/app/build.gradle` (Android refuses to install a lower code over a higher one).
- If `README.md` mentions the old version in file names (e.g. `LinguaNova Setup X.Y.Z.exe`), update those mentions too.

Show the user the old → new version before continuing.

## 2. Pre-flight checks

- `node --check` every `.js` file in the project root and `src/` (skip `src/vendor`).
- Run `node build.js` in `mobile/` and report any `не найдено в` warnings — they mean a text patch for Android no longer matches `src/app.js`. Ask the user whether to continue if there are any.

## 3. Build

Ask the user which build to run: **Windows only**, **Windows + APK**, or **none** (they'll push to GitHub and let Actions build).

Run the steps from `build-local.bat` directly (don't run the .bat itself — it uses `pause`/`choice` prompts). Commands are for Windows `cmd`/PowerShell; run them from the project root.

Windows:
```
set CSC_IDENTITY_AUTO_DISCOVERY=false
npx electron-builder --win --x64 -c.win.signAndEditExecutable=false
```
Remove the old `dist\*.exe` first so the new version is actually built.

Android (JDK at `%USERPROFILE%\.jdks\jbr-21.0.11`, SDK at `%LOCALAPPDATA%\Android\Sdk` unless `ANDROID_HOME` is set):
```
cd mobile
node build.js
rmdir /s /q android
npx cap add android
node android-patch.js
npx cap sync android
(add android.overridePathCheck=true to android\gradle.properties if missing)
cd android && gradlew.bat assembleDebug
copy /y app\build\outputs\apk\debug\app-debug.apk ..\..\LinguaNova.apk
```

## 4. Report

List the files produced with their sizes (`dist\LinguaNova Setup X.Y.Z.exe`, `dist\LinguaNova-portable-X.Y.Z.exe`, `LinguaNova.apk`) and the new version/versionCode. If a step failed, show the error output — don't claim success.
