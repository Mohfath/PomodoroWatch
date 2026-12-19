// Pure Pomodoro state machine. Time is injected (ms) so it is testable and survives screen-off:
// remaining time is always derived from endAt, never from tick counts.
var MIN = 60000;

function create(cfg) {
  cfg = cfg || {};
  return {
    cfg: { focus: cfg.focus || 25, rest: cfg.rest || 5, intervals: cfg.intervals || 4 },
    phase: 'ready',
    cycle: 1,
    total: 0,
    endAt: 0,
    left: 0,
    resume: null,
    extra: false,
    stats: { completed: 0, unfinished: 0, focusMs: 0, restMs: 0 }
  };
}

function begin(s, phase, ms, now, extra) {
  s.phase = phase; s.total = ms; s.endAt = now + ms; s.extra = !!extra;
}
function remaining(s, now) {
  return s.phase === 'paused' ? s.left : Math.max(0, s.endAt - now);
}
function running(s) { return s.phase === 'focus' || s.phase === 'rest'; }

function close(s, now, done) {
  var ran = s.total - remaining(s, now);
  if (s.phase === 'focus') {
    if (done && !s.extra) { s.stats.completed++; s.stats.focusMs += s.total; }
    else if (s.extra) s.stats.focusMs += ran;
    else s.stats.unfinished++;
  } else {
    s.stats.restMs += ran;
  }
}

function start(s, now) {
  if (s.phase === 'ready') begin(s, 'focus', s.cfg.focus * MIN, now);
}
function tick(s, now) {
  if (!running(s) || now < s.endAt) return;
  var p = s.phase;
  close(s, now, true);
  s.phase = p === 'focus' ? 'focusDone' : 'restDone';
}
function startRest(s, now) { if (s.phase === 'focusDone') begin(s, 'rest', s.cfg.rest * MIN, now); }
function startWork(s, now) {
  if (s.phase !== 'restDone') return;
  s.cycle += 1;
  begin(s, 'focus', s.cfg.focus * MIN, now);
}
function extend(s, now) {
  if (s.phase === 'focusDone') begin(s, 'focus', 5 * MIN, now, true);
  else if (s.phase === 'restDone') begin(s, 'rest', 5 * MIN, now);
}
function pause(s, now) {
  if (!running(s)) return;
  s.left = remaining(s, now); s.resume = s.phase; s.phase = 'paused';
}
function unpause(s, now) {
  if (s.phase !== 'paused') return;
  s.phase = s.resume; s.endAt = now + s.left;
}
function stop(s, now) {
  if (s.phase === 'paused') { s.phase = s.resume; s.endAt = now + s.left; }
  if (!running(s)) return;
  var wasRest = s.phase === 'rest';
  close(s, now, false);
  if (wasRest) s.cycle += 1;
  s.phase = 'ready';
}
function skip(s, now) {
  if (s.phase === 'paused') { s.phase = s.resume; s.endAt = now + s.left; }
  if (!running(s)) return;
  var wasFocus = s.phase === 'focus';
  close(s, now, false);
  if (wasFocus) begin(s, 'rest', s.cfg.rest * MIN, now);
  else { s.cycle += 1; begin(s, 'focus', s.cfg.focus * MIN, now); }
}
function endDay(s, now) {
  stop(s, now);
  var out = { focusMs: s.stats.focusMs, completed: s.stats.completed, unfinished: s.stats.unfinished, restMs: s.stats.restMs };
  s.stats = { completed: 0, unfinished: 0, focusMs: 0, restMs: 0 };
  s.phase = 'ready'; s.cycle = 1;
  return out;
}

// Saved state must stay under 128 bytes.
var PHASES = ['ready', 'focus', 'rest', 'paused', 'focusDone', 'restDone'];
function index(phase) { for (var i = 0; i < PHASES.length; i++) if (PHASES[i] === phase) return i; return -1; }
function pack(s, day) {
  var c = s.cfg, n = s.stats;
  return JSON.stringify([day, c.focus, c.rest, c.intervals, index(s.phase), s.cycle, s.total, s.endAt, s.left,
    index(s.resume), s.extra ? 1 : 0, n.completed, n.unfinished, n.focusMs, n.restMs]);
}
function unpack(text) {
  var a;
  try { a = JSON.parse(text); } catch (e) { return null; }
  if (!a || a.length !== 15) return null;
  for (var i = 0; i < 15; i++) if (typeof a[i] !== 'number') return null;
  if (!PHASES[a[4]]) return null;
  return { day: a[0], s: {
    cfg: { focus: a[1], rest: a[2], intervals: a[3] },
    phase: PHASES[a[4]], cycle: a[5], total: a[6], endAt: a[7], left: a[8],
    resume: PHASES[a[9]] || null, extra: a[10] === 1,
    stats: { completed: a[11], unfinished: a[12], focusMs: a[13], restMs: a[14] }
  } };
}

var api = { pack: pack, unpack: unpack, create: create, start: start, tick: tick, startRest: startRest, startWork: startWork,
  extend: extend, pause: pause, resume: unpause, stop: stop, skip: skip, endDay: endDay, remaining: remaining };
export default api;
