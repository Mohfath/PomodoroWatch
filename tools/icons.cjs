// Draws the main-screen icons as small transparent PNGs. Usage: node icons.cjs <outDir>
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => {
  const body = Buffer.concat([Buffer.from(t), d]), len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(d.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
function png(name, N, rgb, inside) {
  const S = 4, raw = [];
  for (let y = 0; y < N; y++) {
    raw.push(0);
    for (let x = 0; x < N; x++) {
      let hit = 0;
      for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) if (inside(x + (i + .5) / S, y + (j + .5) / S)) hit++;
      raw.push(...rgb, Math.round(255 * hit / (S * S)));
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(N, 0); head.writeUInt32BE(N, 4); head[8] = 8; head[9] = 6;
  fs.writeFileSync(path.join(process.argv[2], name), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.from(raw))), chunk('IEND', Buffer.alloc(0))]));
}
const seg = (x, y, ax, ay, bx, by) => { // distance to a line segment
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
const lines = (w, list) => (x, y) => list.some(l => seg(x, y, ...l) <= w / 2);

png('play.png', 36, [0x53, 0x22, 0x00], lines(4, [[10, 6, 29, 18], [29, 18, 10, 30], [10, 30, 10, 6]]));
png('sliders.png', 28, [0xE4, 0xE1, 0xE6], lines(3, [
  [3, 7, 13, 7], [19, 7, 25, 7], [17, 3, 17, 11],
  [3, 14, 7, 14], [13, 14, 25, 14], [11, 10, 11, 18],
  [3, 21, 15, 21], [21, 21, 25, 21], [19, 17, 19, 25]]));
// crescent outline: edge of (big circle minus offset circle)
const moon = (x, y) => Math.hypot(x - 13, y - 15) <= 11 && Math.hypot(x - 20, y - 9) > 9;
png('moon.png', 28, [0x9C, 0xA3, 0xAF], (x, y) => moon(x, y) &&
  [0, 1, 2, 3, 4, 5, 6, 7].some(k => !moon(x + 2.6 * Math.cos(k * Math.PI / 4), y + 2.6 * Math.sin(k * Math.PI / 4))));
png('minus.png', 32, [0xE4, 0xE1, 0xE6], lines(5, [[5, 16, 27, 16]]));
png('plus.png', 32, [0xE4, 0xE1, 0xE6], lines(5, [[5, 16, 27, 16], [16, 5, 16, 27]]));
png('check.png', 28, [0x53, 0x22, 0x00], lines(3.5, [[4, 15, 11, 22], [11, 22, 24, 7]]));
const path2 = pts => pts.slice(1).map((p, i) => [...pts[i], ...p]);
png('flame.png', 28, [0xFF, 0xB6, 0x8D], lines(2.6, [
  ...path2([[13, 2], [14, 8], [19, 11], [22, 16], [21, 22], [17, 25], [11, 25], [7, 22], [6, 16], [8, 11], [10, 13], [12, 9], [13, 2]]),
  ...path2([[14, 16], [17, 20], [16, 23], [12, 23], [11, 20], [14, 16]])]));
// Start button: the disc itself
png('disc.png', 200, [0xFF, 0x8A, 0x3D], (x, y) => Math.hypot(x - 100, y - 100) <= 100);
// Focus done screen: dark moon on the green button, orange plus on +5 min
png('moon_dark.png', 28, [0x00, 0x21, 0x0C], (x, y) => moon(x, y) &&
  [0, 1, 2, 3, 4, 5, 6, 7].some(k => !moon(x + 2.6 * Math.cos(k * Math.PI / 4), y + 2.6 * Math.sin(k * Math.PI / 4))));
png('plus_orange.png', 28, [0xFF, 0xB6, 0x8D], lines(3.5, [[5, 14, 23, 14], [14, 5, 14, 23]]));
// Rest screen: wind (three streaks, curled at the ends)
png('wind.png', 28, [0x4A, 0xDE, 0x80], lines(2.6, [
  ...path2([[3, 11], [16, 11], [19, 9], [19, 6], [16, 4], [13, 6]]),
  ...path2([[3, 15], [22, 15], [25, 13], [25, 10], [22, 8]]),
  ...path2([[3, 19], [16, 19], [19, 21], [19, 23], [16, 25], [13, 23]])]));
