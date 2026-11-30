// Drawn 7-segment digits: the Previewer renders no text above 38px.
// segments(seconds) -> { d0a: lit?, ... d3g: lit? } for the digits of mm:ss.
// No string methods here: the watch engine threw "TypeError: Expected a function" with them.
var ON = true;
var OFF = false;
// segments a,b,c,d,e,f,g lit for 0-9
var LIT = [
  [1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 0, 0, 0, 0], [1, 1, 0, 1, 1, 0, 1], [1, 1, 1, 1, 0, 0, 1], [0, 1, 1, 0, 0, 1, 1],
  [1, 0, 1, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1, 1], [1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1]
];
var NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

function segments(seconds) {
  var m = Math.floor(seconds / 60), s = seconds % 60;
  var n = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10];
  var out = {};
  for (var i = 0; i < 4; i++) {
    for (var j = 0; j < 7; j++) out['d' + i + NAMES[j]] = LIT[n[i]][j] === 1 ? ON : OFF;
  }
  return out;
}

var api = { ON: ON, OFF: OFF, segments: segments };
export default api;
