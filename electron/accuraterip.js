'use strict';
// ═══════════════════════════════════════════════════════════
//  ACCURATERIP (7.10.44), as Deck 90 for Android's AccurateRip.kt: the check careful rippers (EAC, dBpoweramp) make.
//  Each track's checksum compared with what other people ripped from the same disc (accuraterip.com, by the disc's
//  three ids): a match says the rip is exactly the disc, bit for bit. Two things make it possible:
//  · the read offset: every drive reads a few samples early or late, and a pressing can sit thousands of samples off
//    the one AccurateRip counts from. Found from the disc itself when AccurateRip knows it (its "frame 450"
//    checksum tried at every shift within ±5 sectors), and used for that disc; the drive's own offset is the shift
//    two different discs agree on, for discs it doesn't know;
//  · the checksums, v1 and v2, of each track's samples (the first track's first 5 sectors and the last track's last
//    5 left out, as AccurateRip does).
// ═══════════════════════════════════════════════════════════
const FRAME = 588, MAX_SHIFT = 5 * FRAME - 1;
const U32 = 2 ** 32;

// the disc's ids: the audio tracks' starts (sectors from 0) and the lead-out; FreeDB's id over every track
function ids(audio, all, leadout) {
  let id1 = 0, id2 = 0;
  audio.forEach((t, i) => { id1 += t.lba; id2 += Math.max(t.lba, 1) * (i + 1); });
  id1 += leadout; id2 += Math.max(leadout, 1) * (audio.length + 1);
  const starts = (all && all.length ? all : audio).map(t => t.lba);
  const digits = n => { let s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); } return s; };
  const n = starts.reduce((a, s) => a + digits(Math.floor((s + 150) / 75)), 0);
  const secs = Math.floor((leadout + 150) / 75) - Math.floor((starts[0] + 150) / 75);
  const cddb = ((n % 255) * 2 ** 24 + secs * 256 + starts.length) % U32;
  const r = { count: audio.length, id1: id1 % U32, id2: id2 % U32, cddb };
  const h = (v, w) => v.toString(16).padStart(w, '0');
  r.name = 'dBAR-' + String(r.count).padStart(3, '0') + '-' + h(r.id1, 8) + '-' + h(r.id2, 8) + '-' + h(r.cddb, 8);
  r.url = 'http://www.accuraterip.com/accuraterip/' + h(r.id1 & 0xF, 1) + '/' + h((r.id1 >>> 4) & 0xF, 1) + '/' + h((r.id1 >>> 8) & 0xF, 1) + '/' + r.name + '.bin';
  return r;
}
// the database's answer: one or more submissions (pressings), each with every track's confidence and checksums,
// gathered per track (index 0: the first audio track)
function parse(b, id) {
  const out = Array.from({ length: id.count }, () => []);
  let p = 0;
  while (p + 13 <= b.length) {
    if (b[p] !== id.count || b.readUInt32LE(p + 1) !== id.id1 || b.readUInt32LE(p + 5) !== id.id2 || b.readUInt32LE(p + 9) !== id.cddb) break;
    p += 13;
    for (let t = 0; t < id.count; t++) { if (p + 9 > b.length) return out; out[t].push({ confidence: b[p], crc: b.readUInt32LE(p + 1), crc450: b.readUInt32LE(p + 5) }); p += 9; }
  }
  return out;
}

// a sample as AccurateRip adds it: left in the low half, right in the high, unsigned
const sample = (b, p) => b.readUInt32LE(p);
// (a · m) mod 2³² and its high part, exact (a < 2³², m < 2²⁶): split a in halves of 16 bits
function mulParts(a, m) {
  const lo = (a & 0xFFFF) * m, hi = Math.floor(a / 65536) * m;   // a·m = hi·65536 + lo
  const low = (lo + (hi % 65536) * 65536) % U32;
  const high = Math.floor((lo + (hi % 65536) * 65536) / U32) + Math.floor(hi / 65536);
  return [low, high];
}
// the frame-450 checksum of the sound shifted by `shift`: raw holds the samples from frame 445 of the track on
function crc450(raw, shift) {
  let c = 0; const base = 5 * FRAME + shift;
  for (let j = 0; j < FRAME; j++) c = (c + mulParts(raw[base + j], j + 1)[0]) % U32;
  return c;
}
// the shift at which these frames match a submission, and its confidence; raw: frames 445 to 455 as read
function findShift(raw, entries) {
  const want = new Map();
  for (const e of entries) if (e.crc450) want.set(e.crc450, (want.get(e.crc450) || 0) + e.confidence);
  if (!want.size) return null;
  let best = null;
  for (let s = -MAX_SHIFT; s <= MAX_SHIFT; s++) {
    const conf = want.get(crc450(raw, s)); if (conf === undefined) continue;
    if (!best || conf > best.conf || conf === best.conf && Math.abs(s) < Math.abs(best.shift)) best = { shift: s, conf };
  }
  return best;
}
// a track's checksums, v1 and v2, fed its samples in order
class Crc {
  constructor(total, first, last) { this.from = first ? 5 * FRAME : 1; this.to = last ? total - 5 * FRAME : total; this.i = 0; this.v1 = 0; this.v2 = 0; }
  update(b) {
    for (let p = 0; p + 3 < b.length; p += 4) {
      const m = ++this.i;
      if (m < this.from || m > this.to) continue;
      const [lo, hi] = mulParts(b.readUInt32LE(p), m);
      this.v1 = (this.v1 + lo) % U32; this.v2 = (this.v2 + lo + hi) % U32;
    }
  }
}
// the confidence of the submissions a track's checksums match (0: none)
const confidence = (entries, c) => entries.filter(e => e.crc === c.v1 || e.crc === c.v2).reduce((a, e) => a + e.confidence, 0);

module.exports = { FRAME, MAX_SHIFT, ids, parse, sample, crc450, findShift, Crc, confidence, mulParts };
