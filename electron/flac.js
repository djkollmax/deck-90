'use strict';
// ═══════════════════════════════════════════════════════════
//  FLAC (7.10.44), written here (no library), as Deck 90 for Android's Flac.kt: the CD's sound as it is (16-bit
//  stereo at 44.1 kHz) in frames of 4096 samples, each channel with the fixed predictor that leaves the least behind
//  (or constant, for silence) and the stereo pair that costs least (left and right, or mid and side); the remainder
//  in Rice codes. Lossless: what's decoded is the disc's every sample, and STREAMINFO carries their MD5 so any player
//  or `flac -t` can prove it. The tags (Vorbis comments) and the cover (a PICTURE block) go in front.
//  Frames are written as the sound comes (to a file of the program's), the header last, when the MD5 is known.
// ═══════════════════════════════════════════════════════════
const crypto = require('crypto');

const BLOCK = 4096, RATE = 44100;

class BitWriter {
  constructor(size = 1 << 16) { this.buf = Buffer.alloc(size); this.pos = 0; this.acc = 0; this.n = 0; }
  grow(more) { if (this.pos + more <= this.buf.length) return; const b = Buffer.alloc(Math.max(this.buf.length * 2, this.pos + more + 1024)); this.buf.copy(b, 0, 0, this.pos); this.buf = b; }
  // up to 24 bits at a time (the accumulator stays under 32)
  put(v, count) {
    while (count > 0) {
      const take = Math.min(count, 16);
      const part = Math.floor(v / 2 ** (count - take)) & ((1 << take) - 1);
      this.acc = ((this.acc << take) | part) >>> 0; this.n += take; count -= take;
      if (this.n >= 8) { this.grow(4); while (this.n >= 8) { this.buf[this.pos++] = (this.acc >>> (this.n - 8)) & 0xFF; this.n -= 8; } this.acc &= (1 << this.n) - 1; }
    }
  }
  signed(v, count) { this.put(v < 0 ? v + 2 ** count : v, count); }
  unary(q) { while (q >= 16) { this.put(0, 16); q -= 16; } this.put(1, q + 1); }
  align() { if (this.n > 0) this.put(0, 8 - this.n); }
  bytes() { return this.buf.subarray(0, this.pos); }
}

const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256);
for (let i = 0; i < 256; i++) {
  let c = i; for (let k = 0; k < 8; k++) c = (c & 0x80 ? (c << 1) ^ 0x07 : c << 1) & 0xFF; CRC8[i] = c;
  let d = i << 8; for (let k = 0; k < 8; k++) d = (d & 0x8000 ? (d << 1) ^ 0x8005 : d << 1) & 0xFFFF; CRC16[i] = d;
}
const crc8 = b => { let c = 0; for (const x of b) c = CRC8[c ^ x]; return c; };
const crc16 = b => { let c = 0; for (const x of b) c = ((c << 8) ^ CRC16[(c >> 8) ^ x]) & 0xFFFF; return c; };

