import { test, expect } from '@playwright/test';
import { initialState, sampleState, shiftDate } from '../src/model.js';

const date = '2026-12-19';
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-19T12:00:00'));
  await page.goto('./');
});
async function loadSample(page) {
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await page.getByRole('button', { name: 'Load sample data', exact: true }).click();
  await expect(page.locator('#total-time')).toHaveText('6h');
}
async function fillSession(page, { subject = 'Science', minutes = '60', confidence = '4', day = date, topic = 'Revision' } = {}) {
  await page.locator('#session-date').fill(day);
  await page.locator('#session-subject').selectOption(subject);
  await page.locator('#session-topic').fill(topic);
  await page.locator('#session-minutes').fill(minutes);
  await page.locator(`input[name="confidence"][value="${confidence}"]`).check();
}

test('F1-F3: add, refresh, edit, delete; dashboard and revision alerts update', async ({ page }) => {
  await loadSample(page);
  await expect(page.locator('#alerts')).toContainText('You haven’t studied Science for 3 days. Time to revise it!');
  await page.getByRole('button', { name: 'Log a session', exact: true }).click();
  await fillSession(page);
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#total-time')).toHaveText('7h');
  await expect(page.locator('#alerts')).not.toContainText('You haven’t studied Science');
  await page.reload();
  await expect(page.locator('#total-time')).toHaveText('7h');
  await page.getByRole('link', { name: 'Session history' }).click();
  const science = page.locator('#history-sessions tr').filter({ hasText: 'Revision' }).filter({ hasText: 'Science' });
  await science.getByRole('button', { name: /^Edit/ }).click();
  await page.locator('#session-minutes').fill('120');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await expect(page.locator('#total-time')).toHaveText('8h');
  await page.locator('#recent-sessions tr').filter({ hasText: 'Revision' }).filter({ hasText: 'Science' }).getByRole('button', { name: /^Delete/ }).click();
  await page.getByRole('button', { name: 'Delete session', exact: true }).click();
  await expect(page.locator('#total-time')).toHaveText('6h');
  await expect(page.locator('#alerts')).toContainText('You haven’t studied Science for 3 days');
});

test('F1: blank, negative, impossible, future and out-of-range inputs stay unsaved', async ({ page }) => {
  await page.getByRole('button', { name: 'Log a session', exact: true }).click();
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#error-subject')).toBeVisible();
  await expect(page.locator('#error-minutes')).toBeVisible();
  await expect(page.locator('#error-confidence')).toBeVisible();
  await fillSession(page, { minutes: '-10', day: '2026-12-20' });
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#error-date')).toBeVisible();
  await expect(page.locator('#error-minutes')).toBeVisible();
  await page.locator('#session-date').fill('');
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#session-dialog')).toBeVisible();
  await expect(page.locator('#nav-count')).toHaveText('0');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Log a session', exact: true })).toBeFocused();
});

test('F4: combined filters, text search, empty result and reversed range', async ({ page }) => {
  await loadSample(page);
  await page.getByRole('link', { name: 'Session history' }).click();
  await expect(page.locator('#history-sessions tbody tr')).toHaveCount(9);
  await page.locator('#filter-subject').selectOption('Maths');
  await expect(page.locator('#history-sessions tbody tr')).toHaveCount(3);
  await page.locator('#filter-from').fill(shiftDate(date, -2));
  await page.locator('#filter-to').fill(date);
  await expect(page.locator('#history-sessions tbody tr')).toHaveCount(2);
  await page.locator('#search').fill('ALGEBRA');
  await expect(page.locator('#history-sessions tbody tr')).toHaveCount(1);
  await page.locator('#search').fill('not a real topic');
  await expect(page.locator('#history-sessions')).toContainText('No sessions match');
  await page.getByRole('button', { name: 'Clear filters', exact: true }).first().click();
  await expect(page.locator('#history-sessions tbody tr')).toHaveCount(9);
  await page.locator('#filter-from').fill(date);
  await page.locator('#filter-to').fill('2026-01-01');
  await expect(page.locator('#filter-error')).toContainText('start date');
  await expect(page.locator('#export-csv')).toBeDisabled();
});

