# Validation record

## Completed local checks

- Syntax checks passed for the application, model, and development server.
- **10 Node.js tests passed** for validation, impossible dates, rolling-week boundaries, daylight-saving-safe date arithmetic, confidence selection, goal saturation, revision inactivity, combined filters, sample state, and persisted data validation.
- **20 Playwright browser tests passed**: 10 interaction scenarios each in desktop Chrome and a phone-sized Chrome context with iPhone 13 viewport/touch emulation.
- Responsive page-width checks covered **320, 375, 768, 1024, and 1440 CSS pixels**.
- Desktop, phone, session form, and history screenshots were captured and visually reviewed.
- npm installation reported zero known vulnerabilities in the development dependencies at the time of installation.

The phone checks emulate a phone in Chromium; they are not a physical-device or Safari compatibility certification. Tests use fictional data and an isolated browser workspace.

## Browser scenarios

1. Add a Science session, refresh, edit its time, delete it, and verify dashboard/alert changes.
2. Reject missing required fields, future dates, and negative minutes; preserve keyboard focus on closing the dialog.
3. Combine subject, date range and case-insensitive topic filters; clear filters and handle a reversed date range.
4. Reject an invalid goal, show an exact seven-hour shortfall, persist a changed goal, and cap completed progress at 100%.
5. Add/untrack subjects, reject case-insensitive duplicates, and display HTML-like subject text safely.
6. Keep old low confidence in the weakest-subject calculation while excluding old time from the rolling week.
7. Protect corrupted storage from overwrite and display storage-quota failures without claiming a save succeeded.
8. Download filtered CSV and check that a separate fresh browser context starts with no saved sessions.
9. Load every page/dialog without JavaScript errors, missing assets, or page-width overflow at the tested widths.
10. Synchronize a changed goal between tabs and update an open dashboard when the calendar date changes.

## Reproduce

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run test:browser
```

If Google Chrome is already installed, tests can use it without downloading Chromium:

```sh
STUDYWISE_BROWSER_CHANNEL=chrome npm run test:browser
```

To exercise a deployed site, set `STUDYWISE_TEST_URL` to its complete app URL, including a trailing repository path if applicable:

```sh
STUDYWISE_TEST_URL=https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/ npm run test:browser
```

## Completed live checks

On 19 December 2026, the same **20 browser scenarios passed against https://kundupranab17-svg.github.io/studywise-ignite/** using fresh, nonpersistent/private browser contexts, without login. GitHub reported the deployment as built, the public page returned HTTP 200, and the public repository was verified.

The site publishes the static app files from `gh-pages`. Source, tests and documentation are on `main`. Live browser tests were run from the local test suite; the optional CI templates in `docs/workflows/` are not installed.

The verification covers the working deployment at test time; it is not a guarantee of future platform uptime.
