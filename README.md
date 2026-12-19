# Studywise

**Make room for progress.** A responsive personal study planner built for the UpGrad School Ignite Buildathon. Studywise turns short daily logs into a clear picture of study time, confidence, neglected subjects, and progress towards a weekly goal.

**[Open the live app](https://kundupranab17-svg.github.io/studywise-ignite/)** · **[Public source repository](https://github.com/kundupranab17-svg/studywise-ignite)** · **[Watch the 2:28 demo](https://drive.google.com/file/d/1uI7GkV4W0rZYbVEO0uh_SOwASRLb7lZ-/view?usp=drivesdk)**

No account, backend, API key, subscription, or internet connection is required to use the app after its files have loaded. All study data stays in the browser’s `localStorage`.

## Screenshots

Screenshots show **fictional sample sessions**, not personal student data.

![Studywise desktop dashboard](docs/screenshots/desktop.png)
![Studywise phone dashboard](docs/screenshots/phone.png)
![Editable session journal with filters](docs/screenshots/history.png)

## Run locally

Requires Node.js 20 or later. The app itself has **zero runtime package dependencies**.

```sh
npm start
```

Open **http://localhost:4173**. A local server is necessary because the app uses JavaScript modules; do not open `index.html` using a `file://` URL. Another static HTTP server also works.

To run automated checks:

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run test:browser
```

## The six required features

| Requirement | How Studywise delivers it |
| --- | --- |
| F1 — Add an entry | Date, subject, positive whole minutes, confidence 1–5, and an optional topic. Field-level validation rejects missing values, impossible or future dates, invalid ratings, and nonpositive minutes. |
| F2 — Saved history | Every session is stored locally and listed by study date, newest first. Same-date ties use creation time. Refreshing or reopening the same browser keeps entries. |
| F3 — Edit and delete | Edit any session or delete it after confirmation. The chart, totals, goal, confidence summary, and reminders update immediately. |
| F4 — Filter or search | Combine subject, inclusive start/end dates, and case-insensitive subject/topic/date search. Clear filters with one action. Reversed date ranges show an error. |
| F5 — Goal and dashboard | Set a weekly hours goal. See rolling-seven-day study time, session count, time by subject, weakest subject, active days, and an accessible progress bar. |
| F6 — Smart alerts | Reminders identify tracked subjects not studied for at least three calendar days, and calculate the remaining time to the weekly target. Both update when the underlying records change. |

Additional features: tracked subject management, daily activity indicators, filtered CSV export, explicit fictional sample mode, keyboard-friendly dialogs, and synchronization between tabs on the same origin. No external AI service is used inside the app.

## How the calculations work

- **“This week” means today and the six previous local calendar dates.** It is not Monday–Sunday. The same window powers the chart, total, sessions, active days, progress, and target alert.
- **Time studied:** sum of session minutes within that window. Displayed as hours and minutes, without rounding away minutes.
- **Weakest subject:** subject of the lowest confidence rating among **all saved sessions**. It intentionally uses the lowest recorded rating, not an average or the most recent rating. Equal ratings break ties alphabetically by subject, then by most recent date. The card says “all time” to make its scope clear.
- **Weekly progress:** `min(100, round(totalMinutes / (goalHours × 60) × 100))`. The minutes and hours remain visible, including when the goal is exceeded.
- **Remaining time:** `max(0, goalHours × 60 − totalMinutes)`. At or above the goal, the shortfall message changes to a completion message.
- **Revision reminders:** compare today with the subject’s latest study date. At 3 or more days, show the number of days without study. Never-studied subjects get a separate message. An overdue weakest subject is shown first; other subjects are ordered by inactivity. Adding a recent session removes that subject’s overdue reminder; changing or deleting it can bring the reminder back. Additional neglected subjects can be expanded below the primary reminders.
- **Dates:** strict calendar validation rejects dates such as February 30. Day arithmetic uses UTC day numbers derived from local calendar dates, avoiding daylight-saving off-by-one errors. The dashboard rechecks the date when a tab regains focus and every 30 seconds.
- **Goals:** 0.25–168 hours in 0.25-hour steps. Session durations are whole minutes from 1 to 1,440, and all sessions for a single day must total no more than 1,440 minutes.

## A quick demo

1. Click **Try sample data → Load sample data**. The labelled sample workspace has 6 hours studied in the last seven days, a 10-hour goal, and Science last studied three days ago.
2. Open the goal editor and set **13 hours**. The target alert says **“You’re 7 hours short of this week’s target.”**
3. Log **Science, today, 60 minutes, confidence 4**. Study time becomes 7 hours and the overdue Science reminder disappears.
4. Open **Session history**. Search for the topic, combine a subject and date range, then edit or delete the new session.
5. Refresh to demonstrate persistence. The sample banner offers a confirmed reset back to an empty workspace; it explicitly warns that any sessions added while in sample mode are also removed.

The completed demo is an edited walkthrough of captured working-app states, with creator-supplied ElevenLabs narration, captions and explanatory cards. Its length is **2 minutes 28 seconds**, at 1920 × 1080 and 30 fps. See [the video production notes](docs/VIDEO.md), [the timed demo script](docs/DEMO-SCRIPT.md), and [submission instructions](docs/SUBMISSION.md).

## Storage, privacy, and practical limits

- Data is stored under `studywise.v1`, separately for each browser profile and website origin. A different browser, device, incognito session, or local-vs-live URL has a separate workspace. Nothing is uploaded to a server by the app.
- Private browsing usually clears data when its private session ends. Clearing site data or browser storage removes saved sessions. Use the journal’s CSV export to retain a copy; CSV import is not implemented.
- A storage failure is displayed and an unsaved edit remains in its dialog. Corrupted saved data is not silently replaced. Export/copy the raw value from browser developer tools before resetting damaged site storage.
- Reminders appear **inside the dashboard**. They are not push notifications and cannot alert you while the app is closed.
- Dashboard totals do not change when history filters change. This is labelled in the journal. CSV export follows the active filters.
- At least one subject must remain tracked; up to 30 subjects are supported. Untracking stops reminders without removing its historical sessions.
- Stored text is escaped before display. CSV exports protect spreadsheet cells from leading formula characters. No secrets are needed or included.
- Cross-tab updates close open dialogs before reloading the updated workspace, avoiding an edit against an outdated record. This is a simple local app; it is not a concurrent database for coordinated simultaneous edits.
- Use sample or fictional data for buildathon testing and demonstrations.

## Project structure

```text
index.html              Semantic app layout and dialogs
favicon.svg             Original inline vector book mark
src/app.js              UI, localStorage, forms, filtering, chart, export
src/model.js            Validated data model and pure calculation functions
src/styles.css          Responsive styles, layouts, states and accessibility
src/type.css            Local system-font note; no font downloads
server.mjs              Dependency-free local development server
tests/model.test.mjs    Calendar, validation, totals, confidence and alert tests
tests/app.spec.js       Desktop and phone browser interaction tests
playwright.config.js    Browser test and local server configuration
docs/                   Screenshots, video script and submission guide
docs/workflows/         Optional CI and static deployment workflow templates
```

## Every tool and library used

| Tool / library | Use |
| --- | --- |
| OpenAI ChatGPT / Codex | AI-assisted planning, interface design, code, debugging, tests, and documentation. Codex terminal and file-editing tools were used. |
| HTML5, CSS3, vanilla JavaScript (ES modules) | App implementation. No frontend framework or component library. |
| Browser Web APIs | `localStorage`, native `dialog`, `Intl.DateTimeFormat`, `FormData`, `Blob`, object URLs, `crypto.randomUUID`, and CSS/SVG for charts and icons. |
| System fonts | Local system font stack; no third-party font or image requests. |
| Node.js | Local static development server, built-in test runner, and syntax checks. Developed with Node.js 26.13.0. |
| npm | Development dependency installation and package scripts; exact versions recorded in `package-lock.json`. |
| `@playwright/test` 1.58.2 | Development-only automated browser tests and screenshots. Includes Playwright and Playwright Core as transitive development dependencies. |
| Chrome for Testing / Chromium | Desktop browser checks and emulated phone viewport/touch checks. Phone emulation is not a physical iPhone test. |
| Prettier 3.7.4 | Development-only formatting of HTML, CSS and workflow templates. |
| Python 3 | Development helpers and demo-video production; not required to run the app. |
| ElevenLabs | User-provided synthetic English narration for the 2:28 demonstration video (Alex Wright — Clear and Cheerful voice). |
| FFmpeg 9.0.2 / ffprobe | Video composition, H.264/AAC encoding, burned-in captions, duration checks and audio-level normalization. |
| Pillow 13.0.0 | Composition of video frames from captured app states and explanatory title cards. |
| faster-whisper 1.2.1 / Whisper base.en | Local speech transcription used to time captions. Model downloaded from Systran’s faster-whisper-base.en repository. Transitive package versions are listed in [video-transcription-requirements.txt](docs/video-transcription-requirements.txt). |
| Codex Computer Use | Captured actual app states for the edited walkthrough and managed sharing in the browser. |
| ChatGPT Video Understanding | Sampled the rendered video’s frames for review. |
| Google Drive connector | Upload and metadata verification for the demo video. |
| zsh / terminal | Local development commands. |
| Git and GitHub CLI (`gh`) | Version control and repository/deployment setup. |
| GitHub Pages | Static hosting from the `gh-pages` branch. |
| GitHub Actions | Optional automated-check and deployment templates, included under `docs/workflows/`; not enabled in this repository. |
| `actions/checkout@v4`, `actions/setup-node@v4` | CI repository checkout and Node.js setup. |
| `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4` | GitHub Pages configuration, static artifact upload and deployment. |

No app builder, backend, paid API, analytics tracker, external runtime library, chart package, icon package, AI API, remote font, or stock image was used. The book mark, plant illustration, interface icons, and charts are original SVG/CSS in the source.

## Deployment

Deploy `index.html`, `favicon.svg`, and `src/` together to any static web host. No build step or environment variables are needed. Relative asset paths support both a domain root and a GitHub Pages repository subpath.

The live site is published from the `gh-pages` branch, containing only the public app files and `.nojekyll`. The `main` branch contains the complete source, tests, and documentation. The saved GitHub credential does not have workflow-write permission, so optional Actions templates are included under `docs/workflows/` rather than installed. They can be copied to `.github/workflows/` later using an account/credential with the required permission. See [submission instructions](docs/SUBMISSION.md) for the final live-link and video checklist.
