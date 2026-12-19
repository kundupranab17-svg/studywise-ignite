import test from 'node:test';
import assert from 'node:assert/strict';
import { localDate, dayNumber, shiftDate, initialState, validateSession, validGoal, normalizeState, dashboard, filterSessions, sampleState } from '../src/model.js';

const today = '2026-12-19';
const session = (patch = {}) => ({ id: 'one', date: today, subject: 'Science', minutes: 60, confidence: 3, topic: 'Forces', createdAt: '2026-12-19T10:00:00Z', ...patch });
test('rejects blanks, negative/decimal/infinite time, invalid confidence and impossible/future dates', () => {
  assert.deepEqual(validateSession(session(), today), {});
  for (const date of ['', '2026-02-30', '2025-02-29', '2026-13-01', '2026-12-20', '1899-12-31', '2026-1-01']) assert.ok(validateSession(session({ date }), today).date, date);
  for (const minutes of [0, -4, 1.5, NaN, Infinity, 1441]) assert.ok(validateSession(session({ minutes }), today).minutes, String(minutes));
  for (const confidence of [0, 6, 1.5, NaN]) assert.ok(validateSession(session({ confidence }), today).confidence);
  assert.ok(validateSession(session({ subject: '  ' }), today).subject);
  assert.ok(validateSession(session({ topic: 'a'.repeat(81) }), today).topic);
  assert.ok(Number.isFinite(dayNumber('2024-02-29')));
});
test('daily study total cannot exceed 24 hours; editing excludes the original session', () => {
  const sessions = [session({ minutes: 1400 })];
  assert.ok(validateSession(session({ id: 'two', minutes: 41 }), today, sessions).minutes);
  assert.deepEqual(validateSession(session({ minutes: 1440 }), today, sessions, 'one'), {});
});
test('last seven days include today and day -6, excluding day -7 and future dates', () => {
  const state = initialState();
  state.sessions = [session(), session({ id: 'two', date: shiftDate(today, -6), minutes: 120 }), session({ id: 'three', date: shiftDate(today, -7), minutes: 999 }), session({ id: 'four', date: shiftDate(today, 1), minutes: 999 })];
  const data = dashboard(state, today);
  assert.equal(data.minutes, 180);
  assert.equal(data.remainingMinutes, 420);
  assert.equal(data.percent, 30);
  assert.equal(data.activeDays, 2);
});
test('calendar date math crosses month/year and daylight-saving boundaries', () => {
  assert.equal(shiftDate('2026-01-02', -6), '2025-12-27');
  assert.equal(shiftDate('2024-03-01', -1), '2024-02-29');
  assert.equal(dayNumber('2026-03-09') - dayNumber('2026-03-07'), 2);
  assert.equal(localDate(new Date(2026, 11, 19, 0, 1)), today);
});
test('weakest uses lowest recorded confidence across all time, with deterministic alphabetical ties', () => {
  const state = initialState();
  state.sessions = [session({ confidence: 4 }), session({ id: 'older', date: '2026-01-01', confidence: 1 }), session({ id: 'tie', subject: 'English', confidence: 1 })];
  assert.equal(dashboard(state, today).weakest.subject, 'English');
  state.sessions.pop();
  assert.equal(dashboard(state, today).weakest.id, 'older');
});
test('revision reminder triggers at exactly three days and disappears after adding a recent session', () => {
  const state = initialState();
  state.sessions = [session({ date: shiftDate(today, -3) })];
  assert.equal(dashboard(state, today).neglected.find(s => s.subject === 'Science').days, 3);
  state.sessions.push(session({ id: 'new', date: today }));
  assert.equal(dashboard(state, today).neglected.some(s => s.subject === 'Science'), false);
  assert.equal(dashboard(state, today).neglected.find(s => s.subject === 'Maths').days, null);
});
test('goal progress caps at 100%, remaining time never becomes negative', () => {
  const state = initialState(); state.goalHours = 0.25; state.sessions = [session()];
  const data = dashboard(state, today);
  assert.equal(data.percent, 100); assert.equal(data.remainingMinutes, 0);
  for (const value of [0, -1, 169, NaN, Infinity, 1.1]) assert.equal(validGoal(value), false);
  for (const value of [0.25, 10, 10.5, 168]) assert.equal(validGoal(value), true);
});
test('history filters combine subject, inclusive range and case-insensitive topic search', () => {
  const sessions = [session({ id: 'one', date: '2026-12-18' }), session({ id: 'two', date: today }), session({ id: 'three', date: today, subject: 'Maths' })];
  const result = filterSessions(sessions, { subject: 'Science', from: '2026-12-18', to: today, query: 'FORCES' });
  assert.deepEqual(result.map(s => s.id), ['two', 'one']);
  assert.equal(sessions[0].id, 'one');
});
test('sample workspace is fictional, valid, and demonstrates a three-day Science reminder', () => {
  const state = sampleState(today);
  assert.deepEqual(normalizeState(state, today), state);
  assert.equal(dashboard(state, today).minutes, 360);
  assert.equal(dashboard(state, today).neglected.find(s => s.subject === 'Science').days, 3);
  assert.equal(dashboard(state, today).weakest.subject, 'Science');
});
test('invalid saved schema, duplicate IDs and broken records are rejected without silent data loss', () => {
  const state = initialState();
  assert.deepEqual(normalizeState(state, today), state);
  assert.throws(() => normalizeState({ ...state, goalHours: -1 }, today));
  assert.throws(() => normalizeState({ ...state, subjects: ['Maths', 'maths'] }, today));
  assert.throws(() => normalizeState({ ...state, sessions: [session(), session()] }, today));
  assert.throws(() => normalizeState({ ...state, sessions: [session({ date: '2026-02-30' })] }, today));
});
