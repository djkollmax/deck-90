// RIP on the DC-90 (7.10.44): the disc to FLAC on a pretend drive that reads 667 samples late, as real ones do, and a
// pretend AccurateRip that knows the disc. Where to (Jellyfin's music folder or the Desktop), the progress on the
// display, the files (bit for bit the disc's sound, tagged), the log, Jellyfin told to look again, a disc already
// ripped, and RIP again cancelling.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { launch, disc } from './lib/app.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AR = require(path.join(ROOT, 'electron', 'accuraterip.js'));
const { discId, audioToc } = require(path.join(ROOT, 'electron', 'cdnames.js'));

// three tracks of 1500 sectors (20 s each)
const LEN = 1500, N = 3;
const toc = { tracks: Array.from({ length: N }, (_, i) => ({ n: i + 1, lba: i * LEN, audio: true })), leadout: N * LEN };
const tracks = toc.tracks.map(t => ({ n: t.n, lba: t.lba, sectors: LEN }));
const mb = audioToc({ tracks: toc.tracks.map(t => ({ n: t.n, audio: true, start: t.lba + 150 })), leadout: toc.leadout + 150 });
const ID = discId(mb.first, mb.last, mb.leadout, mb.offsets);
const NAMES = { id: ID, album: 'Disco Inventado', artist: 'Banda de Prueba', year: '1994', release: '',
  tracks: { 1: { title: 'Primer Tema', artist: 'Banda de Prueba' }, 2: { title: 'Segundo: el del medio?', artist: 'Banda de Prueba' }, 3: { title: 'Final', artist: 'Otro Invitado' } } };
// the disc's sound, as electron/ripworker.js's pretend drive makes it (each sample by its place on the disc)
const gen = s => { const v = Math.round(8000 * Math.sin(s / 7.3)) + (((s % 97) + 97) % 97); return [v, -v >> 1]; };
const pcm = t => { const b = Buffer.alloc(t.sectors * 2352); for (let i = 0; i < t.sectors * 588; i++) { const [l, r] = gen(t.lba * 588 + i); b.writeInt16LE(l, i * 4); b.writeInt16LE(r, i * 4 + 2); } return b; };
// what AccurateRip would answer for it: one pressing, confidence 12
function arAnswer() {
  const ids = AR.ids(tracks, toc.tracks, toc.leadout);
  const head = Buffer.alloc(13); head[0] = N; head.writeUInt32LE(ids.id1, 1); head.writeUInt32LE(ids.id2, 5); head.writeUInt32LE(ids.cddb, 9);
  return Buffer.concat([head, ...tracks.map((t, i) => {
    const b = pcm(t), c = new AR.Crc(t.sectors * 588, i === 0, i === N - 1); c.update(b);
    let f450 = 0; for (let j = 0; j < 588; j++) f450 = (f450 + AR.mulParts(b.readUInt32LE(450 * 2352 + j * 4), j + 1)[0]) % 2 ** 32;
    const e = Buffer.alloc(9); e[0] = 12; e.writeUInt32LE(c.v1, 1); e.writeUInt32LE(f450, 5); return e;
  })]).toString('base64');
}
// a FLAC file's STREAMINFO (samples, MD5) and tags
function flacInfo(file) {
  const b = fs.readFileSync(file); assert.equal(b.toString('ascii', 0, 4), 'fLaC');
  const out = { tags: {} }; let p = 4;
  for (;;) {
    const last = b[p] & 0x80, type = b[p] & 0x7F, len = b.readUIntBE(p + 1, 3), body = b.subarray(p + 4, p + 4 + len);
    if (type === 0) { out.samples = (body[13] & 0x0F) * 2 ** 32 + body.readUInt32BE(14); out.md5 = body.subarray(18, 34).toString('hex'); }
    if (type === 4) { let q = 4 + body.readUInt32LE(0); const n = body.readUInt32LE(q); q += 4;
      for (let i = 0; i < n; i++) { const l = body.readUInt32LE(q), s = body.toString('utf8', q + 4, q + 4 + l); q += 4 + l; const k = s.indexOf('='); out.tags[s.slice(0, k)] = s.slice(k + 1); } }
    p += 4 + len; if (last) break;
  }
  return out;
}

let d, desk, music;
const K = k => `#cdUnit g[data-key="${k}"]`;
const shown = () => d.win.evaluate(() => [...document.querySelectorAll('#ripModal.show .rip-place .rip-name')].map(e => e.textContent));
const ripDone = () => d.win.waitForFunction(() => !ripState.busy && !!ripState.result, null, { timeout: 60000 });

before(async () => {
  desk = fs.mkdtempSync(path.join(os.tmpdir(), 'deck90-desk-')); music = fs.mkdtempSync(path.join(os.tmpdir(), 'deck90-music-'));
  const drive = disc(N, LEN / 75, { tracks: toc.tracks.map(t => ({ n: t.n, audio: true, len: LEN / 75, start: t.lba + 150 })), leadout: toc.leadout + 150 });
  d = await launch({ size: [1300, 1100], drive, names: NAMES });
  await d.app.evaluate((_, o) => { global.cdRipFake = { toc: o.toc, shift: 667, ar: o.ar, wait: 2 }; global.cdRipDesktop = o.desk;
    global.cdRipJellyfin = [{ name: 'Música', path: o.music }]; }, { toc, ar: arAnswer(), desk, music });
});
after(async () => { await d?.close(); for (const p of [desk, music]) if (p) fs.rmSync(p, { recursive: true, force: true }); });

