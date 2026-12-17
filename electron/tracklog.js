// Track history, kept as JSON in the program's data folder (%APPDATA%\Deck 90\history.json).
// The page sends one entry per track; everything is checked here before it is stored.
const fs = require('fs');
const path = require('path');

const MAX_ENTRIES = 5000;
const STR = 300;

function clean(e) {
  if (!e || typeof e !== 'object') return null;
  const s = v => typeof v === 'string' ? v.slice(0, STR) : '';
  const n = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi ? Math.round(v * 10) / 10 : null;
  if (typeof e.id !== 'string' || !e.id || e.id.length > 1000) return null;
  const at = n(e.at, 946684800000, 4102444800000);      // 2000 … 2100
  const i = n(e.i, -90, 10);
  if (at === null || i === null) return null;
  const out = {
    id: e.id, at: Math.round(at),
    title: s(e.title), artist: s(e.artist), album: s(e.album), app: s(e.app),
    dur: n(e.dur, 0, 86400), heard: n(e.heard, 0, 86400),
    i, lra: n(e.lra, 0, 100), tp: n(e.tp, -120, 30), pk: n(e.pk, -120, 30),
    bpm: n(e.bpm, 20, 400), spot: n(e.spot, -100, 100),
  };
  // 6.9: the player's volume and the master's loudness (missing in older lines: left out, not null)
  if ('gain' in e || 'im' in e) { out.gain = n(e.gain, -100, 0); out.im = n(e.im, -90, 30); }
  return out;
}

// 7.10.51: what radio stations sent between songs and Deck 90 kept as songs before (core/radio.js radioNotSong):
// ads' marks ("AD 7", "STOP ADBREAK 2"), the station's site ("www.radioswissjazz.ch"), "you're listening to…", a line
// with no artist that starts with the station's name ("80s80s Digital Web"). Left out when the history is read.
// (A station heard with no song is kept as Deck 90 writes it: its place as the artist, its name as the title)
const bare = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(radio|fm|am|the|la|el)\b/g, '').replace(/[^a-z0-9]/g, '');
const site = p => /^(https?:\/\/|www\.)\S+$/i.test(p) || /^[a-z0-9-]{2,}(\.[a-z0-9-]{2,})*\.(com|net|org|info|radio|live|online|stream|fm|de|ch|at|ar|uy|cl|mx|br|es|it|fr|nl|be|uk|co\.uk|us|ca|au)(\/\S*)?$/i.test(p);
function notSong(e) {
  if (!/^Deck 90 · Radio/.test(e.app || '')) return false;
  const t = String(e.title || '').trim(), a = String(e.artist || '').trim(), st = bare(e.album);
  if (/^(stop\s*)?ad\s*-?\s*break\b|^ads?\b\s*\d*\s*$|^advert|^commercials?\b|^(publicidad|tanda|comerciales)\b|^spot\s*\d*\s*$/i.test(t)) return true;
  if (/^(du h(ö|oe|o)rst|you('| a)?re listening|now on air|est[aá]s escuchando|escuch[aá]s)\b/i.test(t)) return true;
  if (site(t) || site(a)) return true;
  return !a && st.length >= 3 && bare(t).startsWith(st);
}

function createTrackLog({ dir, log, delayMs = 30000 }) {
  const FILE = path.join(dir, 'history.json');
  let list = null, pend = [], timer = null, dirty = false;
  function merge(e) {
    const k = list.findIndex(x => x.id === e.id);
    if (k >= 0) list.splice(k, 1);                      // the same play, measured further: the newest numbers win
    list.unshift(e);
    if (list.length > MAX_ENTRIES) list.length = MAX_ENTRIES;
  }
  // null while the file can't be read (a backup program or the antivirus holding it): nothing is written
  // over it then; what arrives meanwhile waits and is added once it can be read
  function load() {
    if (list) return list;
    try {
      const a = JSON.parse(fs.readFileSync(FILE, 'utf8')); list = Array.isArray(a) ? a.map(clean).filter(Boolean) : [];
      const n = list.length; list = list.filter(e => !notSong(e));
      if (list.length < n) { log('history: ' + (n - list.length) + ' radio ads and slogans taken out'); dirty = true; schedule(); }
    }
    catch (e) {
      if (e && e.code === 'ENOENT') list = [];
      else if (e instanceof SyntaxError) {             // damaged: keep it aside instead of overwriting it
        log('history: unreadable file kept as history.json.bad (' + e.message + ')');
        try { fs.renameSync(FILE, FILE + '.bad'); } catch (_) {}
        list = [];
      } else { log('history: can\'t read history.json now (' + (e && e.code || e) + '), will try again'); return null; }
    }
    if (pend.length) { pend.forEach(merge); pend = []; dirty = true; schedule(); }
    return list;
  }
  function save() {
    if (!list) return;
    try {
      const tmp = FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(list));
      fs.renameSync(tmp, FILE);                         // never leaves half a file behind
      dirty = false;
    } catch (e) { log('history: ' + e.message); }
  }
  // written at most every 30 s (and when the program closes): a long history isn't rewritten on every checkpoint
  function schedule() { if (!timer) timer = setTimeout(flush, delayMs); }
  function flush() {
    clearTimeout(timer); timer = null;
    if (!list && pend.length) load();
    if (dirty && list) save();
    if (dirty || pend.length) schedule();              // couldn't write or read yet: try again later
  }
  return {
    add(entry) {
      const e = clean(entry); if (!e) return false;
      const l = load();
      if (!l) { pend = pend.filter(x => x.id !== e.id); pend.push(e); schedule(); return true; }
      merge(e); dirty = true; schedule(); return true;
    },
    list() { const l = load(); return l ? l.slice() : pend.slice().reverse(); },
    clear() { list = []; pend = []; dirty = true; flush(); return true; },
    flush,
  };
}

module.exports = { createTrackLog, clean, notSong };
