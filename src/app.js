import { STORAGE_KEY, COLORS, localDate, dayNumber, shiftDate, initialState, normalizeState, validateSession, validGoal, dashboard, duration, sortedSessions, filterSessions, sampleState } from './model.js';

const $ = selector => document.querySelector(selector);
const icons = {
  book: '<path d="M12 5c-3-2-7-2-10-1v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 1Zm0 0v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-9 10 9 5 9-5M3 18l9 5 9-5"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h2m4 0h2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14l-1 7 7-2"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  sparkles: '<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Zm7-1v4m-2-2h4"/>',
  sprout: '<path d="M12 22V11M12 17C4 17 2 11 3 7c6-1 9 3 9 8M12 12C12 5 17 2 22 3c1 5-3 10-10 9"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.book}</svg>`;
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

let state = initialState();
let persistenceBlocked = false;
let editingId = null;
let pendingAction = null;
let toastTimer;
let renderedDate = localDate();
let opener = null;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== null) state = normalizeState(JSON.parse(raw));
} catch {
  persistenceBlocked = true;
  $('#storage-warning').hidden = false;
  $('#storage-warning').textContent = 'Saved data could not be read, or browser storage is blocked. To protect existing data, changes are paused. Enable site storage, or use another browser. If saved data is damaged, export it from browser storage before resetting this site’s data.';
}

function commit(next) {
  if (persistenceBlocked) { toast('Changes paused. Please check the storage message above.'); return false; }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state = next;
    render();
    return true;
  } catch {
    $('#storage-warning').hidden = false;
    $('#storage-warning').textContent = 'Your change was not saved. Browser storage may be full or disabled. Export your existing sessions from Session history, then free up space or enable storage and try again.';
    return false;
  }
}

function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => $('#toast').hidden = true, 4200);
}

function dateText(iso, options = { month: 'short', day: 'numeric' }) {
  // Local noon prevents UTC parsing from moving a calendar date into yesterday.
  return new Intl.DateTimeFormat('en', options).format(new Date(`${iso}T12:00:00`));
}

function options(subjects, placeholder = '') {
  return `${placeholder ? `<option value="">${escape(placeholder)}</option>` : ''}${subjects.map(s => `<option value="${escape(s)}">${escape(s)}</option>`).join('')}`;
}

function navigate() {
  const requested = location.hash.slice(1);
  const page = ['overview', 'history', 'subjects'].includes(requested) ? requested : 'overview';
  const headings = {
    overview: ['Overview', 'Make room for progress<span>.</span>', 'A clearer picture of your time. A little closer to your goals.'],
    history: ['Session history', 'Every session counts<span>.</span>', 'Your effort, remembered. Find, refine, and reflect on your study time.'],
    subjects: ['My subjects', 'Find your study balance<span>.</span>', 'Keep your subjects in sight, so nothing gets left behind.']
  };
  document.querySelectorAll('.page').forEach(el => el.hidden = el.id !== `${page}-page`);
  document.querySelectorAll('[data-page]').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
    if (el.dataset.page === page) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
  });
  $('#page-breadcrumb').textContent = headings[page][0];
  $('#page-title').innerHTML = headings[page][1];
  $('#page-subtitle').textContent = headings[page][2];
  document.title = `${headings[page][0]} · Studywise`;
}

