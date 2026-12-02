// The DM-90's music from a Jellyfin server (7.10.0): sign-in, the music library's artists, albums and songs, a
// song's quality, and the address its sound streams from. Music only: the libraries Jellyfin calls "music".
//
// The person types the server, user and password in the program; Jellyfin answers the sign-in with an access
// token, which is what's kept (userData/jellyfin.json), never the password. The page asks through IPC (main.js);
// only the reads listed in READS reach the server.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { readJson, writeJson } = require('./jsonfile');

function createJellyfin({ net, dir, log, version, seal }) {
  const FILE = path.join(dir, 'jellyfin.json');
  // 7.10.16: written whole or not at all; 7.10.18: the token sealed (jsonfile.js, main.js's seal)
  const lock = { keys: ['token'], seal };
  const cfg = readJson(FILE, log, lock);
  if (!cfg.device) { cfg.device = 'deck90-' + crypto.randomBytes(6).toString('hex'); save(); }
  else if (cfg.plain) { save(); log('jellyfin: its token sealed'); }
  function save() { try { writeJson(FILE, cfg, lock); } catch (e) { log('jellyfin: ' + e.message); } }

  const covers = new Map();                                       // 7.10.17: album or song id → data URL ('' none)
  const auth = token => 'MediaBrowser Client="Deck 90", Device="Deck 90", DeviceId="' + cfg.device + '", Version="' + version + '"' + (token ? ', Token="' + token + '"' : '');
  async function call(method, p, query, body, token = cfg.token, wait = 20000) {
    const u = new URL(cfg.server.replace(/\/+$/, '') + p);
    for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), wait);
    try {
      const r = await net.fetch(u.href, { method, signal: ac.signal, body: body ? JSON.stringify(body) : undefined,
        headers: { Authorization: auth(token), Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) } });
      if (r.status === 401) { const e = new Error('unauthorized'); e.code = 401; throw e; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.status === 204 ? null : await r.json();
    } finally { clearTimeout(t); }
  }
  const clean = s => /^https?:\/\/[^\s/?#]+(:\d+)?(\/[^\s?#]*)?$/i.test(String(s || '').trim()) ? String(s).trim().replace(/\/+$/, '') : '';

  // the music libraries (CollectionType "music"); 7.10.4: all of them are browsed together
  async function libraries() {
    const v = await call('GET', '/Users/' + cfg.user + '/Views');
    return (v && v.Items || []).filter(i => i.CollectionType === 'music').map(i => ({ id: i.Id, name: i.Name }));
  }

  const ID = /^[0-9a-f-]{1,64}$/i;
  // what the page may read: [path, the query keys it may set]
  const READS = {
    artists: ['/Artists/AlbumArtists', ['ParentId', 'SearchTerm', 'StartIndex', 'Limit', 'NameStartsWith']],
    items: ['/Users/{user}/Items', ['ParentId', 'IncludeItemTypes', 'Recursive', 'SortBy', 'SortOrder', 'SearchTerm', 'StartIndex', 'Limit',
      'AlbumArtistIds', 'ArtistIds', 'Fields', 'NameStartsWith', 'Ids']],
    item: ['/Users/{user}/Items/{id}', []],
  };

  return {
    status() { return { server: cfg.server || '', name: cfg.name || '', signedIn: !!(cfg.token && cfg.user), library: cfg.library || '' }; },
    async signIn(server, user, pw) {
      const s = clean(server);
      if (!s) return { error: 'La dirección tiene que empezar con http:// o https://' };
      const was = cfg.server, before = { token: cfg.token, user: cfg.user, name: cfg.name }; cfg.server = s;
      try {
        const r = await call('POST', '/Users/AuthenticateByName', null, { Username: String(user || '').slice(0, 128), Pw: String(pw || '').slice(0, 256) }, '');
        if (!r || !r.AccessToken || !r.User) throw new Error('no token');
        Object.assign(cfg, { token: r.AccessToken, user: r.User.Id, name: r.User.Name || String(user) });
        const libs = await libraries();
        cfg.library = libs[0] ? libs[0].id : ''; cfg.libraries = libs.map(l => l.id);
        save(); log('jellyfin: signed in to ' + s + ' as ' + cfg.name + ', ' + libs.length + ' music librar' + (libs.length === 1 ? 'y' : 'ies'));
        return { ok: true, name: cfg.name, library: cfg.library, libraries: libs.length };
      } catch (e) {
        cfg.server = was || s; Object.assign(cfg, before);            // 7.10.13: the session before, whole
        log('jellyfin: sign-in to ' + s + ' failed: ' + e.message);
        return { error: e.code === 401 ? 'Usuario o contraseña incorrectos' : 'No contesta el servidor (' + e.message + ')' };
      }
    },
    signOut() { delete cfg.token; delete cfg.user; delete cfg.library; delete cfg.libraries; save(); return { ok: true }; },
    async read(kind, id, query) {
      // 7.10.10: the music libraries by name, for the DM-90's choice of one of them (or all)
      if (kind === 'libraries' && cfg.token) {
        try { const libs = await libraries(); cfg.libraries = libs.map(l => l.id); save(); return { Items: libs }; }
        catch (e) { log('jellyfin: libraries failed: ' + e.message); return { error: e.code === 401 ? 'signed out' : e.message }; }
      }
      if (!cfg.token || !READS[kind]) return { error: 'signed out' };
      const only = query && ID.test(String(query.Library || '')) ? String(query.Library) : '';   // 7.10.10: one library
      const [p, keys] = READS[kind];
      if (p.includes('{id}') && !ID.test(String(id || ''))) return { error: 'bad id' };
      const q = {};
      for (const k of keys) if (query && query[k] !== undefined) q[k] = String(query[k]).slice(0, 200);
      if (kind === 'artists') q.UserId = cfg.user;
      const path_ = p.replace('{user}', cfg.user).replace('{id}', String(id));
      try {
        if (kind === 'item' || q.ParentId || q.Ids) return await call('GET', path_, q);
        // 7.10.4: every music library (music only), each read in pages of 2,000 with no images or user data, so
        // a big library (1,400 albums, 15,000 songs) comes whole instead of timing out in one huge answer
        if (!cfg.libraries) { cfg.libraries = (await libraries()).map(l => l.id); save(); }
        const want = Number(q.Limit) || 100000, out = [];
        for (const lib of only && cfg.libraries.includes(only) ? [only] : cfg.libraries.length ? cfg.libraries : [cfg.library]) {
          for (let start = 0; out.length < want;) {
            const page = Math.min(2000, want - out.length);
            const r = await call('GET', path_, Object.assign({}, q, { ParentId: lib, StartIndex: start, Limit: page, EnableImages: 'false', EnableUserData: 'false', ImageTypeLimit: 0 }), null, cfg.token, 60000);
            const items = r && r.Items || [];
            out.push(...items); start += items.length;
            if (items.length < page || start >= (r.TotalRecordCount || 0)) break;
          }
        }
        const seen = new Set();                                    // an artist in two libraries once
        return { Items: out.filter(i => !i.Id || (seen.has(i.Id) ? false : seen.add(i.Id))), TotalRecordCount: out.length };
      } catch (e) {
        log('jellyfin: ' + kind + ' failed: ' + e.message);
        if (e.code === 401) { delete cfg.token; save(); log('jellyfin: the server no longer takes the token: signed out'); }   // 7.10.13: SETUP says so
        return { error: e.code === 401 ? 'signed out' : e.message };
      }
    },
    // 7.10.17: a song's cover for the header (and the phone), as a small data URL: the album's picture, or the song's
    // own; asked with the sign-in in a header (no token in the page), kept for the run
    async cover(id, albumId) {
      const key = albumId || id;
      if (!cfg.token || !key) return '';
      if (covers.has(key)) return covers.get(key);
      let out = '';
      for (const it of [albumId, id]) {
        if (!it || !ID.test(String(it))) continue;
        const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
        try {
          const r = await net.fetch(cfg.server + '/Items/' + it + '/Images/Primary?maxHeight=128&quality=85', { signal: ac.signal, headers: { Authorization: auth(cfg.token) } });
          const type = r.headers.get('content-type') || '';
          if (r.ok && /^image\/(jpeg|png|webp|gif)/.test(type)) {
            const b = Buffer.from(await r.arrayBuffer());
            if (b.length && b.length < 400000) { out = 'data:' + type.split(';')[0] + ';base64,' + b.toString('base64'); break; }
          }
        } catch (_) {} finally { clearTimeout(t); }
      }
      if (covers.size > 60) covers.delete(covers.keys().next().value);
      covers.set(key, out);
      return out;
    },
    // 7.10.36: the DM-90's lists are the person's Jellyfin playlists (so the phone, and Jellyfin's own apps, have the
    // same ones), and where each list was left goes in Jellyfin too (the user's display preferences for "deck90"),
    // so the other device goes on from the same song. ops: all · songs id · create name ids · add id ids ·
    // remove id entryIds · delete id · places · place id json
    async lists(op, id, arg) {
      if (!cfg.token) return { error: 'signed out' };
      const ids = a => (Array.isArray(a) ? a : []).map(String).filter(x => ID.test(x)).slice(0, 5000);
      const prefs = '/DisplayPreferences/deck90', who = { userId: cfg.user, client: 'deck90' };
      try {
        if (op === 'all') {
          const r = await call('GET', '/Users/' + cfg.user + '/Items', { IncludeItemTypes: 'Playlist', Recursive: 'true', SortBy: 'SortName', Fields: 'ChildCount', EnableImages: 'false' });
          return { Items: (r && r.Items || []).filter(i => !i.MediaType || i.MediaType === 'Audio').map(i => ({ id: i.Id, name: i.Name, count: i.ChildCount || 0 })) };
        }
        if (op === 'places') { const r = await call('GET', prefs, who); return { places: r && r.CustomPrefs || {} }; }
        if (op === 'create') {
          const first = ids(arg), r = await call('POST', '/Playlists', null, { Name: String(id || 'LISTA').slice(0, 100), Ids: first.slice(0, 100), UserId: cfg.user, MediaType: 'Audio' });
          const pid = r && (r.Id || r.id);
          for (let i = 100; i < first.length; i += 100) await call('POST', '/Playlists/' + pid + '/Items', { Ids: first.slice(i, i + 100).join(','), UserId: cfg.user });
          return { id: pid };
        }
        if (!ID.test(String(id || ''))) return { error: 'bad id' };
        if (op === 'songs') return await call('GET', '/Playlists/' + id + '/Items', { UserId: cfg.user, Fields: 'MediaSources', EnableImages: 'false' }, null, cfg.token, 60000);
        if (op === 'add') { const a = ids(arg); for (let i = 0; i < a.length; i += 100) await call('POST', '/Playlists/' + id + '/Items', { Ids: a.slice(i, i + 100).join(','), UserId: cfg.user }); return { ok: true }; }
        if (op === 'remove') { await call('DELETE', '/Playlists/' + id + '/Items', { EntryIds: ids(arg).join(',') }); return { ok: true }; }
        if (op === 'delete') { await call('DELETE', '/Items/' + id); return { ok: true }; }
        if (op === 'place') {                                      // read, change this list's, write back whole
          const r = (await call('GET', prefs, who)) || {}, place = String(arg || '').slice(0, 300);
          r.Id = r.Id || 'deck90'; r.Client = 'deck90'; r.CustomPrefs = Object.assign({}, r.CustomPrefs, { ['list:' + id]: place });
          await call('POST', prefs, who, r);
          return { ok: true };
        }
        return { error: 'bad op' };
      } catch (e) {
        log('jellyfin: lists ' + op + ' failed: ' + e.message);
        return { error: e.code === 401 ? 'signed out' : e.message };
      }
    },
    // where a song's sound comes from: the file as it is (static) when Chromium plays its codec, or made FLAC
    // by the server when it doesn't (ALAC, WMA, APE, DSD…). 7.10.32: the token as ApiKey (an <audio> sends no
    // header): Jellyfin 12 turns the old api_key off, and X-Emby-Authorization with it (the requests send only
    // Authorization now)
    stream(id, playable) {
      if (!cfg.token || !ID.test(String(id || ''))) return '';
      const base = cfg.server + '/Audio/' + id;
      return playable ? base + '/stream?static=true&ApiKey=' + cfg.token
        : base + '/stream.flac?AudioCodec=flac&ApiKey=' + cfg.token;
    },
    // 7.10.44, RIP: the music libraries' folders this computer can write to (Jellyfin on this PC, or its folders
    // shared on the network); Jellyfin shows them only to an administrator, else none
    async musicFolders() {
      if (!cfg.token || !cfg.user) return [];
      try {
        const v = await call('GET', '/Library/VirtualFolders', null, null, cfg.token, 10000);
        const out = [];
        for (const f of Array.isArray(v) ? v : []) {
          if (f.CollectionType !== 'music') continue;
          for (const p of f.Locations || []) {
            try { if (fs.statSync(p).isDirectory()) { fs.accessSync(p, fs.constants.W_OK); out.push({ name: f.Name, path: p }); } } catch (_) {}
          }
        }
        return out;
      } catch (e) { log('jellyfin: music folders: ' + e.message); return []; }
    },
    // and the library looked over again, so a disc just ripped shows up in the DM-90
    async refresh() {
      if (!cfg.token) return false;
      try { await call('POST', '/Library/Refresh', null, null, cfg.token, 10000); return true; } catch (e) { log('jellyfin: refresh: ' + e.message); return false; }
    },
  };
}

module.exports = { createJellyfin };
