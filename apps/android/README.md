# KrishiLoop for Android

The phone app (`apps/web`, the `/m` screens) packed into an APK that **runs with no internet**.

## What it is

- One small native shell (`src/app/krishiloop/MainActivity.java`) shows the built web app in a WebView.
- Every request for the site's own address is answered from files inside the APK: the pages, the leaf model
  (research weights, non-commercial, labelled in the app), the fonts and the voice clips.
- The page keeps the site's real address as its origin, so a receipt's QR code made on the phone opens the public
  website on any other phone.
- Only the live server's answers (`/api`, `/status`, `/.well-known`) are left to the network. A receipt check or a
  recall is never answered from a packed copy.

## What the shell adds

| Feature | Where |
|---|---|
| Camera for "Take a photo", gallery for "Choose a photo" (the camera permission is asked only for the first) | `Chrome.onShowFileChooser`, `Files.java` |
| Camera for the receipt QR scanner, coarse location for the nearest Krishi office | `Chrome.onPermissionRequest`, `onGeolocationPermissionsShowPrompt` |
| The page knows when the phone is offline, and re-checks receipts when the signal returns | `network` callback |
| "Give the app to another farmer": the phone sends its own APK by Quick Share or Bluetooth | `Bridge.shareApp` |
| The share sheet for a receipt link, a haptic tick, status bars that follow the theme | `Bridge` |
| Sun mode by itself: the light sensor's reading goes to the page, at most once a second, only while the app is on screen | `light` listener, `apps/web/src/lib/sun.ts` |
| "Send by SMS": the advice opens in the phone's own SMS app; the farmer picks who gets it | `shouldOverrideUrlLoading` (`sms:` links) |
| Voice questions: the phone's own speech recogniser, with the microphone asked for on the first tap (a WebView has the Web Speech names but no service behind them, so the page's own microphone looked "blocked") | `listen`, `Bridge.listenStart`, `apps/web/src/lib/speech.ts` |
| Reading an answer aloud when there is no recorded clip: the phone's own voice, only in a language it has | `voice`, `Bridge.speak` / `ttsHas` |
| A plain message, in English and Bangla, when "Android System WebView" is older than 111 (instead of a blank page) | `webViewTooOld` |
| Long-press the icon: Check a leaf, Ask, My receipts | `res/xml/shortcuts.xml` |

Permissions: internet, network state, camera, coarse location. No storage, contacts, microphone or exact location.

## Build

Needs a JDK (17 or newer) and the Android SDK (build-tools and platform 36). No Gradle and no downloads.

```bash
cd apps/web && npm ci && npm run build
cd ../android && ./build.sh
```

The script writes `build/KrishiLoop.apk`, copies it to `apps/web/public/download/KrishiLoop.apk` (the website's download
button; the binary is not in git) and writes its version, size and SHA-256 to `apps/web/src/data/apk.json`.

**Signing.** Set `KRISHILOOP_KEYSTORE` (a `.jks`) and `KRISHILOOP_KEYSTORE_PASS_FILE` for a release build. Without them the
APK is signed with the machine's debug key and must not be handed out. An update installs over the old app only when it
is signed with the same key.

## What needs which phone

- **Android 7.0 or newer** to install.
- **Android System WebView 111 or newer** to show the pages (their CSS). Phones update it from Play Store. An older one
  gets a message that says so.
- **Voice questions** use the phone's speech service (on most phones, Google's). Whether Bangla works, and whether it
  works with no internet, depends on that service and the language packs on the phone. The app says "Voice needs the
  internet right now" when the service says so. Typing always works.
- **Reading aloud** plays our recorded clips where we have them (inside the APK). For other text it uses the phone's
  own voice, and only if the phone has one for that language.
- "Checked on this phone" (the receipt's signature) works on every such WebView: version 137 and newer use the engine's
  own Ed25519, older ones use the same check in plain code (`apps/web/src/lib/vc/ed25519.ts`).

## Checked, and not checked

**Checked on an Android 16 emulator in airplane mode (15 Dec 2026, WebView 133, the release-signed build):**

| What | Result |
|---|---|
| First run, Home with the drawing of the field, the offline strip | Works |
| "Checked on this phone" on Home and on every saved receipt | Works with no internet (this WebView has no Ed25519 of its own, so the plain-code check ran) |
| "Send by SMS" | The phone's SMS app opened with the advice, the check code and the link as the draft. Nothing was sent |
| "I did this" and the field book | Counted, and still there after an update install |
| Field walk | Three photos through the camera, then the count and its note. The photos were the emulator's test pattern, so all three were "the phone was not sure" |
| Sun mode | On by itself at 40,000 lux on the light sensor, off again at 200 lux |
| Old-advice note | With the clock set 9 days ahead, every saved receipt said "This advice is 9 days old" |
| "Send the app" | The share sheet showed "Sharing 1 file KrishiLoop.apk" with Quick Share |
| WebView too old | A throwaway build that treats every WebView as too old showed the message in both languages |
| Update install over the old build | Data kept |
| Voice question (app 1.1) | Android asked "Allow KrishiLoop to record audio?"; after "While using the app" the page said "Listening", and with the emulator's silent microphone it ended with "We heard nothing. Tap and try again." In app 1.0 the same tap said "The microphone is blocked" and Android was never asked |
| The phone's own voice (app 1.1) | From inside the page of a throwaway debug build: the voice engine was ready in 1.5 s, read an English sentence to the end (the page got the "ended" signal), and stopped on request. The emulator reported voices for en, bn, hi, sw and es |
| Cold start to the first page | About 4 s with the laptop's graphics card (3.8 to 4.2 s over 5 runs; the first start after the phone boots took 12 s); about 12 s with software rendering |

From 14 Dec, not repeated: the leaf check on a real rice-blast photo (rice blast, 96.7%), the photo-picker flow, the
re-check toast when the network returns.

**Not checked:** a real phone (its start-up time, haptics, a real light sensor, Quick Share to a second phone, an SMS
really sent, a real voice: nobody has spoken a question to the app yet, in Bangla or English), Android 7 to 15, a field walk on real leaves, and the Play Store. The sun-mode thresholds (on at 8,000
lux, off at 1,500) come from published daylight figures and are not tuned on real phones.
