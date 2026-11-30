import assert from 'assert';
import t from '../entry/src/main/js/MainAbility/common/timer.js';
var M = 60000;

// full cycle: focus -> rest -> focus, completed counted, time summed
var s = t.create(); var now = 0;
t.start(s, now); assert.equal(s.phase, 'focus');
now += 25 * M; t.tick(s, now); assert.equal(s.phase, 'focusDone');
assert.equal(s.stats.completed, 1); assert.equal(s.stats.focusMs, 25 * M);
t.startRest(s, now); now += 5 * M; t.tick(s, now); assert.equal(s.phase, 'restDone');
assert.equal(s.stats.restMs, 5 * M);
t.startWork(s, now); assert.equal(s.cycle, 2);

// tick before the end changes nothing; pause freezes the clock
now += 10 * M; t.tick(s, now); assert.equal(s.phase, 'focus');
t.pause(s, now); now += 60 * M; t.tick(s, now);
assert.equal(s.phase, 'paused'); assert.equal(t.remaining(s, now), 15 * M);
t.resume(s, now); now += 15 * M; t.tick(s, now); assert.equal(s.phase, 'focusDone');
assert.equal(s.stats.completed, 2);

// +5 min extension adds focus time but not a second "completed"
t.extend(s, now); now += 5 * M; t.tick(s, now);
assert.equal(s.stats.completed, 2); assert.equal(s.stats.focusMs, 55 * M);

// stopping a focus early = unfinished, no focus time
var s2 = t.create(); t.start(s2, 0); t.stop(s2, 10 * M);
assert.equal(s2.stats.unfinished, 1); assert.equal(s2.stats.focusMs, 0); assert.equal(s2.phase, 'ready');

// skip focus -> rest running, unfinished counted; stopped rest counts the minutes run
t.start(s2, 0); t.skip(s2, 3 * M); assert.equal(s2.phase, 'rest'); assert.equal(s2.stats.unfinished, 2);
t.stop(s2, 3 * M + 2 * M); assert.equal(s2.stats.restMs, 2 * M);

// endDay closes a running phase, returns the summary and resets
var s3 = t.create(); t.start(s3, 0); t.tick(s3, 25 * M); t.startRest(s3, 25 * M);
var sum = t.endDay(s3, 27 * M);
assert.deepEqual(sum, { focusMs: 25 * M, completed: 1, unfinished: 0, restMs: 2 * M });
assert.equal(s3.stats.completed, 0);

// cycle keeps counting past the last interval (rest finished, skipped or stopped); endDay resets it
var s4 = t.create({ intervals: 2 }); s4.cycle = 2; s4.phase = 'restDone';
t.startWork(s4, 0); assert.equal(s4.cycle, 3);
t.skip(s4, 0); t.skip(s4, 0); assert.equal(s4.cycle, 4); assert.equal(s4.phase, 'focus');
t.skip(s4, 0); t.stop(s4, 0); assert.equal(s4.cycle, 5);
t.endDay(s4, 0); assert.equal(s4.cycle, 1);
console.log('all timer tests passed');
