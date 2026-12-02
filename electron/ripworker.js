'use strict';
// ═══════════════════════════════════════════════════════════
//  RIP's own thread (7.10.44): the audio CD to FLAC, as Deck 90 for Android's Ripper.kt. cdrip.js starts it with
//  where the disc goes and its names (MusicBrainz's, as the DC-90 has them), and hears back how far it's got.
//  · the drive read as it is (cdraw.ps1 on Windows), at its fastest; each block tried again, then sector by sector
//  · AccurateRip: the disc's shift (the drive's offset and its pressing's) from the database's frame-450 checksums,
//    else the drive's own (two discs agreeing), else none; each track's v1 and v2 checked; a track that doesn't
//    match read again at 4×, and its file replaced when it matches then
//  · FLAC (flac.js) tagged with the names, the big cover inside and as cover.jpg; Artist/Year - Album/NN - Title.flac
//  · Deck 90 - ripeo.txt beside the files: the drive, the offset, each track's checksums and verdict
// ═══════════════════════════════════════════════════════════
const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { FlacEncoder } = require('./flac');
const AR = require('./accuraterip');
const { discId, audioToc } = require('./cdnames');

const RAW = 2352, FRAME = 588, BLOCK = 300;                       // a read: 300 sectors (4 s of sound)
let stop = false;
parentPort.on('message', m => { if (m && m.type === 'stop') stop = true; });
const say = s => parentPort.postMessage({ type: 'state', ...s });

// ── the drive: Windows' (cdraw.ps1), or the tests' pretend one
function winReader(drive, tmpDir) {
  const ps = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'cdraw.ps1'), '-Drive', drive], { windowsHide: true });
  let buf = '', waiting = [];
  ps.stdout.setEncoding('utf8');
  ps.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) { const w = waiting.shift(); if (w) w(line); } } });
  ps.on('exit', () => { for (const w of waiting.splice(0)) w('{"error":"el lector de la lectora se cerró"}'); });
  const next = () => new Promise(ok => waiting.push(l => { try { ok(JSON.parse(l)); } catch (_) { ok({ error: l }); } }));
  const ask = async line => { const p = next(); ps.stdin.write(line + '\n'); const r = await p; if (r.error) throw new Error(r.error); return r; };
  const tmp = path.join(tmpDir, 'deck90-rip-' + process.pid + '.raw');
  return {
    ready: next().then(r => { if (r.error) throw new Error(r.error); }),
    toc: async () => (await ask('toc')).toc,
    name: async () => (await ask('name')).name || '',
    speed: kbs => ask('speed ' + kbs),
    read: async (lba, n) => { const r = await ask('read ' + lba + ' ' + n + ' ' + tmp); return { buf: fs.readFileSync(tmp), bad: r.bad | 0 }; },
    close: () => { try { ps.stdin.write('quit\n'); } catch (_) {} setTimeout(() => { try { fs.unlinkSync(tmp); } catch (_) {} try { ps.kill(); } catch (_) {} }, 1500); },
  };
}
// the tests' drive: the disc's table of contents, and a sound that depends only on the sample's place on the disc,
// read `shift` samples off as a real drive is; each block taking a moment
const fakeSample = s => { const v = Math.round(8000 * Math.sin(s / 7.3)) + (((s % 97) + 97) % 97); return [v, -v >> 1]; };
function fakeReader(f) {
  return {
    ready: Promise.resolve(),
    toc: async () => f.toc,
    name: async () => f.name || 'DECK90 - PRETEND',
    speed: async () => ({ ok: 1 }),
    read: async (lba, n) => {
      const b = Buffer.alloc(n * RAW);
      for (let i = 0; i < n * FRAME; i++) { const [l, r] = fakeSample(lba * FRAME + i - (f.shift | 0)); b.writeInt16LE(l, i * 4); b.writeInt16LE(r, i * 4 + 2); }
      await new Promise(ok => setTimeout(ok, f.wait || 1));
      return { buf: b, bad: 0 };
    },
    close: () => {},
  };
}