test('RIP asks where to: Jellyfin\'s music folder or the Desktop', async () => {
  await d.click(K('power'), 1500);
  assert.equal(await d.win.evaluate(() => cdState.state), 'playing');
  await d.click(K('rip'), 900);
  assert.deepEqual(await shown(), ['JELLYFIN · Música', 'ESCRITORIO']);
  const card = await d.win.evaluate(() => [document.querySelector('.rip-disc').textContent, document.querySelector('.rip-note').textContent,
    [...document.querySelectorAll('.rip-path')].map(e => e.textContent)]);
  assert.equal(card[0], 'Banda de Prueba · Disco Inventado (1994) · 3 temas');
  assert.equal(card[1], '');
  assert.deepEqual(card[2], [music, desk]);
  await d.win.keyboard.press('Escape'); await d.wait(300);
  assert.deepEqual(await shown(), []);
  assert.equal(await d.win.evaluate(() => cdState.state), 'playing', 'Esc leaves the disc playing');
});

test('to Jellyfin: the disc stops, the display counts, the files are the disc bit for bit, tagged, checked by AccurateRip', async () => {
  await d.cmds();
  await d.click(K('rip'), 900);
  await d.win.keyboard.press('1');
  await d.win.waitForFunction(() => ripState.busy && ripState.total === 3, null, { timeout: 15000 });
  assert.ok((await d.cmds()).includes('cd-stop'), 'the disc stopped for RIP');
  const during = await d.win.evaluate(() => { const t = cdUnit.getState().track; return [t.artist, document.querySelector('#cdUnit g[data-key="rip"]').getAttribute('aria-pressed')]; });
  assert.match(during[0], /^RIP \d+% · \d DE 3 · JELLYFIN · Música$/);
  assert.equal(during[1], 'true');
  // a play key while it copies only says how to cancel
  await d.click(K('play'), 400);
  assert.ok(d.toasts().some(t => /copiando el disco.*RIP de nuevo lo cancela/.test(t)));
  await ripDone();
  const st = await d.win.evaluate(() => ({ ...ripState, display: cdUnit.getState().track.title, lamp: document.querySelector('#cdUnit g[data-key="rip"]').getAttribute('aria-pressed') }));
  assert.equal(st.verified, 'ok');
  assert.match(st.result, /^LISTO · 3 TEMAS EN Banda de Prueba\/1994 - Disco Inventado · VERIFICADO ✓ \(CONFIANZA 12\)$/);
  assert.equal(st.display, 'RIP · LISTO'); assert.equal(st.lamp, 'false');
  assert.ok(d.toasts().some(t => t.startsWith('RIP · LISTO')));
  const dir = path.join(music, 'Banda de Prueba', '1994 - Disco Inventado');
  assert.deepEqual(fs.readdirSync(dir).sort(), ['01 - Primer Tema.flac', '02 - Segundo el del medio.flac', '03 - Final.flac', 'Deck 90 - ripeo.txt']);
  for (const [i, f] of ['01 - Primer Tema.flac', '02 - Segundo el del medio.flac', '03 - Final.flac'].entries()) {
    const info = flacInfo(path.join(dir, f));
    assert.equal(info.samples, LEN * 588);
    // the drive can't read past the disc's sound: the last 667 samples come out silent, as in EAC (AccurateRip leaves them out)
    const want = pcm(tracks[i]); if (i === N - 1) want.fill(0, want.length - 667 * 4);
    assert.equal(info.md5, crypto.createHash('md5').update(want).digest('hex'), f + ': the disc\'s sound, offset corrected');
    assert.equal(info.tags.TRACKNUMBER, String(i + 1)); assert.equal(info.tags.ALBUM, 'Disco Inventado'); assert.equal(info.tags.ALBUMARTIST, 'Banda de Prueba');
    assert.equal(info.tags.DATE, '1994'); assert.equal(info.tags.MUSICBRAINZ_DISCID, ID);
  }
  assert.equal(flacInfo(path.join(dir, '02 - Segundo el del medio.flac')).tags.TITLE, 'Segundo: el del medio?');
  assert.equal(flacInfo(path.join(dir, '03 - Final.flac')).tags.ARTIST, 'Otro Invitado');
  const log = fs.readFileSync(path.join(dir, 'Deck 90 - ripeo.txt'), 'utf8');
  assert.match(log, /Offset de lectura: \+667 muestras \(detectado con este disco\)/);
  assert.match(log, /03 {2}CRC v1 [0-9A-F]{8} {2}v2 [0-9A-F]{8} {2}OK \(confianza 12\)/);
  assert.equal(await d.app.evaluate(() => global.cdRipRefreshed), 1, 'Jellyfin asked to look over its library');
  assert.deepEqual(d.errors(), []);
});

test('a disc already ripped is said; RIP again while copying cancels it', async () => {
  await d.app.evaluate(() => { global.cdRipFake.wait = 40; });
  await d.click(K('rip'), 900);
  assert.match(await d.win.evaluate(() => document.querySelector('.rip-note').textContent), /^Este disco ya lo ripeaste: \d+\/\d+\/\d{4} · JELLYFIN · Música\./);
  await d.win.keyboard.press('2');
  await d.win.waitForFunction(() => ripState.busy && ripState.index >= 1, null, { timeout: 15000 });
  await d.click(K('rip'), 300);
  await ripDone();
  assert.match(await d.win.evaluate(() => ripState.result), /^CANCELADO · [0-2] DE 3$/);
  assert.equal(await d.app.evaluate(() => global.cdRipRefreshed), 1, 'the Desktop isn\'t Jellyfin');
  assert.ok(!fs.existsSync(path.join(desk, 'Banda de Prueba', '1994 - Disco Inventado', 'Deck 90 - ripeo.txt')), 'no log for a rip cut short');
});