function render() {
  const today = localDate();
  renderedDate = today;
  const data = dashboard(state, today);
  $('#today-label').textContent = dateText(today, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  $('#week-range').textContent = `${dateText(shiftDate(today, -6))} – ${dateText(today)}`;
  $('#nav-count').textContent = state.sessions.length;
  $('#total-time').textContent = duration(data.minutes);
  const studiedSubjects = data.bySubject.filter(s => s.minutes > 0).length;
  $('#total-caption').textContent = studiedSubjects ? `Across ${studiedSubjects} subject${studiedSubjects === 1 ? '' : 's'} in the last 7 days` : 'Your study time in the last 7 days';
  $('#session-count').innerHTML = `${data.weekly.length}<span>session${data.weekly.length === 1 ? '' : 's'}</span>`;
  $('#sessions-caption').textContent = data.weekly.length ? `${Math.round(data.minutes / data.weekly.length)} min average · keep making space` : 'Every session is a step forward';
  $('#weakest-subject').textContent = data.weakest?.subject || 'A fresh start';
  $('#weakest-subject').title = data.weakest?.subject || '';
  $('#weakest-caption').textContent = data.weakest ? `Lowest recorded: ${data.weakest.confidence}/5 · all time` : 'Log confidence to find your focus';
  $('#active-days').innerHTML = `${data.activeDays}<span>/ 7 days</span>`;
  $('#day-dots').innerHTML = data.days.map(d => `<span class="day-dot ${d.minutes ? 'studied' : ''}" title="${escape(dateText(d.date, { weekday: 'long', month: 'short', day: 'numeric' }))}: ${duration(d.minutes)}" aria-label="${escape(d.date)}: ${duration(d.minutes)}">${dateText(d.date, { weekday: 'short' }).slice(0, 1)}</span>`).join('');
  $('#goal-percent').textContent = `${data.percent}%`;
  $('#goal-ring').style.setProperty('--progress', `${data.percent}%`);
  $('#goal-current').textContent = duration(data.minutes);
  $('#goal-target').textContent = duration(data.targetMinutes);
  $('#goal-fill').style.width = `${data.percent}%`;
  $('#goal-progress').setAttribute('aria-valuenow', data.percent);
  $('#goal-progress').setAttribute('aria-valuetext', `${duration(data.minutes)} studied of a ${duration(data.targetMinutes)} goal`);
  $('#goal-caption').textContent = data.remainingMinutes ? `${duration(data.remainingMinutes)} to go. You’ve got this.` : `Goal reached. Take a moment to celebrate!`;
  $('#chart-total').textContent = `${duration(data.minutes)} total`;
  renderChart(data);
  renderAlerts(data);
  $('#recent-sessions').innerHTML = sessionTable(sortedSessions(state.sessions).slice(0, 4), false);
  const selectedFilter = $('#filter-subject').value;
  const allSubjects = [...new Set([...state.subjects, ...state.sessions.map(s => s.subject)])];
  $('#filter-subject').innerHTML = options(allSubjects, 'All subjects');
  if (allSubjects.includes(selectedFilter)) $('#filter-subject').value = selectedFilter;
  renderHistory();
  renderSubjects(data);
  $('#demo-banner').hidden = !state.demo && state.sessions.length > 0;
  $('#demo-message').textContent = state.demo ? 'You’re exploring fictional sample data. Make yourself at home.' : 'A fresh page, a fresh start. Log your first session or take a look around.';
  $('#demo-button').textContent = state.demo ? 'Clear sample data ↗' : 'Try sample data ↗';
  navigate();
}

function renderChart(data) {
  if (!data.minutes) {
    $('#subject-chart').innerHTML = `<div class="empty-chart"><strong>Your time will tell a story.</strong><span>Log a session to see your subject balance.</span></div>`;
    return;
  }
  const subjects = data.bySubject;
  const maximum = Math.max(...subjects.map(s => s.minutes));
  const step = Math.max(15, Math.ceil(maximum / 4 / 15) * 15);
  const scale = step * 4;
  $('#subject-chart').innerHTML = `<div class="chart-plot"><div class="chart-grid" aria-hidden="true">${[4, 3, 2, 1, 0].map(n => `<div><span>${duration(n * step)}</span></div>`).join('')}</div><div class="bars" role="list" aria-label="Study time per subject in the last 7 days">${subjects.map(s => `<div class="bar-column" role="listitem" aria-label="${escape(s.subject)}: ${duration(s.minutes)}"><div class="bar ${s.minutes ? '' : 'zero'}" style="height:${s.minutes / scale * 100}%;background:${s.color}"><span class="bar-value">${s.minutes ? duration(s.minutes) : ''}</span></div><span class="bar-name">${escape(s.subject)}</span></div>`).join('')}</div></div>`;
  // Large subject collections use an accessible horizontal chart, avoiding tiny phone bars.
  $('#subject-chart').classList.toggle('many-subjects', subjects.length > 7);
  if (subjects.length > 7) {
    $('#subject-chart').innerHTML = `<div class="horizontal-chart" role="list" aria-label="Study time per subject in the last 7 days">${subjects.map(s => `<div class="horizontal-row" role="listitem" aria-label="${escape(s.subject)}: ${duration(s.minutes)}"><span>${escape(s.subject)}</span><div><i style="width:${s.minutes / maximum * 100}%;background:${s.color}"></i></div><b>${duration(s.minutes)}</b></div>`).join('')}</div>`;
  }
}

function revisionAlert(item) {
  const text = item.days === null ? `No ${item.subject} sessions yet. Give it a little time.` : `You haven’t studied ${item.subject} for ${item.days} days. Time to revise it!`;
  return `<article class="alert"><div class="alert-icon">${icon('sprout')}</div><div><h3>${escape(text)}</h3><p>A short revision session can help it feel familiar again.</p><button class="text-button" data-revise="${escape(item.subject)}">Make time for ${escape(item.subject)} <span aria-hidden="true">→</span></button></div></article>`;
}

function renderAlerts(data) {
  // Put an overdue weak subject first; keep every other reminder available below.
  const reminders = [...data.neglected].sort((a, b) => Number(b.subject === data.weakest?.subject) - Number(a.subject === data.weakest?.subject));
  const revision = reminders[0];
  const first = revision ? revisionAlert(revision) : `<article class="alert"><div class="alert-icon">${icon('sprout')}</div><div><h3>Every tracked subject has had some attention recently.</h3><p>All your subjects have a session in the last 3 days. Keep the balance going.</p><a class="text-button" href="#subjects">See your subjects <span aria-hidden="true">→</span></a></div></article>`;
  const remaining = data.remainingMinutes;
  const hours = Math.floor(remaining / 60);
  const minutes = remaining % 60;
  const remainingText = [hours ? `${hours} hour${hours === 1 ? '' : 's'}` : '', minutes ? `${minutes} minute${minutes === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');
  const targetText = remaining ? `You’re ${remainingText} short of this week’s target.` : `You’ve reached your ${duration(data.targetMinutes)} weekly target!`;
  const second = `<article class="alert purple"><div class="alert-icon">${icon('target')}</div><div><h3>${escape(targetText)}</h3><p>${remaining ? 'A few focused sessions can make a difference. This week means the last 7 days.' : 'Your effort is adding up. Rest, reflect, and keep a sustainable pace.'}</p><button class="text-button" data-action="${remaining ? 'add' : 'goal'}">${remaining ? 'Log a little progress' : 'Review your weekly intention'} <span aria-hidden="true">→</span></button></div></article>`;
  $('#alerts').innerHTML = first + second;
  const extra = reminders.slice(1);
  $('#more-reminders').hidden = !extra.length;
  $('#more-reminders-label').textContent = `${extra.length} more subject${extra.length === 1 ? '' : 's'} could use a little attention`;
  $('#extra-alerts').innerHTML = extra.map(revisionAlert).join('');
}

function sessionTable(sessions, filtered) {
  if (!sessions.length) return `<div class="empty-state"><div class="empty-icon">${icon('book')}</div><h3>${filtered ? 'No sessions match just yet.' : 'Your next small win starts here.'}</h3><p>${filtered ? 'Try a different subject, date range or search term.' : 'Log what you studied and watch your progress take shape.'}</p>${filtered ? '<button class="text-button" data-action="clear-filters">Clear filters →</button>' : '<button class="button secondary small" data-action="add">Log your first session →</button>'}</div>`;
  const subjects = [...new Set([...state.subjects, ...state.sessions.map(s => s.subject)])];
  return `<div class="table-scroll"><table><caption class="sr-only">Saved study sessions. Newest study date first.</caption><thead><tr><th scope="col">Subject / topic</th><th scope="col">Date</th><th scope="col">Time</th><th scope="col">Confidence</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>${sessions.map(s => `<tr data-session-id="${escape(s.id)}"><td><span class="session-subject"><i class="subject-bullet" style="background:${COLORS[subjects.indexOf(s.subject) % COLORS.length]}" aria-hidden="true"></i>${escape(s.subject)}</span>${s.topic ? `<span class="session-topic" title="${escape(s.topic)}">${escape(s.topic)}</span>` : ''}</td><td class="table-date"><time datetime="${s.date}" title="${escape(dateText(s.date, { year: 'numeric', month: 'long', day: 'numeric' }))}">${dateText(s.date)}${s.date.slice(0, 4) !== localDate().slice(0, 4) ? `<small class="table-year"> ${s.date.slice(0, 4)}</small>` : ''}</time></td><td>${duration(s.minutes)}</td><td><span class="confidence-pill ${s.confidence < 3 ? 'low' : s.confidence < 4 ? 'mid' : ''}" aria-label="Confidence ${s.confidence} out of 5"><span class="rating-dots" aria-hidden="true">${[1,2,3,4,5].map(n => `<i class="${n <= s.confidence ? 'filled' : ''}"></i>`).join('')}</span>${s.confidence}<span class="confidence-word"> / 5</span></span></td><td><span class="row-actions"><button class="icon-button" data-edit="${escape(s.id)}" aria-label="Edit ${escape(s.subject)} session on ${s.date}">${icon('edit')}</button><button class="icon-button delete-button" data-delete="${escape(s.id)}" aria-label="Delete ${escape(s.subject)} session on ${s.date}">${icon('trash')}</button></span></td></tr>`).join('')}</tbody></table></div>`;
}

function renderHistory() {
  const filters = { subject: $('#filter-subject').value, from: $('#filter-from').value, to: $('#filter-to').value, query: $('#search').value };
  const rangeError = filters.from && filters.to && filters.from > filters.to;
  $('#filter-error').textContent = rangeError ? 'The start date must be on or before the end date.' : '';
  $('#filter-from').setAttribute('aria-invalid', String(Boolean(rangeError)));
  $('#filter-to').setAttribute('aria-invalid', String(Boolean(rangeError)));
  const entries = rangeError ? [] : filterSessions(state.sessions, filters);
  const activeFilters = Object.values(filters).some(Boolean);
  $('#history-summary').textContent = `${entries.length} of ${state.sessions.length} sessions · ${duration(entries.reduce((n, s) => n + s.minutes, 0))} ${activeFilters ? 'in this view' : 'across all time'}`;
  $('#history-sessions').innerHTML = sessionTable(entries, activeFilters);
  $('#export-csv').disabled = !entries.length;
}

function renderSubjects(data) {
  $('#subject-count').textContent = `${state.subjects.length} tracked`;
  $('#subject-cards').innerHTML = state.subjects.map((subject, i) => {
    const sessions = state.sessions.filter(s => s.subject === subject);
    const latest = sortedSessions(sessions)[0];
    const total = data.bySubject.find(s => s.subject === subject)?.minutes || 0;
    return `<article class="subject-card"><div class="subject-card-header"><h3><i class="subject-bullet" style="background:${COLORS[i % COLORS.length]}" aria-hidden="true"></i>${escape(subject)}</h3><button class="icon-button" data-revise="${escape(subject)}" aria-label="Log a ${escape(subject)} session">${icon('plus')}</button></div><strong>${duration(total)}</strong><p>studied in the last 7 days<br>${latest ? `Last studied ${escape(dateText(latest.date, { month: 'short', day: 'numeric', year: 'numeric' }))}` : 'No sessions logged yet'}</p><div class="subject-card-bottom"><span>${sessions.length} session${sessions.length === 1 ? '' : 's'} saved</span><button class="text-button" data-untrack="${escape(subject)}">Untrack</button></div></article>`;
  }).join('');
}

function openDialog(selector) {
  opener = document.activeElement;
  $(selector).showModal();
}

function openSession(id = null, subject = '') {
  editingId = id;
  const existing = id ? state.sessions.find(s => s.id === id) : null;
  $('#session-form').reset();
  document.querySelectorAll('#session-form .field-error').forEach(el => el.textContent = '');
  document.querySelectorAll('#session-form [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  const subjects = [...new Set([...state.subjects, ...(existing ? [existing.subject] : [])])];
  $('#session-subject').innerHTML = options(subjects, 'Select a subject');
  $('#session-date').max = localDate();
  $('#session-date').value = existing?.date || localDate();
  $('#session-subject').value = existing?.subject || subject;
  $('#session-topic').value = existing?.topic || '';
  $('#session-minutes').value = existing?.minutes || '';
  if (existing) $(`#session-form input[name="confidence"][value="${existing.confidence}"]`).checked = true;
  $('#session-dialog-title').textContent = existing ? 'Edit your study session' : 'Log a study session';
  $('#save-session').innerHTML = `${existing ? 'Save changes' : 'Save session'} ${icon('arrow')}`;
  openDialog('#session-dialog');
}

function openGoal() {
  $('#goal-hours').value = state.goalHours;
  $('#goal-error').textContent = '';
  $('#goal-hours').removeAttribute('aria-invalid');
  openDialog('#goal-dialog');
}

function confirmAction(title, message, label, action, danger = false) {
  $('#confirm-title').textContent = title;
  $('#confirm-message').textContent = message;
  $('#confirm-action').textContent = label;
  $('#confirm-action').classList.toggle('danger-action', danger);
  $('#confirm-error').textContent = '';
  pendingAction = action;
  openDialog('#confirm-dialog');
}

$('#session-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.target);
  const entry = { date: form.get('date'), subject: form.get('subject').trim(), minutes: Number(form.get('minutes')), confidence: Number(form.get('confidence')), topic: form.get('topic').trim() };
  const errors = validateSession(entry, localDate(), state.sessions, editingId);
  for (const field of ['date', 'subject', 'minutes', 'confidence', 'topic']) {
    $(`#error-${field}`).textContent = errors[field] || '';
    if (field !== 'confidence') $(`#session-${field}`).setAttribute('aria-invalid', String(Boolean(errors[field])));
  }
  if (Object.keys(errors).length) {
    const field = Object.keys(errors)[0];
    (field === 'confidence' ? $('#session-form input[name="confidence"]') : $(`#session-${field}`)).focus();
    return;
  }
  const existing = state.sessions.find(s => s.id === editingId);
  const session = { ...entry, id: existing?.id || crypto.randomUUID(), createdAt: existing?.createdAt || new Date().toISOString() };
  const next = { ...state, sessions: existing ? state.sessions.map(s => s.id === editingId ? session : s) : [...state.sessions, session] };
  if (commit(next)) { $('#session-dialog').close(); toast(existing ? 'Session updated. Your progress is up to date.' : 'Session saved. A little more progress made.'); }
  else $('#session-save-error').textContent = 'This session was not saved. Check the storage message and try again.';
});

$('#goal-form').addEventListener('submit', event => {
  event.preventDefault();
  const hours = Number($('#goal-hours').value);
  if (!validGoal(hours)) { $('#goal-error').textContent = 'Choose 0.25 to 168 hours, in steps of 0.25.'; $('#goal-hours').setAttribute('aria-invalid', 'true'); $('#goal-hours').focus(); return; }
  if (commit({ ...state, goalHours: hours })) { $('#goal-dialog').close(); toast('Weekly intention updated. Make it your own.'); }
  else $('#goal-error').textContent = 'Your goal was not saved. Check the storage message and try again.';
});

$('#confirm-form').addEventListener('submit', event => {
  event.preventDefault();
  if (pendingAction?.() !== false) { $('#confirm-dialog').close(); pendingAction = null; }
  else $('#confirm-error').textContent = 'The change could not be saved. Check the storage message and try again.';
});

$('#subject-form').addEventListener('submit', event => {
  event.preventDefault();
  const subject = $('#new-subject').value.trim();
  let error = '';
  if (!subject || subject.length > 40) error = 'Enter a subject from 1 to 40 characters.';
  else if (state.subjects.some(s => s.toLowerCase() === subject.toLowerCase())) error = 'You’re already tracking this subject.';
  else if (state.subjects.length >= 30) error = 'You can track up to 30 subjects.';
  $('#subject-error').textContent = error;
  if (error) { $('#new-subject').focus(); return; }
  const historical = state.sessions.find(s => s.subject.toLowerCase() === subject.toLowerCase())?.subject;
  if (commit({ ...state, subjects: [...state.subjects, historical || subject] })) { $('#new-subject').value = ''; toast(`${historical || subject} is now on your radar.`); }
  else $('#subject-error').textContent = 'This subject was not saved. Check the storage message and try again.';
});

$('#demo-button').addEventListener('click', () => {
  if (state.demo) confirmAction('Clear the sample workspace?', 'This removes all sessions currently in this sample workspace, including any you added, and restores the default subjects and 10-hour goal. Export any sessions you want to keep from Session history first.', 'Clear sample workspace', () => {
    if (!commit(initialState())) return false;
    toast('A fresh page. Ready for your own progress.');
  }, true);
  else if (state.sessions.length) toast('Sample data can only be loaded into an empty journal.');
  else confirmAction('Explore a sample workspace?', 'Load fictional sessions, the default subjects, and a 10-hour goal to see how Studywise works. This replaces your empty workspace settings. You can clear the sample workspace at any time.', 'Load sample data', () => {
    if (!commit(sampleState())) return false;
    toast('Fictional sample data loaded. Take a look around.');
  });
});

document.addEventListener('click', event => {
  const target = event.target.closest('button, a');
  if (!target) return;
  if (target.classList.contains('close-dialog')) { target.closest('dialog').close(); return; }
  if (target.id === 'add-session' || target.dataset.action === 'add') openSession();
  if (target.id === 'edit-goal' || target.dataset.action === 'goal') openGoal();
  if (target.dataset.edit) openSession(target.dataset.edit);
  if (target.dataset.revise) openSession(null, target.dataset.revise);
  if (target.dataset.delete) {
    const session = state.sessions.find(s => s.id === target.dataset.delete);
    if (!session) return;
    confirmAction('Delete this session?', `${session.subject} · ${duration(session.minutes)} · ${dateText(session.date, { month: 'long', day: 'numeric', year: 'numeric' })}. Your dashboard and reminders will update immediately.`, 'Delete session', () => {
      if (!commit({ ...state, sessions: state.sessions.filter(s => s.id !== session.id) })) return false;
      toast('Session deleted. Your dashboard is up to date.');
    }, true);
  }
  if (target.dataset.untrack) {
    const subject = target.dataset.untrack;
    if (state.subjects.length === 1) { toast('Keep at least one tracked subject.'); return; }
    confirmAction(`Untrack ${subject}?`, 'Its saved sessions will stay in your history and dashboard. You’ll stop getting revision reminders for this subject. Add it again at any time to resume tracking.', 'Untrack subject', () => {
      if (!commit({ ...state, subjects: state.subjects.filter(s => s !== subject) })) return false;
      toast(`${subject} untracked. Saved sessions are still here.`);
    });
  }
  if (target.dataset.action === 'clear-filters') clearFilters();
});

function clearFilters() { $('#filters').reset(); renderHistory(); }
$('#filters').addEventListener('input', renderHistory);
$('#filters').addEventListener('change', renderHistory);
$('#filters').addEventListener('submit', e => e.preventDefault());
$('#filters').addEventListener('reset', () => setTimeout(renderHistory, 0));

function csvCell(value) {
  const string = String(value);
  // Treat text as text in spreadsheet apps, even if a subject/topic starts with a formula.
  const safe = /^[\s]*[=+\-@\t\r\n]/.test(string) ? `'${string}` : string;
  return `"${safe.replaceAll('"', '""')}"`;
}
$('#export-csv').addEventListener('click', () => {
  const entries = filterSessions(state.sessions, { subject: $('#filter-subject').value, from: $('#filter-from').value, to: $('#filter-to').value, query: $('#search').value });
  const rows = [['Date', 'Subject', 'Topic', 'Minutes studied', 'Confidence (1-5)'], ...entries.map(s => [s.date, s.subject, s.topic, s.minutes, s.confidence])];
  const url = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = `studywise-sessions-${localDate()}.csv`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Sessions exported. A little backup for your progress.');
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
    else $('#add-session').focus();
    if (dialog.id === 'confirm-dialog') pendingAction = null;
  });
});

window.addEventListener('hashchange', () => { navigate(); $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0); });
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state = raw ? normalizeState(JSON.parse(raw)) : initialState();
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    render(); toast('Updated with changes from another tab.');
  } catch { toast('Another tab changed saved data, but it could not be read. Reload to review the storage message.'); }
});
function checkDate() { if (localDate() !== renderedDate) render(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDate(); });
window.addEventListener('focus', checkDate);
setInterval(checkDate, 30000);
render();
