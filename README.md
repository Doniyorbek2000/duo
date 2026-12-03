# Duo

An Islamic companion app for iOS and Android, built with Expo and React Native. The interface is in Uzbek, and everything works offline except Quran recitation audio.

## Features

| Section | What it contains |
| --- | --- |
| **Quran** | All 114 surahs and 6,236 ayahs in the Uthmani script, with the Uzbek translation and commentary by Shaykh Muhammad Sodiq Muhammad Yusuf. You can switch the translation between Latin and Cyrillic, search, bookmark, share, and pick up where you left off. It plays ayah-by-ayah recitation from 5 reciters and can auto-advance to the next ayah. |
| **Duas** | About 100 duas from the Quran and hadith, grouped into 16 categories (morning and evening, prayer, protection, travel, and others). Each dua has its source, a repeat counter and a favorite button. |
| **Istighfar** | 12 istighfar formulas, including Sayyidul istighfar and the repentance prayers of the prophets. Each one runs as an interactive journey. |
| **Dhikr journeys** | Every dhikr transforms an animated scene: fire turns into a garden (Abu Dovud 5079), a burden of sins lifts from the shoulders (Muslim 597), dry leaves fall (Tirmiziy 3533), a heart is polished (Tirmiziy 3334), a heart blooms like a garden (Bukhari 6682), and a scale tips toward the good deeds (Tirmiziy 2639). |
| **Tasbih** | A 33-bead misbaha with 7 gem bead styles, preset dhikr sequences (33/33/34), free counting mode, and daily statistics. |
| **99 Names** | A rotating wheel with a calmness meter, auto mode, and a list view. Each name has its meaning and a reflection. |
| **Quiz** | About 70 questions across 6 topics. Each round has 10 questions with a 20-second timer per question and an explanation after every answer. |
| **Prayer times** | 20 cities in Uzbekistan and 3 calculation methods, with a 7-day table, the qibla direction and the Hijri date. |
| **Settings** | Theme (system, dark or light), script, text size, reciter, haptics and statistics. |

## Requirements

- Node.js 20 or later
- One way to run the app:
  - **Expo Go** on the phone (quickest, no USB needed)
  - or Android Studio and the Android SDK (Android)
  - or Xcode on macOS (iOS)

## Install

```bash
git clone https://github.com/Doniyorbek2000/duo.git
cd duo
git checkout claude/confident-gates-sdm11t
npm install
```

## Run

### Option 1: Expo Go on the phone (recommended)

1. Install **Expo Go** on your phone from Google Play or the App Store.
2. Make sure the computer and the phone are on the same Wi-Fi network.
3. Run:

   ```bash
   npx expo start
   ```

4. Scan the QR code. On Android, use Expo Go; on iPhone, use the Camera app.

### Option 2: Install on Android over USB

Turn on **USB debugging** on the phone (Settings → About phone → tap "Build number" 7 times → Developer options → USB debugging).

Check that the phone is detected:

```bash
adb devices
```

Debug build:

```bash
npx expo run:android
```

Release build, installed straight to the phone:

```bash
npx expo run:android --variant release
```

### Option 3: Install a ready APK directly

```bash
cd android && ./gradlew assembleRelease
```

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

### iOS (macOS and Xcode)

```bash
npx expo run:ios --device
```

## Store builds (EAS)

```bash
npm install -g eas-cli
```

```bash
eas login
```

Android APK for testing:

```bash
eas build -p android --profile preview
```

Google Play bundle (AAB):

```bash
eas build -p android --profile production
```

App Store build:

```bash
eas build -p ios --profile production
```

## Development

```bash
npm run typecheck
```

```bash
npm test
```

To rebuild the Quran data:

```bash
python3 scripts/build_quran_data.py --cache .cache/quran
```

To regenerate the icon set, splash screen and favicon:

```bash
node scripts/render_icons.mjs
```

## Structure

```
app/                 expo-router screens
  (tabs)/            Home, Quran, Duas, Tasbih, More
  surah/[number]     Quran reader
  journey/           dhikr journeys
  istighfar/         istighfar list and journeys
  names/             99 Names
  quiz/              quiz
src/components/      UI, BeadRing, JourneyPlayer, scenes/ (5 animated SVG scenes)
src/data/            Quran (offline JSON), duas, istighfar, names, quiz, journeys
src/lib/             transliteration, prayer times, Hijri dates, audio player, haptics
src/store/           zustand + AsyncStorage (settings, bookmarks, statistics)
scripts/             data build, icon generation, tests
```

## Sources

- Quran text: [Tanzil.net](https://tanzil.net), Uthmani script, Hafs narration
- Translation: Shaykh Muhammad Sodiq Muhammad Yusuf
- Recitation audio: [EveryAyah.com](https://everyayah.com)
- Prayer times: the [adhan](https://github.com/batoulapps/adhan-js) library
- Duas and hadith: Bukhari, Muslim, Abu Dovud, Tirmiziy, Nasoiy, Ibn Moja
