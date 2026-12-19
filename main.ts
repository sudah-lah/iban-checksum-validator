import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Value table: digits 0-9, letters (either case) 10-35, space -2, LF -3, else -1.
const T = new Int8Array(256).fill(-1);
for (let i = 0; i < 10; i++) T[48 + i] = i;
for (let i = 0; i < 26; i++) { T[65 + i] = 10 + i; T[97 + i] = 10 + i; }
T[32] = -2;
T[10] = -3;
// Decimal width multiplier per value: digits shift by 10, letters by 100.
const MUL = new Uint8Array(36).fill(100);
for (let i = 0; i < 10; i++) MUL[i] = 10;

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;
let out = Buffer.allocUnsafe(n + 16);
let o = 0;

let pos = 0;   // non-space chars seen on this line
let rem = 0;   // mod-97 of the body (chars from position 4 on)
let head = 0;  // expanded first four chars as a number
let c0 = 88, c1 = 88; // 'X','X'
let bad = 0;
let cc = 0; // first two chars are both ASCII letters

let i = 0;
while (i < n) {
  const v = T[buf[i++]];
  if (v >= 0) {
    if (pos >= 4) {
      // Defer the mod-97 reduction until rem nears 2^31, so most body
      // characters cost one table load, one multiply and one add.
      rem = rem * MUL[v] + v;
      if (rem > 20000000) rem %= 97;
    } else if (pos < 2) {
      if (v < 10) bad = 1;
      else if (pos === 0) { c0 = v + 55; head = v; }
      else { c1 = v + 55; head = head * 100 + v; cc = bad ? 0 : 1; }
    } else {
      if (v >= 10) bad = 1;
      else head = head * 10 + v;
    }
    pos++;
  } else if (v === -3) {
    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2 + 16);
      out.copy(bigger, 0, 0, o);
      out = bigger;
    }
    const ok = !bad && pos >= 15 && pos <= 34 && ((rem % 97) * 27 + head) % 97 === 1;
    out[o] = cc ? c0 : 88;
    out[o + 1] = cc ? c1 : 88;
    out[o + 2] = 32;
    if (ok) {
      out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76; out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
      o += 9;
    } else {
      out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65; out[o + 7] = 76;
      out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
      o += 11;
    }
    pos = 0; rem = 0; head = 0; c0 = 88; c1 = 88; bad = 0; cc = 0;
  } else if (v === -1) {
    bad = 1;
    pos++;
  }
  // v === -2: space, skip
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
