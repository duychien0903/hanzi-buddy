# Hanzi Buddy

A fully static, offline-first Mandarin learning PWA for Vietnamese learners. It requires no account and stores study progress locally in the browser.

## Included course

- 8 beginner topics and 160 vocabulary cards with tones, pinyin, Vietnamese meanings, example sentences and translations
- 12 concise grammar notes
- 4 practical dialogues with line-by-line translations and speech playback
- Vocabulary search and topic / review-status filters
- Multiple-choice practice for meaning, pinyin and listening
- Spaced repetition with Again / Good / Hard / Easy scheduling
- Daily goal, streak, progress by topic, JSON backup and restore
- Service worker app-shell caching for offline use

## Run locally

Serve this folder on `localhost` (for example with the VS Code Live Server extension). Camera access is not needed. Installability and offline caching require HTTPS or localhost; opening `index.html` directly as a `file://` URL is not sufficient.

## Install on a phone

1. Publish this folder at an HTTPS address.
2. Open that address in Chrome on Android, or Safari on iPhone/iPad.
3. Android: use the **Install app** prompt or browser menu → **Install app / Add to Home screen**.
4. iPhone/iPad: Share → **Add to Home Screen**.
5. Keep the page open online once after publishing so its lessons and app shell are cached. Then use it offline.

Speech uses the device/browser's Mandarin voice. Offline speech availability depends on whether a Chinese voice is installed on the device; install a Mandarin voice in system accessibility/language settings for offline playback.

## Scope

This is an introductory self-study course, not an official HSK course or certified translation. Progress lives in that browser's local storage. Use **More → Settings → Export backup** to move a backup to another device.
