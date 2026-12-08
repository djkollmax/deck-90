// The main process's own pieces, without the program (7.10.16): settings files written whole and kept aside when
// broken, Last.fm's queue sent once even when a song ends mid-send, the phone server answering only local devices.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readJson, writeJson } = require('../electron/jsonfile.js');
const { createLastfm } = require('../electron/lastfm.js');
const { createListenbrainz } = require('../electron/listenbrainz.js');
const { localAddress } = require('../electron/remote.js');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deck90-main-'));

test('a settings file: written whole, a broken one kept as .bad and read as empty', () => {
  const f = path.join(dir, 'a.json');
  assert.deepEqual(readJson(f), {}, 'not there yet');
  writeJson(f, { x: 1 });
  assert.deepEqual(readJson(f), { x: 1 });
  assert.equal(fs.existsSync(f + '.tmp'), false, 'no .tmp left');
  fs.writeFileSync(f, '{"x": 1, "que');                          // what a power cut mid-write used to leave
  const said = [];
  assert.deepEqual(readJson(f, m => said.push(m)), {});
  assert.equal(fs.existsSync(f + '.bad'), true, 'kept aside');
  assert.match(said[0], /unreadable/);
});

test('Last.fm: a song ending while the queue is being sent waits; nothing sent twice, nothing lost', async () => {
  const sent = [];
  let release;
  const net = { fetch: async (url, o) => {
    const p = new URLSearchParams(o.body || url.split('?')[1]);
    if (p.get('method') !== 'track.scrobble') return { ok: true, json: async () => ({}) };
    const tracks = [...p.keys()].filter(k => /^track\[\d+\]$/.test(k)).map(k => p.get(k));
    if (!release) await new Promise(r => { release = r; });        // the first send is slow
    sent.push(tracks);
    return { ok: true, json: async () => ({ scrobbles: {} }) };
  } };
  const d = fs.mkdtempSync(path.join(dir, 'lfm-'));
  // 60 waiting from when the network was down, and a session
  const queue = Array.from({ length: 60 }, (_, i) => ({ artist: 'A', track: 'T' + i, timestamp: 1e9 + i }));
  fs.writeFileSync(path.join(d, 'lastfm.json'), JSON.stringify({ key: 'k'.repeat(32), secret: 's'.repeat(32), session: 'x', queue }));
  const lfm = createLastfm({ net, dir: d, log: () => {}, open: () => {} });
  const one = lfm.scrobble({ artist: 'A', title: 'T60', at: 1e9 + 60 });
  await new Promise(r => setTimeout(r, 20));
  const two = lfm.scrobble({ artist: 'A', title: 'T61', at: 1e9 + 61 });   // a song ends mid-send
  await new Promise(r => setTimeout(r, 20));
  release();
  await Promise.all([one, two]);
  const all = sent.flat();
  assert.equal(all.length, 62, 'every one sent');
  assert.equal(new Set(all).size, 62, 'none twice');
  assert.equal(lfm.status().queued, 0);
  assert.equal(lfm.status().sent, 62);
});

// 7.10.47: Last.fm asks a Pro account for track.getInfo now: MusicBrainz says which way round a radio's "A - B" goes,
// and Last.fm isn't asked again that day
test('which way round a song goes: MusicBrainz when Last.fm asks for Pro', async () => {
  const asked = [];
  const net = { fetch: async url => {
    asked.push(url);
    if (url.includes('audioscrobbler')) return { ok: false, status: 403, json: async () => ({ error: 26, message: 'Pro Required - The owner of this API key must have an active Pro subscription to call this method' }) };
    const q = new URL(url).searchParams.get('query');
    assert.match(String(new URL(url).searchParams.get('fmt')), /json/);
    return { ok: true, json: async () => ({ count: q === 'artist:"Lullaby" AND recording:"The Cure"' ? 0 : q === 'artist:"The Cure" AND recording:"Lullaby"' ? 164 : 0 }) };
  } };
  const d = fs.mkdtempSync(path.join(dir, 'lfm-'));
  fs.writeFileSync(path.join(d, 'lastfm.json'), JSON.stringify({ key: 'k'.repeat(32), secret: 's'.repeat(32), session: 'x', queue: [] }));
  const lines = [];
  const lfm = createLastfm({ net, dir: d, log: l => lines.push(l), open: () => {}, gap: 0 });
  assert.deepEqual(await lfm.order('Lullaby', 'The Cure'), { as: 0, flip: 16400 }, 'sent the other way round: flipped');
  assert.ok(lines.some(l => /needs a Last.fm Pro account/.test(l)));
  const lastfmAsks = asked.filter(u => u.includes('audioscrobbler')).length;
  assert.deepEqual(await lfm.order('The Cure', 'Lullaby'), { as: 16400, flip: 0 });
  assert.equal(asked.filter(u => u.includes('audioscrobbler')).length, lastfmAsks, 'Last.fm not asked again that day');
});

