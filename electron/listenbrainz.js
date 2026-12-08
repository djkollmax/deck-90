// ListenBrainz (7.10.48): what Deck 90's own sources play (the radio, the CD, the DM-90) on the person's
// ListenBrainz profile, beside Last.fm or instead of it: "playing now" while a song plays, and a listen once it was
// heard long enough (the page decides when, as for Last.fm: src/ui/app/lastfm.js).
//
// ListenBrainz (listenbrainz.org, MetaBrainz's, free and open) needs no API account: the person's user token, from
// listenbrainz.org/settings, typed in the program once. It's kept here sealed (userData/listenbrainz.json), never in
// the code. Listens that can't be sent (no internet) wait in the same file and go with the next one.
const path = require('path');
const { readJson, writeJson } = require('./jsonfile');

const API = 'https://api.listenbrainz.org/1/';
const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function createListenbrainz({ net, dir, log, seal, version = '' }) {
  const FILE = path.join(dir, 'listenbrainz.json');
  const lock = { keys: ['token'], seal };
  const cfg = readJson(FILE, log, lock);
  if (!Array.isArray(cfg.queue)) cfg.queue = [];
  const save = () => { try { writeJson(FILE, cfg, lock); } catch (e) { log('listenbrainz: ' + e.message); } };
  if (cfg.plain) { save(); log('listenbrainz: its token sealed'); }

  async function call(method, endpoint, body, token = cfg.token) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await net.fetch(API + endpoint, { method, signal: ac.signal,
        headers: Object.assign({ Authorization: 'Token ' + token }, body ? { 'Content-Type': 'application/json' } : {}),
        body: body ? JSON.stringify(body) : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.status = r.status; throw e; }
      return j;
    } finally { clearTimeout(t); }
  }
  const status = () => ({ signedIn: !!cfg.token, user: cfg.user || '', sent: cfg.sent || 0, queued: cfg.queue.length });
  // a token ListenBrainz no longer takes (the person made a new one): signed out, the listens kept for the new one
  const lost = e => { if (e.status === 401) { delete cfg.token; save(); log('listenbrainz: signed out by ListenBrainz (' + e.message + ')'); } };
  const meta = t => {
    const info = { media_player: 'Deck 90', submission_client: 'Deck 90', submission_client_version: version || undefined };
    if (t.dur > 0 && t.dur < 36000) info.duration_ms = Math.round(t.dur * 1000);
    for (const k of Object.keys(info)) if (info[k] === undefined) delete info[k];
    const m = { artist_name: String(t.artist || '').slice(0, 200), track_name: String(t.title || '').slice(0, 200), additional_info: info };
    if (t.album) m.release_name = String(t.album).slice(0, 200);
    return m;
  };

  // one send at a time, and what was sent taken out by itself (the queue may have moved meanwhile), as lastfm.js
  let flushing = null;
  function flush() {
    if (flushing) return flushing.then(() => flush());
    flushing = flushOnce().finally(() => { flushing = null; });
    return flushing;
  }
  async function flushOnce() {
    while (cfg.token && cfg.queue.length) {
      const batch = cfg.queue.slice(0, 100);
      try { await call('POST', 'submit-listens', { listen_type: batch.length === 1 ? 'single' : 'import', payload: batch }); }
      catch (e) { lost(e); log('listenbrainz: listen failed (' + e.message + '), ' + cfg.queue.length + ' waiting'); return; }
      const sent = new Set(batch);
      cfg.queue = cfg.queue.filter(s => !sent.has(s)); cfg.sent = (cfg.sent || 0) + batch.length; save();
      log('listenbrainz: sent ' + batch.length + (cfg.queue.length ? ', ' + cfg.queue.length + ' waiting' : ''));
    }
  }

  return {
    status,
    // the person's token: ListenBrainz says whose it is, and it's kept
    async connect(token) {
      token = String(token || '').trim();
      if (!TOKEN.test(token)) return { error: 'El token de ListenBrainz tiene 36 letras, números y guiones (está en listenbrainz.org/settings)' };
      try {
        const r = await call('GET', 'validate-token', null, token);
        if (!r.valid || !r.user_name) return { error: 'ListenBrainz no reconoce ese token' };
        cfg.token = token; cfg.user = String(r.user_name).slice(0, 64); save();
        log('listenbrainz: signed in as ' + cfg.user);
        flush();
        return { ok: true, user: cfg.user };
      } catch (e) { log('listenbrainz: token check failed: ' + e.message); return { error: e.status === 401 ? 'ListenBrainz no reconoce ese token' : 'No contesta ListenBrainz (' + e.message + ')' }; }
    },
    signOut() { delete cfg.token; delete cfg.user; save(); return { ok: true }; },
    async nowPlaying(t) {
      if (!cfg.token || !t || !t.artist || !t.title) return;
      try { await call('POST', 'submit-listens', { listen_type: 'playing_now', payload: [{ track_metadata: meta(t) }] }); }
      catch (e) { lost(e); log('listenbrainz: playing now failed: ' + e.message); }
    },
    async scrobble(t) {
      if (!cfg.token || !t || !t.artist || !t.title || !(t.at > 0)) return;
      cfg.queue.push({ listened_at: Math.round(t.at), track_metadata: meta(t) });
      if (cfg.queue.length > 1000) cfg.queue.splice(0, cfg.queue.length - 1000);
      save(); await flush();
    },
  };
}

module.exports = { createListenbrainz };
