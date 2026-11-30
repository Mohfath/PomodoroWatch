// Pure Pomodoro state machine. Time is injected (ms) so it is testable and survives screen-off:
// remaining time is always derived from endAt, never from tick counts.
var MIN = 60000;

function create(cfg) {
  cfg = cfg || {};
  return {
    cfg: { focus: cfg.focus || 25, rest: cfg.rest || 5, intervals: cfg.intervals || 4 },
    phase: 'ready', // ready | focus | rest | paused | focusDone | restDone
    cycle: 1,
    total: 0,       // ms of the running phase incl. extensions
    endAt: 0,
    left: 0,        // ms left while paused
    resume: null,   // phase to return to after pause
    extra: false,   // running an extension of an already-counted focus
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

// Close the running phase. done=true means it ran to 0:00.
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

function start(s, now) { // from ready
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
  s.cycle = s.cycle >= s.cfg.intervals ? 1 : s.cycle + 1;
  begin(s, 'focus', s.cfg.focus * MIN, now);
}
function extend(s, now) { // +5 min of the phase that just ended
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
  if (wasRest) s.cycle = s.cycle >= s.cfg.intervals ? 1 : s.cycle + 1;
  s.phase = 'ready';
}
function skip(s, now) {
  if (s.phase === 'paused') { s.phase = s.resume; s.endAt = now + s.left; }
  if (!running(s)) return;
  var wasFocus = s.phase === 'focus';
  close(s, now, false);
  if (wasFocus) begin(s, 'rest', s.cfg.rest * MIN, now);
  else { s.cycle = s.cycle >= s.cfg.intervals ? 1 : s.cycle + 1; begin(s, 'focus', s.cfg.focus * MIN, now); }
}
// End the day: close any running phase, return the summary, reset counters.
function endDay(s, now) {
  stop(s, now);
  var out = { focusMs: s.stats.focusMs, completed: s.stats.completed, unfinished: s.stats.unfinished, restMs: s.stats.restMs };
  s.stats = { completed: 0, unfinished: 0, focusMs: 0, restMs: 0 };
  s.phase = 'ready'; s.cycle = 1;
  return out;
}

var api = { create: create, start: start, tick: tick, startRest: startRest, startWork: startWork,
  extend: extend, pause: pause, resume: unpause, stop: stop, skip: skip, endDay: endDay, remaining: remaining };
export default api;