test('the phone server answers the home network and this PC, nobody else', () => {
  for (const a of ['127.0.0.1', '::1', '::ffff:192.168.0.20', '10.1.2.3', '172.20.0.5', '169.254.3.4', '100.101.102.103', 'fd12:3456::1', 'fe80::1'])
    assert.equal(localAddress(a), true, a);
  for (const a of ['8.8.8.8', '::ffff:181.45.3.2', '172.32.0.1', '100.128.0.1', '2800:810::1', '', undefined])
    assert.equal(localAddress(a), false, String(a));
});

// 7.10.18: the secrets sealed with the system's protection (main.js gives Electron's safeStorage; here a stand-in)
const seal = { close: t => Buffer.from('S:' + t).toString('base64'), open: b => { const t = Buffer.from(b, 'base64').toString(); if (!t.startsWith('S:')) throw new Error('not ours'); return t.slice(2); } };
test('secrets: a file from before is sealed, read back open, and nothing in the open is left in it', () => {
  const f = path.join(dir, 'secrets.json'), lock = { keys: ['token', 'secret'], seal };
  fs.writeFileSync(f, JSON.stringify({ server: 'http://x', token: 'tok-123', secret: 'shh' }));   // as 7.10.17 left it
  const v = readJson(f, null, lock);
  assert.equal(v.plain, true, 'it says it was in the open');
  writeJson(f, v, lock);
  const text = fs.readFileSync(f, 'utf8');
  assert.ok(!text.includes('tok-123') && !text.includes('shh'), text);
  assert.match(text, /"sealed":/);
  const w = readJson(f, null, lock);
  assert.deepEqual([w.server, w.token, w.secret, w.plain], ['http://x', 'tok-123', 'shh', false]);
  delete w.token; writeJson(f, w, lock);                          // signed out: the sealed token goes too
  assert.equal(readJson(f, null, lock).token, undefined);
  // no seal on this PC (no keyring): the sealed value stays as it is, unread, and is written back untouched
  const x = readJson(f, null, { keys: lock.keys, seal: null });
  assert.equal(x.secret, undefined); writeJson(f, x, { keys: lock.keys, seal: null });
  assert.equal(readJson(f, null, lock).secret, 'shh');
  // sealed by another user or PC: not opened, said, and the rest still read
  fs.writeFileSync(f, JSON.stringify({ server: 'http://x', sealed: { token: Buffer.from('X:zzz').toString('base64') } }));
  const said = [], y = readJson(f, m => said.push(m), lock);
  assert.deepEqual([y.server, y.token], ['http://x', undefined]); assert.match(said[0], /could not be opened/);
});

test('Last.fm keeps its key, secret and session sealed', async () => {
  const d = fs.mkdtempSync(path.join(dir, 'lfm2-'));
  fs.writeFileSync(path.join(d, 'lastfm.json'), JSON.stringify({ key: 'k'.repeat(32), secret: 's'.repeat(32), session: 'sess-1', user: 'damian', queue: [] }));
  const lfm = createLastfm({ net: { fetch: async () => ({ ok: true, json: async () => ({}) }) }, dir: d, log: () => {}, open: () => {}, seal });
  const text = fs.readFileSync(path.join(d, 'lastfm.json'), 'utf8');
  assert.ok(!/k{32}|s{32}|sess-1/.test(text), 'sealed at once: ' + text);
  assert.deepEqual([lfm.status().hasKey, lfm.status().signedIn, lfm.status().user], [true, true, 'damian']);
});