test('F5-F6: goal validation, progress, exact remaining time and completed state', async ({ page }) => {
  await loadSample(page);
  await page.getByRole('button', { name: 'Edit weekly goal' }).click();
  await page.locator('#goal-hours').fill('-1');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect(page.locator('#goal-error')).toContainText('0.25 to 168');
  await page.locator('#goal-hours').fill('13');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect(page.locator('#alerts')).toContainText('You’re 7 hours short of this week’s target.');
  await expect(page.locator('#goal-progress')).toHaveAttribute('aria-valuenow', '46');
  await page.reload();
  await expect(page.locator('#goal-target')).toHaveText('13h');
  await page.getByRole('button', { name: 'Edit weekly goal' }).click();
  await page.locator('#goal-hours').fill('5');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect(page.locator('#goal-progress')).toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('#alerts')).toContainText('You’ve reached your 5h weekly target!');
});

test('subject tracking supports never-studied subjects, duplicate validation and safe rendering', async ({ page }) => {
  await page.getByRole('link', { name: 'My subjects' }).click();
  await page.locator('#new-subject').fill('maths');
  await page.getByRole('button', { name: 'Add subject', exact: true }).click();
  await expect(page.locator('#subject-error')).toContainText('already tracking');
  await page.locator('#new-subject').fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'Add subject', exact: true }).click();
  await expect(page.locator('#subject-cards')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#subject-cards img')).toHaveCount(0);
  await expect(page.locator('#subject-count')).toHaveText('6 tracked');
  await page.locator('#subject-cards .subject-card').last().getByRole('button', { name: 'Untrack', exact: true }).click();
  await page.getByRole('button', { name: 'Untrack subject', exact: true }).click();
  await expect(page.locator('#subject-count')).toHaveText('5 tracked');
});

test('old low confidence remains weakest and old sessions do not count towards this week', async ({ page }) => {
  const state = initialState();
  state.sessions = [{ id: 'old', date: shiftDate(date, -7), subject: 'Science', minutes: 180, confidence: 1, topic: 'Old session', createdAt: '2026-12-12T10:00:00Z' }];
  await page.evaluate(state => localStorage.setItem('studywise.v1', JSON.stringify(state)), state);
  await page.reload();
  await expect(page.locator('#total-time')).toHaveText('0h');
  await expect(page.locator('#weakest-subject')).toHaveText('Science');
  await expect(page.locator('#weakest-caption')).toContainText('1/5 · all time');
  await expect(page.locator('#alerts')).toContainText('Science for 7 days');
});

test('corrupt storage is protected from overwrite and storage write failures are visible', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('studywise.v1', '{broken'));
  await page.reload();
  await expect(page.locator('#storage-warning')).toContainText('changes are paused');
  await page.getByRole('button', { name: 'Log a session', exact: true }).click();
  await fillSession(page);
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#session-save-error')).toContainText('not saved');
  expect(await page.evaluate(() => localStorage.getItem('studywise.v1'))).toBe('{broken');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); }; });
  await page.getByRole('button', { name: 'Log a session', exact: true }).click();
  await fillSession(page);
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.locator('#storage-warning')).toContainText('not saved');
  await expect(page.locator('#session-dialog')).toBeVisible();
});

test('CSV exports matching sessions and a fresh browser context starts empty', async ({ page, browser }) => {
  await loadSample(page);
  await page.getByRole('link', { name: 'Session history' }).click();
  await page.locator('#filter-subject').selectOption('Maths');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe(`studywise-sessions-${date}.csv`);
  const context = await browser.newContext();
  const isolated = await context.newPage();
  await isolated.goto(page.url());
  await expect(isolated.locator('#nav-count')).toHaveText('0');
  await context.close();
});

test('no horizontal overflow, runtime errors or failed assets on all pages and dialogs', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
  await loadSample(page);
  for (const hash of ['overview', 'history', 'subjects']) {
    await page.goto(`./#${hash}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'Log a session', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Escape');
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./#overview');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}px`).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('two tabs sync immediately and an open dashboard rolls over at midnight', async ({ page, context }) => {
  await loadSample(page);
  const second = await context.newPage();
  await second.clock.setFixedTime(new Date('2026-12-19T12:00:00'));
  await second.goto('./');
  await page.getByRole('button', { name: 'Edit weekly goal' }).click();
  await page.locator('#goal-hours').fill('12');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect(second.locator('#goal-target')).toHaveText('12h');
  await page.clock.setFixedTime(new Date('2026-12-20T12:00:00'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('#total-time')).toHaveText('5h 30m');
  await expect(page.locator('#today-label')).toContainText('Dec 20');
});
