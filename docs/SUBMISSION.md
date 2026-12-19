# Buildathon submission

## Links to complete

- **Public source repository:** https://github.com/kundupranab17-svg/studywise-ignite
- **Live app:** https://kundupranab17-svg.github.io/studywise-ignite/
- **Explanation video:** not yet recorded or uploaded. Use [DEMO-SCRIPT.md](DEMO-SCRIPT.md).

## App description to paste into the form

Studywise is a responsive browser-based study planner that helps students turn daily study sessions into clear feedback. Students log the date, subject, minutes and confidence; edit or delete entries; search and filter their saved history; and set a weekly study-hours goal. Its dashboard shows total time in the last seven days, a subject chart, the subject with the lowest recorded confidence, and a goal progress bar. Smart alerts show neglected subjects and the remaining time to the weekly goal. All data is stored locally in the browser without login or a backend. Demonstration data is fictional.

## Tool disclosure to paste into the form

OpenAI ChatGPT/Codex (AI-assisted design, code, debugging, tests and documentation, with terminal/file-editing tools); HTML5; CSS3; vanilla JavaScript ES modules; browser Web APIs/localStorage; system fonts; original SVG/CSS illustrations and charts; Node.js and its built-in test runner; npm; @playwright/test 1.58.2 (including Playwright and Playwright Core); Chrome for Testing/Chromium; Prettier 3.7.4 (HTML/CSS/template formatting); Python 3 (a one-time local text helper); zsh/terminal; Git; GitHub CLI; GitHub Actions and GitHub Pages deployment workflow; actions/checkout@v4; actions/setup-node@v4; actions/configure-pages@v5; actions/upload-pages-artifact@v3; actions/deploy-pages@v4. No external AI API, app builder, backend, runtime package, or paid service is required.

## GitHub Pages setup

The project uses standard **branch publishing**. Complete source is on `main`; the app files are on `gh-pages`.

1. In **Settings → Pages**, the source is **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**.
2. To update the app, copy `index.html`, `favicon.svg`, and `src/` into that branch, keep `.nojekyll`, commit, and push. No package installation or build is needed for hosting.
3. Keep the repository public and Pages enabled **through 27 December 2026**. The app has no expiry or scheduled shutdown. Availability still depends on GitHub and the account; check the link before submitting and near the deadline.
4. The optional templates under `docs/workflows/` can be installed into `.github/workflows/` later with workflow-write permission. They are not needed for the current live site.

## Live verification

Live-link verification results will be recorded here after the first deployment finishes. Local automated checks are recorded in [TESTING.md](TESTING.md).

## Final checklist

- [ ] Repository is public and contains all app source, README, screenshots, and tool disclosure.
- [ ] Live app opens in a signed-out/private window without password or login.
- [ ] Small phone screen can use the app with no page-width overflow.
- [ ] Add, refresh/reopen, edit, delete, search/filter, goal, chart and progress all work.
- [ ] A new Science session removes its overdue reminder; deleting it restores the reminder.
- [ ] The remaining-hours alert changes when a session or goal changes.
- [ ] Demonstration uses only sample/fictional data and no secrets.
- [ ] Video lasts no more than 3 minutes and shows all six features.
- [ ] Video link is accessible to anyone with the link; test it signed out.
- [ ] Repo link, live link, video link, and complete tools disclosure are entered in the submission form.
- [ ] Hosting remains enabled through 27 December 2026.
