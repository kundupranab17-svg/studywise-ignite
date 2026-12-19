export const STORAGE_KEY = 'studywise.v1';
export const DEFAULT_SUBJECTS = ['Maths', 'Science', 'English', 'History', 'Computer Science'];
export const COLORS = ['#6b62b8', '#82ad96', '#d5a367', '#90a9c3', '#c18b9f', '#a3ad78', '#a58bc5', '#77aab0'];

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Work in calendar-day numbers, so daylight-saving changes never create 23/25-hour days.
export function dayNumber(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return NaN;
  const [year, month, day] = iso.split('-').map(Number);
  if (year < 1900 || year > 9999) return NaN;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return NaN;
  return date.getTime() / 86400000;
}

export function shiftDate(iso, days) {
  return new Date((dayNumber(iso) + days) * 86400000).toISOString().slice(0, 10);
}

export function initialState() {
  return { version: 1, goalHours: 10, subjects: [...DEFAULT_SUBJECTS], sessions: [], demo: false };
}

export function validateSession(entry, today = localDate(), sessions = [], editingId = null) {
  const errors = {};
  const date = dayNumber(entry.date);
  if (!Number.isFinite(date) || date > dayNumber(today)) errors.date = 'Choose a real date from 1900 through today.';
  if (typeof entry.subject !== 'string' || !entry.subject.trim() || entry.subject.trim().length > 40) errors.subject = 'Choose a subject (up to 40 characters).';
  if (!Number.isInteger(entry.minutes) || entry.minutes < 1 || entry.minutes > 1440) errors.minutes = 'Enter whole minutes from 1 to 1,440.';
  const otherMinutes = sessions.filter(s => s.date === entry.date && s.id !== editingId).reduce((n, s) => n + s.minutes, 0);
  if (!errors.minutes && otherMinutes + entry.minutes > 1440) errors.minutes = `This would exceed 1,440 study minutes in one day. You have ${1440 - otherMinutes} minutes available.`;
  if (!Number.isInteger(entry.confidence) || entry.confidence < 1 || entry.confidence > 5) errors.confidence = 'Choose a confidence rating from 1 to 5.';
  if (typeof entry.topic !== 'string' || entry.topic.length > 80) errors.topic = 'Keep the topic to 80 characters or fewer.';
  return errors;
}

export function validGoal(value) {
  return Number.isFinite(value) && value >= 0.25 && value <= 168 && Number.isInteger(value * 4);
}

export function normalizeState(value, today = localDate()) {
  if (!value || value.version !== 1 || !Array.isArray(value.sessions) || !Array.isArray(value.subjects) || !validGoal(value.goalHours)) throw new Error('Invalid saved data');
  const subjects = value.subjects.map(s => typeof s === 'string' ? s.trim() : '');
  if (subjects.length < 1 || subjects.length > 30 || subjects.some(s => !s || s.length > 40) || new Set(subjects.map(s => s.toLowerCase())).size !== subjects.length) throw new Error('Invalid subjects');
  const sessions = [];
  const ids = new Set();
  for (const session of value.sessions) {
    if (!session || typeof session.id !== 'string' || !session.id || ids.has(session.id) || typeof session.createdAt !== 'string' || !Number.isFinite(Date.parse(session.createdAt)) || Object.keys(validateSession(session, today, sessions)).length) throw new Error('Invalid sessions');
    ids.add(session.id);
    sessions.push({ id: session.id, date: session.date, subject: session.subject.trim(), minutes: session.minutes, confidence: session.confidence, topic: session.topic, createdAt: session.createdAt });
  }
  return { version: 1, goalHours: value.goalHours, subjects, sessions, demo: value.demo === true };
}

export function sortedSessions(sessions) {
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
}

export function filterSessions(sessions, { subject = '', from = '', to = '', query = '' } = {}) {
  const term = query.trim().toLowerCase();
  return sortedSessions(sessions).filter(s => (!subject || s.subject === subject) && (!from || s.date >= from) && (!to || s.date <= to) && (!term || `${s.subject} ${s.topic} ${s.date}`.toLowerCase().includes(term)));
}

export function dashboard(state, today = localDate()) {
  const todayNumber = dayNumber(today);
  const weekly = state.sessions.filter(s => { const age = todayNumber - dayNumber(s.date); return age >= 0 && age <= 6; });
  const minutes = weekly.reduce((total, session) => total + session.minutes, 0);
  const targetMinutes = state.goalHours * 60;
  const subjectNames = [...new Set([...state.subjects, ...state.sessions.map(s => s.subject)])];
  const bySubject = subjectNames.map((subject, index) => ({ subject, minutes: weekly.filter(s => s.subject === subject).reduce((n, s) => n + s.minutes, 0), color: COLORS[index % COLORS.length] }));
  const lowest = [...state.sessions].sort((a, b) => a.confidence - b.confidence || a.subject.localeCompare(b.subject) || b.date.localeCompare(a.date))[0];
  const neglected = state.subjects.map(subject => {
    const last = sortedSessions(state.sessions.filter(s => s.subject === subject))[0];
    return { subject, days: last ? todayNumber - dayNumber(last.date) : null };
  }).filter(s => s.days === null || s.days >= 3).sort((a, b) => (b.days ?? Infinity) - (a.days ?? Infinity) || a.subject.localeCompare(b.subject));
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(today, index - 6);
    return { date, minutes: weekly.filter(s => s.date === date).reduce((n, s) => n + s.minutes, 0) };
  });
  return { weekly, minutes, targetMinutes, remainingMinutes: Math.max(0, targetMinutes - minutes), percent: Math.min(100, Math.round(minutes / targetMinutes * 100)), bySubject, weakest: lowest || null, neglected, days, activeDays: days.filter(d => d.minutes > 0).length };
}

export function duration(minutes) {
  if (!minutes) return '0h';
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return [hours ? `${hours}h` : '', rest ? `${rest}m` : ''].filter(Boolean).join(' ');
}

export function sampleState(today = localDate()) {
  const state = initialState();
  state.demo = true;
  const examples = [
    [0, 'Maths', 60, 4, 'Quadratic equations'],
    [0, 'English', 30, 4, 'Poetry & literary devices'],
    [-1, 'Computer Science', 75, 5, 'Loops & functions'],
    [-2, 'Maths', 45, 3, 'Algebra practice'],
    [-3, 'Science', 45, 2, 'Forces & motion'],
    [-4, 'English', 45, 4, 'Reading comprehension'],
    [-5, 'History', 30, 3, 'The Industrial Revolution'],
    [-6, 'Maths', 30, 3, 'Geometry revision'],
    [-9, 'Science', 60, 3, 'Introduction to chemistry']
  ];
  state.sessions = examples.map(([offset, subject, minutes, confidence, topic], index) => ({ id: `sample-${index}`, date: shiftDate(today, offset), subject, minutes, confidence, topic, createdAt: `${shiftDate(today, offset)}T${String(12 - index).padStart(2, '0')}:00:00.000Z` }));
  return state;
}
