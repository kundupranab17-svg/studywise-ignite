# Buildathon submission

## Links to complete

- **Public source repository:** https://github.com/kundupranab17-svg/studywise-ignite
- **Live app:** https://kundupranab17-svg.github.io/studywise-ignite/
- **Explanation video:** https://drive.google.com/file/d/1uI7GkV4W0rZYbVEO0uh_SOwASRLb7lZ-/view?usp=drivesdk — 2:28, 1080p, with creator-supplied ElevenLabs narration and captions. Verified “Anyone with the link” / Viewer; the file opens without authentication. The video preview played successfully while signed out in Chrome Incognito.

## App description to paste into the form

Studywise is a responsive browser-based study planner that helps students turn daily study sessions into clear feedback. Students log the date, subject, minutes and confidence; edit or delete entries; search and filter their saved history; and set a weekly study-hours goal. Its dashboard shows total time in the last seven days, a subject chart, the subject with the lowest recorded confidence, and a goal progress bar. Smart alerts show neglected subjects and the remaining time to the weekly goal. All data is stored locally in the browser without login or a backend. Demonstration data is fictional.

## Tool disclosure to paste into the form

OpenAI ChatGPT/Codex (AI-assisted design, code, debugging, tests and documentation, with terminal/file-editing tools); HTML5; CSS3; vanilla JavaScript ES modules; browser Web APIs/localStorage; system fonts; original SVG/CSS illustrations and charts; Node.js and its built-in test runner; npm; @playwright/test 1.58.2 (including Playwright and Playwright Core); Chrome for Testing/Chromium; Prettier 3.7.4 (HTML/CSS/template formatting); Python 3 (a one-time local text helper); zsh/terminal; Git; GitHub CLI; GitHub Pages (live branch hosting); GitHub Actions (optional workflow templates); actions/checkout@v4; actions/setup-node@v4; actions/configure-pages@v5; actions/upload-pages-artifact@v3; actions/deploy-pages@v4. Video production additionally used creator-provided ElevenLabs narration (Alex Wright — Clear and Cheerful), FFmpeg 9.0.2/ffprobe, Pillow 13.0.0, faster-whisper 1.2.1 with the Whisper base.en model (Systran faster-whisper-base.en) for caption timing, Codex Computer Use for app-state capture and sharing, ChatGPT Video Understanding for frame review, and the Google Drive connector for upload/readback. The transcription environment dependency inventory is in docs/video-transcription-requirements.txt. No external AI API, app builder, backend, runtime package, or paid service is required to run the app.

## GitHub Pages setup

The project uses standard **branch publishing**. Complete source is on `main`; the app files are on `gh-pages`.

1. In **Settings → Pages**, the source is **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**.
2. To update the app, copy `index.html`, `favicon.svg`, and `src/` into that branch, keep `.nojekyll`, commit, and push. No package installation or build is needed for hosting.
3. Keep the repository public and Pages enabled **through 27 December 2026**. The app has no expiry or scheduled shutdown. Availability still depends on GitHub and the account; check the link before submitting and near the deadline.
4. The optional templates under `docs/workflows/` can be installed into `.github/workflows/` later with workflow-write permission. They are not needed for the current live site.

## Live verification

Verified on 19 December 2026:

- The public live URL returns HTTP 200 and GitHub reports the Pages deployment as built.
- All **20 browser checks passed against the deployed URL**, in fresh private browser contexts with no signed-in account: 10 desktop and 10 phone-emulation scenarios.
- The live app supports add, refresh persistence, editing/deletion, combined filters, goals, chart/progress and changing reminders.
- Phone layout checks include widths down to 320 CSS pixels.
- All website assets load without errors. The repository is public, and the homepage points to the live app.

Local calculation/syntax checks and reproduction commands are recorded in [TESTING.md](TESTING.md).

## Final checklist

- [x] Repository is public and contains all app source, README, screenshots, and tool disclosure.
- [x] Live app opens in a signed-out/private window without password or login.
- [x] Small phone screen can use the app with no page-width overflow.
- [x] Add, refresh/reopen, edit, delete, search/filter, goal, chart and progress all work.
- [x] A new Science session removes its overdue reminder; deleting it restores the reminder.
- [x] The remaining-hours alert changes when a session or goal changes.
- [x] Demonstration uses only sample/fictional data and no secrets.
- [x] Video lasts no more than 3 minutes and shows all six features.
- [x] Video link grants Anyone with the link / Viewer access and played in Chrome Incognito without login.
- [x] Repository, video and live-app links were submitted. Complete tool disclosure is in the public README; this portal did not provide a separate tools field.
- [ ] Hosting remains enabled through 27 December 2026.

## Confirmed portal submission

Successfully submitted to BUILD - Education on **19 December 2026 at 9:18 pm IST**. The portal displayed **“Project submitted!”**, **“Assigned · Project submitted”**, and **“All 3 project links submitted · view only.”** The saved repository, Drive video, and live-app URLs match the links above. The problem statement and links are now locked. All three links were individually checked in Chrome Incognito, including signed-out video playback at the displayed 2:28 duration. No problem-statement selection was changed.
