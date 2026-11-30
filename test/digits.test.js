import assert from 'assert';
import digits from '../entry/src/main/js/MainAbility/common/digits.js';

// Hand-written: which of the segments a-g are lit (a top, b/c right, d bottom, e/f left, g middle)
var LIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];

function lit(out, i) {
  return 'abcdefg'.split('').filter(function (s) { return out['d' + i + s] === digits.ON; }).join('');
}
function check(text) {
  var plain = text.replace(':', '');
  var out = digits.segments(+plain.slice(0, 2) * 60 + +plain.slice(2));
  for (var i = 0; i < 4; i++) assert.equal(lit(out, i), LIT[+plain[i]], text + ' digit ' + i);
  assert.equal(Object.keys(out).length, 28);
}
['01:23', '46:57', '37:08', '89:00', '00:00', '90:00', '24:59'].forEach(check);

console.log('digits: all tests passed');