// 7.10.48: ListenBrainz: the token checked and kept, playing now, listens that wait for the internet and go together,
// and a token ListenBrainz stops taking signs out without losing the listens
test('ListenBrainz: the token, playing now, listens kept while offline and sent together', async () => {
  const asked = []; let online = true, valid = true;
  const net = { fetch: async (url, o) => {
    asked.push({ url, auth: o.headers.Authorization, body: o.body ? JSON.parse(o.body) : null });
    if (!online) throw new Error('offline');
    if (!valid) return { ok: false, status: 401, json: async () => ({ code: 401, error: 'Invalid authorization token.' }) };
    if (url.endsWith('validate-token')) return { ok: true, json: async () => ({ valid: true, user_name: 'damian' }) };
    return { ok: true, json: async () => ({ status: 'ok' }) };
  } };
  const d = fs.mkdtempSync(path.join(dir, 'lbz-'));
  const tok = '0123abcd-4567-89ab-cdef-0123456789ab';
  const lbz = createListenbrainz({ net, dir: d, log: () => {}, version: '7.10.48' });
  assert.match((await lbz.connect('no es un token')).error, /36 letras/);
  assert.deepEqual(await lbz.connect(tok), { ok: true, user: 'damian' });
  assert.equal(asked.at(-1).auth, 'Token ' + tok);
  assert.deepEqual(lbz.status(), { signedIn: true, user: 'damian', sent: 0, queued: 0 });
  await lbz.nowPlaying({ artist: 'Soda Stereo', title: 'Persiana americana', album: 'Signos', dur: 290 });
  const now = asked.at(-1).body;
  assert.equal(now.listen_type, 'playing_now');
  assert.deepEqual(now.payload[0].track_metadata, { artist_name: 'Soda Stereo', track_name: 'Persiana americana', release_name: 'Signos',
    additional_info: { media_player: 'Deck 90', submission_client: 'Deck 90', submission_client_version: '7.10.48', duration_ms: 290000 } });
  online = false;
  await lbz.scrobble({ artist: 'A', title: 'Uno', at: 1.7e9 });
  await lbz.scrobble({ artist: 'A', title: 'Dos', at: 1.7e9 + 200 });
  assert.equal(lbz.status().queued, 2, 'kept while offline');
  online = true;
  await lbz.scrobble({ artist: 'A', title: 'Tres', at: 1.7e9 + 400 });
  const sent = asked.at(-1).body;
  assert.equal(sent.listen_type, 'import');
  assert.deepEqual(sent.payload.map(l => [l.track_metadata.track_name, l.listened_at]), [['Uno', 1.7e9], ['Dos', 1.7e9 + 200], ['Tres', 1.7e9 + 400]]);
  assert.deepEqual([lbz.status().queued, lbz.status().sent], [0, 3]);
  assert.equal(fs.readFileSync(path.join(d, 'listenbrainz.json'), 'utf8').includes(tok), true, 'kept (no seal in a test)');
  valid = false;
  await lbz.scrobble({ artist: 'A', title: 'Cuatro', at: 1.7e9 + 600 });
  assert.deepEqual([lbz.status().signedIn, lbz.status().queued], [false, 1], 'signed out, the listen kept for a new token');
});

test('which way round a song goes: MusicBrainz with no Last.fm key at all (ListenBrainz alone)', async () => {
  const asked = [];
  const net = { fetch: async url => { asked.push(url); const q = decodeURIComponent(url); return { ok: true, json: async () => ({ count: /artist:"Song"/.test(q) ? 0 : 7 }) }; } };
  const d = fs.mkdtempSync(path.join(dir, 'lfm-'));
  const lfm = createLastfm({ net, dir: d, log: () => {}, open: () => {}, gap: 0 });
  assert.deepEqual(await lfm.order('Artist', 'Song'), { as: 700, flip: 0 });
  assert.ok(asked.every(u => u.includes('musicbrainz.org')));
});
