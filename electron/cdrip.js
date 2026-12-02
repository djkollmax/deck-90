'use strict';
// ═══════════════════════════════════════════════════════════
//  RIP (7.10.44): the DC-90's audio CD copied to FLAC, as Deck 90 for Android does (Ripper.kt). The page asks where
//  to (places(): the Jellyfin music folders this PC can write to, and the Desktop), then start(); the work is done in
//  its own thread (ripworker.js), so the program never stops; how far it's got goes to the page as 'cd-rip'. When it
//  ends in a Jellyfin folder, Jellyfin is asked to look over its library, so the disc shows up in the DM-90.
//  Windows only (the drive read as it is: cdraw.ps1); the tests put a pretend drive in global.cdRipFake.
// ═══════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');

function createCdRip({ app, log, jf, send }) {
  let worker = null, state = { busy: false };
  const keep = path.join(app.getPath('userData'), 'cd-rip.json');   // the drives' offsets, the discs ripped
  const desktop = () => global.cdRipDesktop || app.getPath('desktop');
  const can = () => process.platform === 'win32' || !!global.cdRipFake;
  const tell = s => { state = Object.assign({}, state, s); try { send(state); } catch (_) {} };

  async function places(disc) {
    if (!can()) return { error: 'windows' };
    const out = [];
    let folders = [];
    try { if (jf().status().signedIn) folders = await jf().musicFolders(); } catch (_) {}
    if (global.cdRipJellyfin) folders = global.cdRipJellyfin;
    for (const f of folders) out.push({ kind: 'jellyfin', name: 'JELLYFIN · ' + f.name, path: f.path });
    out.push({ kind: 'desktop', name: 'ESCRITORIO', path: desktop() });
    return { places: out, ripped: disc ? ripped(String(disc)) : '' };
  }
  // a disc already ripped (its MusicBrainz id), and where to
  function ripped(disc) {
    try { const k = JSON.parse(fs.readFileSync(keep, 'utf8')); return (k.discs && k.discs[disc]) || ''; } catch (_) { return ''; }
  }
  async function start(o) {
    if (worker) return { error: 'busy' };
    if (!can()) return { error: 'windows' };
    const p = await places();
    const place = (p.places || []).find(x => x.path === o.path);
    if (!place) return { error: 'place' };
    const drive = String(o.drive || '');
    if (!global.cdRipFake && !/^[A-Za-z]:$/.test(drive)) return { error: 'drive' };
    const names = o.names && typeof o.names === 'object' ? o.names : {};
    state = { busy: true, where: place.name, kind: place.kind, index: 0, total: 0, pct: 0, title: '' };
    tell({});
    log('rip: ' + drive + ' → ' + place.path);
    worker = new Worker(path.join(__dirname, 'ripworker.js'), { workerData: {
      drive, base: place.path, where: place.name, keep, version: app.getVersion(),
      names: { artist: String(names.artist || ''), album: String(names.album || ''), year: String(names.year || ''), release: String(names.release || ''),
        tracks: names.tracks && typeof names.tracks === 'object' ? names.tracks : {} },
      fake: global.cdRipFake || null, offline: !!(global.cdRipFake && global.cdRipFake.offline),
    } });
    worker.on('message', m => {
      if (!m || typeof m !== 'object') return;
      if (m.type === 'state') { const { type, ...s } = m; tell(s); return; }
      if (m.type === 'done') {
        log('rip: ' + m.result);
        worker = null;
        const fin = { busy: false, result: m.result, verified: m.verified || '', dir: m.dir || '' };
        if (place.kind === 'jellyfin' && m.files && m.files.length) {
          if (global.cdRipFake) global.cdRipRefreshed = (global.cdRipRefreshed || 0) + 1;
          else jf().refresh().then(ok => log('rip: jellyfin library ' + (ok ? 'refreshing' : 'not refreshed')));
        }
        tell(fin);
      }
    });
    worker.on('error', e => { log('rip: ' + e.message); worker = null; tell({ busy: false, result: 'ERROR: ' + e.message }); });
    worker.on('exit', () => { if (worker) { worker = null; if (state.busy) tell({ busy: false, result: 'CANCELADO' }); } });
    return { ok: true };
  }
  function stop() { if (worker) worker.postMessage({ type: 'stop' }); return !!worker; }
  return { places, start, stop, ripped, state: () => state };
}

module.exports = { createCdRip };
