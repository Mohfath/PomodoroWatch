// Draws a white "skip next" icon (triangle + bar) as a transparent 28x28 PNG.
const fs = require('fs'), zlib = require('zlib');
const N = 28, S = 4;
const inside = (x, y) =>
  (x >= 3 && x <= 19 && Math.abs(y - 14) <= 11 * (19 - x) / 16) || (x >= 20 && x <= 25 && y >= 3 && y <= 25);
const raw = [];
for (let y = 0; y < N; y++) {
  raw.push(0);
  for (let x = 0; x < N; x++) {
    let hit = 0;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) if (inside(x + (i + .5) / S, y + (j + .5) / S)) hit++;
    raw.push(255, 255, 255, Math.round(255 * hit / (S * S)));
  }
}
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => {
  const body = Buffer.concat([Buffer.from(t), d]), len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(d.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
const head = Buffer.alloc(13);
head.writeUInt32BE(N, 0); head.writeUInt32BE(N, 4); head[8] = 8; head[9] = 6;
fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.from(raw))), chunk('IEND', Buffer.alloc(0))]));
