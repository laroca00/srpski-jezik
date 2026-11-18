# Srpski Jezik

An A1 Serbian course for Turkish and English speakers starting from zero. Built with React Native + Expo and fully offline: content ships with the app, progress lives on the device in SQLite, and there is no server.

## Features

- **Curriculum:** 11 units, 75 lessons, 362 words in 18 categories. Lock state is never stored; it is derived from lesson order.
- **Grammar modules:** Cyrillic alphabet, present tense, noun gender, accusative, locative, past tense (perfekat), adjective agreement. Each one has a rule screen and ends with a 12-question topic test.
- **Practice sessions:** 17 question types (multiple choice, typing, dictation, sentence building, word bank, listen-and-order, dialogue, reading comprehension…). A wrong answer goes to the back of the queue, and the session ends once every question has been answered correctly.
- **Spaced repetition:** 1 · 2 · 4 · 7 · 14 · 30 day boxes, shorter intervals for words you struggle with, and a personal practice mode.
- **Reading:** situational dialogues and short stories; tap a sentence for audio and a translation.
- **Dictionary:** search by inflected form ("idem" → ići, "kafu" → kafa), insensitive to diacritics and alphabet.
- **Latin / Cyrillic:** content is stored in Latin only; Cyrillic is derived with lossless transliteration.
- **Turkish / English interface**, light and dark themes, streaks with freezes, a daily goal and local reminder notifications.

## Stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 57 (React Native 0.86, React 19, New Architecture) |
| Language | TypeScript, strict |
| Navigation | React Navigation v7 (Bottom Tabs + Native Stack) |
| Storage | `expo-sqlite` (schema version via `PRAGMA user_version`) |
| Animation | Reanimated 4 + `react-native-worklets`, Gesture Handler |
| Audio | `expo-audio` (recordings) + `expo-speech` (TTS fallback) |
| Tests | Jest (`jest-expo`) |

There is deliberately no global state library. Everything persistent is in SQLite and screens read it through hooks (`useProgress`, `useSettings`…). A second copy of the same data would only be a source of sync bugs.

## Getting started

Requirements: Node 20+ (developed on 24), npm.

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone (same Wi-Fi). Every native module in the project ships with Expo Go, so no development build is needed.

### Android builds

Requires JDK 21 and the Android SDK.

```bash
npx expo prebuild --platform android   # after changing app.json
npx expo run:android                    # emulator / device

cd android
./gradlew assembleRelease               # APK
./gradlew bundleRelease                 # AAB for Play
```

Release signing is added by `plugins/withReleaseSigning.js`; the key lives outside the repo (`~/.srpski-signing/upload.jks`, passwords in `~/.gradle/gradle.properties` as `SRPSKI_UPLOAD_*`). Without the key the build falls back to debug signing.

`android/` is prebuild output and is never edited by hand; native changes are written as config plugins.

### Scripts

```bash
npm test             # unit tests
npm run type-check   # tsc --noEmit
npm run lint         # expo lint
```

## Project layout

```
src/
  components/   common · layout · flashcard · quiz · reading · home
  screens/      one file per route
  navigation/   RootNavigator, tab and stack definitions
  services/     SQLite access and domain services (progress, quiz, audio, notifications…)
  hooks/        the React side of the services
  context/      theme, settings, audio, gamification, locale
  data/         read-only content (words, curriculum, grammar, reading texts)
  utils/        pure rules (transliteration, gender, cases, spaced repetition, session engine…)
  i18n/         tr / en dictionaries
scripts/        audio generation, legal text export, brand assets
plugins/        Expo config plugins
docs/           store and legal documents, developer notes (docs/dev, in Turkish)
```

Content is separate from code: adding a word only takes an entry in `src/data/vocabularyData.json`. Content is never copied into the database; it is read from the bundle on every launch.

## Tests

Tests cover pure logic: grammar data, rule derivations and question generation. The gender, case, conjugation and adjective tests run against truth tables written independently of the rules, so a broken rule or a dropped exception fails a test.

Unit tests never open the database: `test/mocks/expo-sqlite.js` throws if a test reaches for it by accident.

## Pronunciation audio

By default audio comes from the device's TTS engine (`sr-RS`). To use recorded MP3s:

```bash
cp .env.example .env                      # GOOGLE_TTS_API_KEY
node scripts/generate-audio.js
node scripts/apply-audio-urls.js --base-url https://<bucket>/audio
```

Downloaded files are cached on the device; files older than 30 days are removed at launch.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branches, commits and pull requests.
