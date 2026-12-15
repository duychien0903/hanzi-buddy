# Hanzi Buddy

A fully static, offline-first Mandarin learning PWA for Vietnamese learners. It requires no account and stores study progress locally in the browser.

## Included course

- 8 Vietnamese beginner topics with 160 vocabulary cards and example sentences
- Optional HSK 3.0 dataset download: 10,898 entries, simplified/traditional forms, pinyin and English definitions across HSK 1–9
- 12 concise grammar notes
- 4 practical dialogues with line-by-line translations and speech playback
- Vocabulary search, HSK-level and topic filters, paged results, and offline IndexedDB caching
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
5. In **Từ điển**, choose **Tải bộ HSK** once while online. The 10,898-entry dataset is saved locally in IndexedDB for offline access.

Speech uses the device/browser's Mandarin voice. Offline speech availability depends on whether a Chinese voice is installed on the device; install a Mandarin voice in system accessibility/language settings for offline playback.

## Scope

The 160 Vietnamese-glossed words are introductory self-study material. The optional HSK dataset provides English definitions (not Vietnamese translations) and is not an official CTI/CLEC app or a certified translation. Progress lives in that browser's local storage; use **Khác → Cài đặt → Tải bản sao lưu** to move it to another device.

## HSK data attribution and license

The optional HSK 3.0 vocabulary dataset is downloaded from [bezlant/hsk-3-vocabulary](https://github.com/bezlant/hsk-3-vocabulary), by HSKStory, with pinyin and English definitions sourced from CC-CEDICT. The dataset is licensed under **CC BY-SA 4.0**. See [HSK-DATA-SOURCES.md](HSK-DATA-SOURCES.md) for attribution and license details. The source syllabus and standards remain the property of their publishers.