// a name as a folder or file may have it on Windows
function clean(s) {
  let t = String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 120);
  if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(t)) t = '_' + t;
  return t || '_';
}
async function get(url, wait = 12000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), wait);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'User-Agent': 'Deck90/' + (workerData.version || '') + ' ( https://github.com/djkollmax/deck-90 )' } });
    if (r.status === 404) return { missing: true };
    if (!r.ok) return null;
    return { body: Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type') || '' };
  } catch (_) { return null; } finally { clearTimeout(t); }
}
// a JPEG's or PNG's size, for the PICTURE block
function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504E47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let p = 2; p + 9 < b.length;) {
    if (b[p] !== 0xFF) break; const m = b[p + 1], len = b.readUInt16BE(p + 2);
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)];
    p += 2 + len;
  }
  return [0, 0];
}

async function rip() {
  const W = workerData, names = W.names || {};
  const kept = (() => { try { return JSON.parse(fs.readFileSync(W.keep, 'utf8')); } catch (_) { return {}; } })();
  kept.shifts = kept.shifts || {}; kept.discs = kept.discs || {};
  const keep = () => { try { fs.writeFileSync(W.keep + '.tmp', JSON.stringify(kept)); fs.renameSync(W.keep + '.tmp', W.keep); } catch (_) {} };
  const d = W.fake ? fakeReader(W.fake) : winReader(W.drive, os.tmpdir());
  say({ busy: true, index: 0, total: 0, pct: 0, title: 'Leyendo el disco…' });
  try {
    await d.ready;
    const toc = await d.toc();
    const all = (toc.tracks || []).filter(t => t.n >= 1 && t.n <= 99).sort((a, b) => a.n - b.n);
    const tracks = [];
    all.forEach((t, i) => {
      if (!t.audio) return;
      const nx = all[i + 1], end = nx ? (nx.audio ? nx.lba : nx.lba - 11400) : toc.leadout;
      if (end > t.lba) tracks.push({ n: t.n, lba: t.lba, sectors: end - t.lba });
    });
    if (!tracks.length) return { result: 'ESTE DISCO NO TIENE TEMAS DE AUDIO' };
    const mbToc = audioToc({ tracks: all.map(t => ({ n: t.n, audio: t.audio, start: t.lba + 150 })), leadout: toc.leadout + 150 });
    const disc = mbToc ? discId(mbToc.first, mbToc.last, mbToc.leadout, mbToc.offsets) : '';
    const albumArtist = String(names.artist || '').trim() || 'Artista desconocido';
    const album = String(names.album || '').trim() || 'CD ' + (disc.slice(0, 8) || 'sin nombre');
    const year = String(names.year || '').slice(0, 4);
    const dir = path.join(W.base, clean(albumArtist), clean((year ? year + ' - ' : '') + album));
    fs.mkdirSync(dir, { recursive: true });
    const titleOf = n => (names.tracks && names.tracks[n] && names.tracks[n].title) || 'Track ' + String(n).padStart(2, '0');
    const artistOf = n => (names.tracks && names.tracks[n] && names.tracks[n].artist) || albumArtist;
    const fileOf = n => clean(String(n).padStart(2, '0') + ' - ' + titleOf(n)) + '.flac';

    // the cover: the big one (1200, else 500), inside each file and as cover.jpg
    let cover = null, mime = 'image/jpeg', size = [0, 0];
    if (!W.offline && /^[0-9a-f-]{36}$/.test(String(names.release || ''))) {
      say({ title: 'Buscando la tapa…' });
      for (const s of ['front-1200', 'front-500']) {
        const r = await get('https://coverartarchive.org/release/' + names.release + '/' + s);
        if (r && r.body && r.body.length && r.body.length < 8e6 && /^image\/(jpeg|png)/.test(r.type)) { cover = r.body; mime = r.type.split(';')[0]; break; }
      }
      if (cover) { size = imageSize(cover); try { fs.writeFileSync(path.join(dir, mime === 'image/png' ? 'cover.png' : 'cover.jpg'), cover); } catch (_) {} }
    }
    try { await d.speed(65535); } catch (_) {}
    const drive = await d.name().catch(() => '');

    // AccurateRip, and the shift
    const ids = AR.ids(tracks, all, toc.leadout);
    say({ title: 'AccurateRip…' });
    let ar = null;
    if (W.fake && W.fake.ar) ar = AR.parse(Buffer.from(W.fake.ar, 'base64'), ids);   // the tests' AccurateRip
    else if (!W.offline) { const r = await get(ids.url, 10000); ar = !r ? null : r.missing ? [] : AR.parse(r.body, ids); }
    const known = !!(ar && ar.some(e => e.length));
    const seen = kept.shifts[drive] = kept.shifts[drive] || {};
    const driveOffset = () => { const c = new Map(); for (const [k, v] of Object.entries(seen)) if (k !== disc) c.set(v, (c.get(v) || 0) + 1);
      let best = null; for (const [v, n] of c) if (n >= 2 && (!best || n > best[1])) best = [v, n]; return best ? best[0] : null; };
    let offset = driveOffset() ?? 0, offsetHow = driveOffset() !== null ? 'el de la lectora, calibrado con otros discos' : 'sin calibrar';
    if (known) {
      const votes = new Map();
      for (const [i, t] of tracks.entries()) {
        if (votes.size >= 3 || t.sectors < 460 || !ar[i].length) continue;
        try { const { buf } = await d.read(t.lba + 445, 11); const raw = new Array(11 * FRAME); for (let k = 0; k < raw.length; k++) raw[k] = buf.readUInt32LE(k * 4);
          const f = AR.findShift(raw, ar[i]); if (f) votes.set(f.shift, (votes.get(f.shift) || 0) + f.conf); } catch (_) {}
      }
      let best = null; for (const [s, c] of votes) if (!best || c > best[1]) best = [s, c];
      if (best) {
        offset = best[0]; seen[disc] = offset; keep();
        const dOff = driveOffset();
        offsetHow = 'detectado con este disco' + (dOff === null ? '' : dOff === offset ? ', igual al de la lectora' : '; la lectora es ' + (dOff > 0 ? '+' : '') + dOff + ', este prensado está corrido ' + (offset - dOff));
      }
    }
    const audioEnd = tracks[tracks.length - 1].lba + tracks[tracks.length - 1].sectors;
    const total = tracks.reduce((a, t) => a + t.sectors, 0);
    let done = 0, bad = 0;

    // one track: its sound shifted by the offset (sectors before the disc or past its sound silent), encoded and
    // checksummed; the drive reads the next block while this one is encoded
    async function once(i, t, count) {
      const samples = t.sectors * FRAME, start = t.lba * FRAME + offset;
      const first = Math.floor(start / FRAME), last = Math.floor((start + samples - 1) / FRAME);
      const frames = []; const enc = new FlacEncoder(b => frames.push(b));
      const crc = new AR.Crc(samples, i === 0, i === tracks.length - 1);
      const readAt = async s => { const n = Math.min(BLOCK, last - s + 1), b = Buffer.alloc(n * RAW);
        const lo = Math.max(s, 0), hi = Math.min(s + n, audioEnd);
        if (hi > lo) { const r = await d.read(lo, hi - lo); r.buf.copy(b, (lo - s) * RAW); bad += r.bad; }
        return b; };
      let skip = (start - first * FRAME) * 4, left = samples * 4, s = first;
      let pending = readAt(s);
      while (s <= last) {
        if (stop) return null;
        const b = await pending; s += b.length / RAW;
        if (s <= last) pending = readAt(s);
        const from = Math.min(skip, b.length); skip -= from;
        const len = Math.min(b.length - from, left);
        if (len > 0) { const part = b.subarray(from, from + len); enc.add(part); crc.update(part); left -= len; }
        if (count) { done += b.length / RAW; say({ pct: Math.min(99, Math.floor(done * 100 / total)) }); }
      }
      enc.finish();
      return { enc, frames, crc };
    }
    const written = [];
    function put(t, r) {
      const tags = [['TITLE', titleOf(t.n)], ['ARTIST', artistOf(t.n)], ['ALBUM', album], ['ALBUMARTIST', albumArtist], ['DATE', names.year || ''],
        ['TRACKNUMBER', String(t.n)], ['TRACKTOTAL', String(tracks.length)], ['TOTALTRACKS', String(tracks.length)],
        ['MUSICBRAINZ_ALBUMID', names.release || ''], ['MUSICBRAINZ_DISCID', disc], ['ENCODEDBY', 'Deck 90']];
      const file = path.join(dir, fileOf(t.n));
      fs.writeFileSync(file, Buffer.concat([r.enc.header(tags, cover, mime, size[0], size[1]), ...r.frames]));
      if (!written.includes(file)) written.push(file);
    }
    const crcs = [];
    for (const [i, t] of tracks.entries()) {
      if (stop) return { result: 'CANCELADO · ' + i + ' DE ' + tracks.length, dir };
      say({ index: i + 1, total: tracks.length, track: t.n, title: titleOf(t.n) });
      const r = await once(i, t, true);
      if (!r) return { result: 'CANCELADO · ' + i + ' DE ' + tracks.length, dir };
      crcs.push(r.crc); put(t, r);
    }
    const confs = tracks.map((t, i) => !ar || !ar[i].length ? -1 : AR.confidence(ar[i], crcs[i]));
    const second = {};
    if (known && confs.some(c => c === 0)) {
      try { await d.speed(706); } catch (_) {}
      for (const [i, t] of tracks.entries()) {
        if (confs[i] !== 0 || stop) continue;
        say({ index: i + 1, total: tracks.length, track: t.n, title: 'RELECTURA · ' + titleOf(t.n) });
        const r = await once(i, t, false); if (!r) break;
        const c = AR.confidence(ar[i], r.crc);
        if (c > 0) { put(t, r); confs[i] = c; crcs[i] = r.crc; second[i] = 'OK en la 2ª lectura, más lenta (confianza ' + c + ')'; }
        else if (r.crc.v1 === crcs[i].v1) second[i] = 'NO COINCIDE · igual en dos lecturas: la lectora lo lee siempre así (otro prensado, o un defecto parejo del disco)';
        else second[i] = 'NO COINCIDE · distinto en cada lectura (v1 ' + r.crc.v1.toString(16).toUpperCase().padStart(8, '0') + '): el disco tiene problemas ahí (rayas o suciedad)';
      }
      try { await d.speed(65535); } catch (_) {}
    }
    const ok = confs.filter(c => c > 0).length;
    const verdict = ar === null ? 'ACCURATERIP NO RESPONDIÓ' : !known ? 'SIN DATOS EN ACCURATERIP'
      : ok === tracks.length ? 'VERIFICADO ✓ (CONFIANZA ' + Math.min(...confs) + ')'
      : 'VERIFICADOS ' + ok + ' DE ' + tracks.length + ' · NO COINCIDEN: ' + tracks.filter((t, i) => confs[i] === 0).map(t => t.n).join(', ');
    const hex = v => v.toString(16).toUpperCase().padStart(8, '0');
    const now = new Date(), when = now.getDate() + '/' + (now.getMonth() + 1) + '/' + now.getFullYear();
    const log = ['Deck 90 · ripeo', '', albumArtist + ' · ' + album + (year ? ' (' + year + ')' : ''),
      'Fecha: ' + when + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
      'Lectora: ' + (drive || '?'), 'Offset de lectura: ' + (offset > 0 ? '+' : '') + offset + ' muestras (' + offsetHow + ')',
      'MusicBrainz disc id: ' + disc, 'AccurateRip: ' + ids.name, '',
      ...tracks.map((t, i) => String(t.n).padStart(2, '0') + '  CRC v1 ' + hex(crcs[i].v1) + '  v2 ' + hex(crcs[i].v2) + '  '
        + (second[i] || (confs[i] > 0 ? 'OK (confianza ' + confs[i] + ')' : confs[i] === 0 ? 'NO COINCIDE' : 'sin datos'))),
      '', verdict, ...(bad ? ['Sectores ilegibles (quedaron en silencio): ' + bad] : []), ''];
    try { fs.writeFileSync(path.join(dir, 'Deck 90 - ripeo.txt'), log.join('\r\n')); } catch (_) {}
    kept.discs[disc] = when + ' · ' + W.where; keep();
    return { result: 'LISTO · ' + tracks.length + ' TEMAS EN ' + clean(albumArtist) + '/' + path.basename(dir) + ' · ' + verdict + (bad ? ' · ' + bad + ' SECTORES ILEGIBLES' : ''),
      verified: !known ? '' : ok === tracks.length ? 'ok' : 'fail', dir, files: written, disc };
  } finally { d.close(); }
}

rip().then(r => r, e => ({ result: 'ERROR: ' + (e && e.message || e) }))
  .then(r => { parentPort.postMessage({ type: 'done', ...r }); parentPort.close(); });   // and the thread ends