const zig = v => v >= 0 ? v * 2 : -v * 2 - 1;
function residual(x, n, o, out) {
  for (let i = o; i < n; i++) out[i - o] = o === 0 ? x[i] : o === 1 ? x[i] - x[i - 1] : o === 2 ? x[i] - 2 * x[i - 1] + x[i - 2]
    : o === 3 ? x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3] : x[i] - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4];
  return n - o;
}
// the partition order and each partition's Rice parameter that cost least (estimated from each partition's sum)
function rice(res, len, o, n) {
  let top = 0; while (top < 8 && (n >> (top + 1)) > o && n % (1 << (top + 1)) === 0) top++;
  let sums = new Float64Array(1 << top); const per0 = n >> top;
  for (let p = 0, i = 0; p < sums.length; p++) { const l = p === 0 ? per0 - o : per0; let t = 0; for (let k = 0; k < l; k++) t += zig(res[i++]); sums[p] = t; }
  let best = null;
  for (let po = top; po >= 0; po--) {
    const per = n >> po, ks = new Uint8Array(1 << po); let bits = 0;
    for (let p = 0; p < ks.length; p++) {
      const l = p === 0 ? per - o : per, sum = sums[p];
      let bk = 0, b = 0;
      if (l > 0) { let k0 = 0; const mean = sum / l; while (k0 < 30 && 2 ** (k0 + 1) <= mean) k0++; b = Infinity
        for (let k = Math.max(0, k0 - 1); k <= Math.min(30, k0 + 1); k++) { const t = l * (k + 1) + Math.floor(sum / 2 ** k); if (t < b) { b = t; bk = k; } } }
      ks[p] = bk; bits += b + 5;
    }
    if (!best || bits < best.bits) best = { po, ks, bits };
    if (po > 0) { const s2 = new Float64Array(sums.length / 2); for (let i = 0; i < s2.length; i++) s2[i] = sums[i * 2] + sums[i * 2 + 1]; sums = s2; }
  }
  return best;
}
// one channel's subframe: constant, a fixed predictor of order 0 to 4, or verbatim; its cost in bits
function subframe(x, n, bps) {
  let same = true; for (let i = 1; i < n; i++) if (x[i] !== x[0]) { same = false; break; }
  if (same) return { kind: 'c', cost: 8 + bps, x, bps };
  const maxO = Math.min(4, n - 1); let o = 0, least = Infinity;
  for (let k = 0; k <= maxO; k++) {
    let t = 0;
    for (let i = k; i < n; i++) t += Math.abs(k === 0 ? x[i] : k === 1 ? x[i] - x[i - 1] : k === 2 ? x[i] - 2 * x[i - 1] + x[i - 2]
      : k === 3 ? x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3] : x[i] - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4]);
    if (t < least) { least = t; o = k; }
  }
  const res = new Int32Array(n); residual(x, n, o, res);
  const r = rice(res, n - o, o, n);
  const cost = 8 + o * bps + 6 + r.bits, verbatim = 8 + n * bps;
  return cost < verbatim ? { kind: 'f', cost, x, bps, o, res, r, n } : { kind: 'v', cost: verbatim, x, bps, n };
}
function writeSub(w, s) {
  if (s.kind === 'c') { w.put(0, 8); w.signed(s.x[0], s.bps); return; }
  if (s.kind === 'v') { w.put(2, 8); for (let i = 0; i < s.n; i++) w.signed(s.x[i], s.bps); return; }
  w.put((0x08 | s.o) << 1, 8);
  for (let i = 0; i < s.o; i++) w.signed(s.x[i], s.bps);
  w.put(1, 2); w.put(s.r.po, 4);                                  // RICE2: 5-bit parameters
  const per = s.n >> s.r.po; let i = 0;
  for (let p = 0; p < s.r.ks.length; p++) {
    const len = p === 0 ? per - s.o : per, k = s.r.ks[p];
    w.put(k, 5);
    for (let j = 0; j < len; j++) { const u = zig(s.res[i++]); w.unary(Math.floor(u / 2 ** k)); if (k > 0) w.put(u % 2 ** k, k); }
  }
}

