// Draws the app logo, a tomato with timer hands. Usage: node tools/logo.cjs
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const root = path.join(__dirname, '..');
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => {
  const body = Buffer.concat([Buffer.from(t), d]), len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(d.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};

// All shapes use coordinates from 0 to 1.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ellipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const line = (x, y, ax, ay, bx, by, w) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= w / 2;
};
const polygon = (x, y, pts) => pts.reduce((inside, [ax, ay], i) => {
  const [bx, by] = pts[(i + 1) % pts.length];
  return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !inside : inside;
}, false);
const leaves = [[.50, .13], [.56, .23], [.75, .18], [.65, .29], [.75, .40], [.57, .34],
  [.50, .43], [.43, .34], [.25, .40], [.35, .29], [.25, .18], [.44, .23]];

// Colour of one point, or null where the icon is transparent. Later shapes are on top.
function colour(x, y) {
  let c = null;
  if (ellipse(x, y, .40, .58, .32, .35) || ellipse(x, y, .60, .58, .32, .35)) {
    c = mix([255, 112, 74], [200, 30, 36], Math.min(1, Math.hypot(x - .32, y - .38) / .62));
    const hx = (x - .25) * .766 - (y - .47) * .643, hy = (x - .25) * .643 + (y - .47) * .766;
    if (ellipse(hx, hy, 0, 0, .09, .045)) c = mix(c, [255, 255, 255], .4);
  }
  if (line(x, y, .50, .27, .57, .07, .075)) c = [34, 150, 80];
  if (polygon(x, y, leaves)) c = mix([86, 224, 132], [34, 150, 80], Math.min(1, Math.hypot(x - .5, y - .28) / .26));
  if (line(x, y, .50, .65, .50, .49, .07) || line(x, y, .50, .65, .65, .70, .07)) c = [255, 255, 255];
  return c;
}

function png(file, N) {
  const S = 4, raw = [];
  for (let y = 0; y < N; y++) {
    raw.push(0);
    for (let x = 0; x < N; x++) {
      const sum = [0, 0, 0];
      let hit = 0;
      for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
        const c = colour((x + (i + .5) / S) / N, (y + (j + .5) / S) / N);
        if (c) { hit++; c.forEach((v, k) => { sum[k] += v; }); }
      }
      raw.push(...sum.map(v => hit ? Math.round(v / hit) : 0), Math.round(255 * hit / (S * S)));
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(N, 0); head.writeUInt32BE(N, 4); head[8] = 8; head[9] = 6;
  fs.writeFileSync(path.join(root, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.from(raw))), chunk('IEND', Buffer.alloc(0))]));
}

png('entry/src/main/resources/base/media/icon.png', 114);
png('entry/src/main/resources/base/media/icon_small.png', 80);
png('docs/logo.png', 320);
