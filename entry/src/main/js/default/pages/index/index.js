import timer from '../../common/timer.js';
import digits from '../../common/digits.js';
import storage from '@system.storage';
import vibrator from '@system.vibrator';
import brightness from '@system.brightness';

var SPEED = 1; // 1 = real time. A larger number speeds timers up for testing only.
var KEY = SPEED === 1 ? 'pomodoro_v2' : 'pomodoro_test2'; // keep test data apart from real data
function now() { return Date.now() * SPEED; }

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function mmss(ms) { var s = Math.ceil(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
function hm(ms) { var m = Math.round(ms / 60000); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; }
function today() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function buzz() { try { vibrator.vibrate({ mode: 'long' }); } catch (e) {} } // unverified on GT3
// Only stops the inactivity timeout: covering the screen still turns it off.
function keepScreen(on) { try { brightness.setKeepScreenOn({ keepScreenOn: on }); } catch (e) {} }

export default {
    data: {
        screen: 'ready', // ready | config | focus | rest | paused | focusDone | restDone | summary
        clock: '', timeText: '', phaseText: '', ringPercent: 100,
        cycleText: '1/4', cycleOf: '1 of 4', intervals: 4, cfgFocus: 25, cfgRest: 5,
        sumFocus: '', sumDone: 0, sumUnf: 0, sumRest: '',
        // drawn digit segments (see common/digits.js)
        d0a: false, d0b: false, d0c: false, d0d: false, d0e: false, d0f: false, d0g: false,
        d1a: false, d1b: false, d1c: false, d1d: false, d1e: false, d1f: false, d1g: false,
        d2a: false, d2b: false, d2c: false, d2d: false, d2e: false, d2f: false, d2g: false,
        d3a: false, d3b: false, d3c: false, d3d: false, d3e: false, d3f: false, d3g: false
    },

    onInit() {
        this.s = timer.create();
        this.day = today();
        var self = this;
        try {
            storage.get({
                key: KEY, default: '',
                success: function (raw) {
                    var saved = timer.unpack(raw);
                    if (saved) {
                        self.s = saved.s;
                        // new day: keep config, drop yesterday's counters and unfinished phase
                        if (saved.day !== self.day) timer.endDay(self.s, now());
                    }
                    self.refresh();
                },
                fail: function () { self.refresh(); }
            });
        } catch (e) { this.refresh(); }
        this.refresh();
        this.ticker = setInterval(function () { self.onTick(); }, 1000);
    },

    onShow() { this.awake = null; this.keepAwake(); },
    onDestroy() { clearInterval(this.ticker); keepScreen(false); },

    // the screen stays on while a timer runs
    keepAwake() {
        var on = this.s.phase === 'focus' || this.s.phase === 'rest';
        if (on !== this.awake) { this.awake = on; keepScreen(on); }
    },

    onTick() {
        var before = this.s.phase;
        timer.tick(this.s, now());
        if (this.s.phase !== before) { buzz(); this.save(); }
        this.refresh();
    },

    refresh() {
        var s = this.s, t = now(), d = new Date();
        this.clock = pad(d.getHours()) + ':' + pad(d.getMinutes());
        var n = s.cfg.intervals, over = s.cycle > n; // past the last interval the total is dropped
        this.intervals = n;
        this.cycleText = over ? '' + s.cycle : s.cycle + '/' + n;
        this.cycleOf = over ? '' + s.cycle : s.cycle + ' of ' + n;
        if (this.screen !== 'config' && this.screen !== 'summary') this.screen = s.phase;
        var p = s.phase === 'paused' ? s.resume : s.phase;
        this.phaseText = p === 'rest' ? 'REST' : 'FOCUS ' + this.cycleText;
        this.timeText = mmss(timer.remaining(s, t));
        var seg = digits.segments(Math.ceil(timer.remaining(s, t) / 1000));
        for (var k in seg) { if (this[k] !== seg[k]) this[k] = seg[k]; }
        this.ringPercent = s.total ? Math.round(timer.remaining(s, t) * 100 / s.total) : 0; // time left
        if (this.screen !== 'config') { this.cfgFocus = s.cfg.focus; this.cfgRest = s.cfg.rest; }
        this.keepAwake();
    },

    save() {
        try {
            storage.set({
                key: KEY, value: timer.pack(this.s, this.day),
                fail: function (data, code) { console.error('save failed ' + code); }
            });
        } catch (e) {}
    },
    act(fn) { fn(this.s, now()); this.save(); this.refresh(); },

    doStart() { this.act(timer.start); },
    doPause() { this.act(timer.pause); },
    doResume() { this.act(timer.resume); },
    doStop() { this.act(timer.stop); },
    doSkip() { this.act(timer.skip); },
    doStartRest() { this.act(timer.startRest); },
    doStartWork() { this.act(timer.startWork); },
    doExtend() { this.act(timer.extend); },

    doEndDay() {
        var r = timer.endDay(this.s, now());
        this.sumFocus = hm(r.focusMs); this.sumDone = r.completed; this.sumUnf = r.unfinished; this.sumRest = hm(r.restMs);
        this.screen = 'summary'; this.save();
    },
    closeSummary() { this.screen = 'ready'; this.refresh(); },

    openConfig() { this.screen = 'config'; },
    focusUp() { if (this.cfgFocus < 90) this.cfgFocus += 5; },
    focusDown() { if (this.cfgFocus > 5) this.cfgFocus -= 5; },
    restUp() { if (this.cfgRest < 30) this.cfgRest += 1; },
    restDown() { if (this.cfgRest > 1) this.cfgRest -= 1; },
    saveConfig() { this.s.cfg.focus = this.cfgFocus; this.s.cfg.rest = this.cfgRest; this.screen = 'ready'; this.save(); this.refresh(); }
};