class FlacEncoder {
  constructor(write) {                                             // write(Buffer): where the frames go
    this.write = write; this.md5 = crypto.createHash('md5'); this.frameNo = 0; this.samples = 0;
    this.minFrame = Infinity; this.maxFrame = 0;
    this.pending = new Int16Array(BLOCK * 2); this.have = 0;
  }
  // the disc's bytes: 16-bit little-endian, left and right interleaved (as a raw read gives them)
  add(pcm) {
    this.md5.update(pcm);
    for (let i = 0; i + 1 < pcm.length; i += 2) {
      this.pending[this.have++] = pcm.readInt16LE(i);
      if (this.have === this.pending.length) { this.frame(BLOCK); this.have = 0; }
    }
  }
  finish() { if (this.have >= 2) this.frame(this.have >> 1); this.have = 0; this.digest = this.md5.digest(); }
  frame(n) {
    const l = new Int32Array(n), r = new Int32Array(n), m = new Int32Array(n), s = new Int32Array(n);
    for (let i = 0; i < n; i++) { l[i] = this.pending[i * 2]; r[i] = this.pending[i * 2 + 1]; m[i] = (l[i] + r[i]) >> 1; s[i] = l[i] - r[i]; }
    const cl = subframe(l, n, 16), cr = subframe(r, n, 16), cm = subframe(m, n, 16), cs = subframe(s, n, 17);
    const opts = [[1, cl, cr], [8, cl, cs], [9, cs, cr], [10, cm, cs]];
    const [mode, a, b] = opts.reduce((x, y) => y[1].cost + y[2].cost < x[1].cost + x[2].cost ? y : x);
    const w = new BitWriter();
    w.put(0xFFF8, 16);
    const sizeCode = n === BLOCK ? 12 : 7;
    w.put(sizeCode, 4); w.put(9, 4); w.put(mode, 4); w.put(4, 3); w.put(0, 1);
    const v = this.frameNo;
    if (v < 0x80) w.put(v, 8);
    else { let bytes = 2; while (v >= 2 ** (5 * bytes + 1)) bytes++
      w.put(((0xFF00 >> bytes) & 0xFF) | Math.floor(v / 2 ** (6 * (bytes - 1))), 8);
      for (let i = bytes - 2; i >= 0; i--) w.put(0x80 | (Math.floor(v / 2 ** (6 * i)) & 0x3F), 8); }
    if (sizeCode === 7) w.put(n - 1, 16);
    w.put(crc8(w.bytes()), 8);
    writeSub(w, a); writeSub(w, b);
    w.align();
    const body = w.bytes(), c = crc16(body), out = Buffer.alloc(body.length + 2);
    body.copy(out); out[body.length] = c >> 8; out[body.length + 1] = c & 0xFF;
    this.write(out);
    this.minFrame = Math.min(this.minFrame, out.length); this.maxFrame = Math.max(this.maxFrame, out.length);
    this.frameNo++; this.samples += n;
  }
  // the stream's header: STREAMINFO, the tags, the cover, room to spare
  header(tags, cover, mime = 'image/jpeg', width = 0, height = 0) {
    const parts = [Buffer.from('fLaC')];
    const block = (type, body, last) => { const h = Buffer.alloc(4); h[0] = (last ? 0x80 : 0) | type; h.writeUIntBE(body.length, 1, 3); parts.push(h, body); };
    const w = new BitWriter(64);
    w.put(BLOCK, 16); w.put(BLOCK, 16); w.put(this.minFrame === Infinity ? 0 : this.minFrame, 24); w.put(this.maxFrame, 24);
    w.put(RATE, 20); w.put(1, 3); w.put(15, 5);
    w.put(Math.floor(this.samples / 2 ** 32), 4); w.put(this.samples % 2 ** 32 >>> 16, 16); w.put(this.samples & 0xFFFF, 16);
    block(0, Buffer.concat([w.bytes(), this.digest]), false);
    const le = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
    const vendor = Buffer.from('Deck 90'), kept = tags.filter(([, v]) => String(v || '').trim());
    block(4, Buffer.concat([le(vendor.length), vendor, le(kept.length), ...kept.flatMap(([k, v]) => { const b = Buffer.from(String(k).toUpperCase() + '=' + v); return [le(b.length), b]; })]), false);
    if (cover && cover.length) {
      const be = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; }, m = Buffer.from(mime);
      block(6, Buffer.concat([be(3), be(m.length), m, be(0), be(width), be(height), be(24), be(0), be(cover.length), cover]), false);
    }
    block(1, Buffer.alloc(4096), true);
    return Buffer.concat(parts);
  }
}

module.exports = { FlacEncoder, crc8, crc16, BLOCK, RATE };
