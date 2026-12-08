'use strict';
// ── LAST.FM (7.10.10) and LISTENBRAINZ (7.10.48): what Deck 90's own sources play goes to the person's profile ──
// The radio (a song the station names as "Artist - Song", or "Song - Artist": 7.10.28 asks Last.fm which), the CD (a disc MusicBrainz knows) and the DM-90: "now
// playing" once a song has played 5 s, and a scrobble when it ends having been heard more than half (or 4 minutes;
// a radio song, whose length isn't known, 90 s). What the PC plays isn't sent: Spotify and the other players
// scrobble their own. The main process (electron/lastfm.js) keeps the key and the session and talks to Last.fm.
let lfmState = { hasKey: false, signedIn: false, user: '', waiting: false, sent: 0, queued: 0 }, lfmCur = null;
const lfmEl = id => document.getElementById(id);
async function lfmStatus() {
  if (!window.lastfm) return lfmState;
  lfmState = (await window.lastfm.status().catch(() => null)) || lfmState;
  const b = lfmEl('lfmBtn'); if (b) { b.textContent = lfmState.signedIn ? lfmState.user.toUpperCase() : 'CONECTAR'; b.classList.toggle('on', lfmState.signedIn); }
  return lfmState;
}
lfmStatus();
// 7.10.48: ListenBrainz, beside Last.fm or instead of it (electron/listenbrainz.js): the same songs, at the same moments
let lbzState = { signedIn: false, user: '', sent: 0, queued: 0 };
async function lbzStatus() {
  if (!window.listenbrainz) return lbzState;
  lbzState = (await window.listenbrainz.status().catch(() => null)) || lbzState;
  const b = lfmEl('lbzBtn'); if (b) { b.textContent = lbzState.signedIn ? lbzState.user.toUpperCase() : 'CONECTAR'; b.classList.toggle('on', lbzState.signedIn); }
  return lbzState;
}
lbzStatus();
const lfmAny = () => !!(lfmState.signedIn || lbzState.signedIn);
// where a song goes: Last.fm and/or ListenBrainz, whichever is connected
function lfmSend(what, t) {
  if (lfmState.signedIn && window.lastfm) window.lastfm[what](t);
  if (lbzState.signedIn && window.listenbrainz) window.listenbrainz[what](t).then(() => { if (what === 'scrobble') lbzState.sent++; }).catch(() => {});
}
const lfmWhere = () => [lfmState.signedIn && 'Last.fm', lbzState.signedIn && 'ListenBrainz'].filter(Boolean).join(' y ');
// the song a source plays, as Last.fm wants it (artist and title), or null
function lfmSong(src, info) {
  if (!src || !info) return null;
  if (src.name === 'radio') {
    const m = /^(.+?)\s+-\s+(.+)$/.exec(typeof radioSong === 'function' ? radioSong() : '');
    if (!m) return null;
    const station = typeof radioNow !== 'undefined' && radioNow ? radioNow.name : '', fold = lfmFold;
    // 7.10.28: the station talking about itself ("Absolute Radio - The Home of Classic Rock"): not a song
    if (station && [m[1], m[2]].some(p => fold(p) === fold(station) || (fold(station).length > 5 && fold(p).includes(fold(station))))) return null;
    return { artist: m[1].trim(), title: m[2].trim(), album: '', dur: 0, station };
  }
  if (!info.artist || !info.title) return null;
  return { artist: String(info.artist).split(/,\s*/)[0], title: info.title, album: info.album === 'Audio CD' ? '' : info.album || '', dur: info.dur || 0 };
}
const lfmFold = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// 7.10.28: a radio's song, the right way round. Most stations send "Artist - Song", some "Song - Artist" (Absolute
// Radio): Last.fm says which of the two it knows (how many listeners each way), and each station's answers are
// kept, so a song Last.fm doesn't know goes the way its station usually sends them
let lfmStations = store.read('deck90-lfm-stations', {});
if (!lfmStations || typeof lfmStations !== 'object' || Array.isArray(lfmStations)) lfmStations = {};
function lfmStationWay(name) { const t = lfmStations[lfmFold(name)]; return t && t.flip >= 2 && t.flip > t.as * 2 ? 'flip' : 'as'; }
async function lfmOrder(c) {
  let r = null;
  try { r = window.lastfm && window.lastfm.order ? await window.lastfm.order(c.artist, c.title) : null; } catch (_) {}
  if (lfmCur !== c) return;
  let flip;
  if (r && (r.as > 0 || r.flip > 0)) {
    flip = r.flip > Math.max(r.as * 3, 10);
    if (c.station) {
      const k = lfmFold(c.station), t = lfmStations[k] || { as: 0, flip: 0 };
      if (flip) t.flip++; else if (r.as > Math.max(r.flip * 3, 10)) t.as++;
      t.as = Math.min(t.as, 50); t.flip = Math.min(t.flip, 50); lfmStations[k] = t;
      const keys = Object.keys(lfmStations); if (keys.length > 300) delete lfmStations[keys[0]];
      store.write('deck90-lfm-stations', lfmStations);
    }
  } else flip = c.station ? lfmStationWay(c.station) === 'flip' : false;
  if (flip) [c.artist, c.title] = [c.title, c.artist];
  c.order = 'done';
}
const lfmEnough = c => c.dur > 30 ? c.heard >= Math.min(c.dur / 2, 240) : c.dur === 0 && c.heard >= 90;
function lfmEnd(c) {
  if (!c || !lfmEnough(c) || c.order === 'asking') return;
  lfmSend('scrobble', { artist: c.artist, title: c.title, album: c.album, dur: c.dur, at: c.at });
  if (lfmState.signedIn) lfmState.sent++;
  lfmSentAt = Date.now();
}
// 7.10.11: SCROBBLING in the header, by SIG: shown while connected, lit while the song playing goes to Last.fm, a
// green flash when one was scrobbled
let lfmSentAt = 0;
function lfmLed() {
  const g = lfmEl('lfmGroup'), led = lfmEl('ledLfm'); if (!g) return;
  const any = lfmAny(), on = !!(any && lfmCur && lfmCur.told), sent = Date.now() - lfmSentAt < 1500, where = lfmWhere();
  g.classList.toggle('show', any); g.classList.toggle('on', on || sent);
  led.classList.toggle('on', on && !sent); led.classList.toggle('sent', sent);
  g.title = !any ? '' : sent ? where + ': anotado' : on ? where + ': ' + lfmCur.artist + ' – ' + lfmCur.title + (lfmEnough(lfmCur) ? ' (se anota al terminar)' : '')
    : [lfmState.signedIn && 'Last.fm: ' + lfmState.user, lbzState.signedIn && 'ListenBrainz: ' + lbzState.user].filter(Boolean).join(' · ') + ' (anota la radio, el CD y el DM-90)';
}
function lfmTick() {
  if (!lfmAny() || !(window.lastfm || window.listenbrainz)) { lfmCur = null; return; }
  const src = typeof npSourceNow !== 'undefined' ? npSourceNow : null, now = Date.now();
  let info = null; try { info = src && src.info(); } catch (_) {}
  const song = lfmSong(src, info), key = song ? src.name + '|' + song.artist + '|' + song.title : '';
  // 7.10.13: the same song from the start again (REPEAT one, or played twice): a new listen
  if (lfmCur && key === lfmCur.key && info && info.dur > 0 && lfmCur.pos - (info.pos || 0) > 20) { lfmEnd(lfmCur); lfmCur = null; }
  if (lfmCur && key !== lfmCur.key) {
    if (!key && now - lfmCur.seen < 15000) return;               // a moment with nothing (a radio reconnecting): the same song
    lfmEnd(lfmCur); lfmCur = null;
  }
  if (!song) return;
  if (!lfmCur) {
    lfmCur = Object.assign({ key, at: now / 1000, heard: 0, seen: now, told: false }, song);
    if (src.name === 'radio') { lfmCur.order = 'asking'; lfmOrder(lfmCur); }   // 7.10.28: which way round
  }
  if (info.status === 'Playing') lfmCur.heard += Math.min(2, (now - lfmCur.seen) / 1000);
  lfmCur.seen = now; lfmCur.pos = info.pos || 0;
  if (lfmCur.order === 'asking' && lfmCur.heard >= 20) { lfmCur.order = 'done'; if (lfmCur.station && lfmStationWay(lfmCur.station) === 'flip') [lfmCur.artist, lfmCur.title] = [lfmCur.title, lfmCur.artist]; }   // no answer: the station's way
  if (!lfmCur.told && lfmCur.order !== 'asking' && info.status === 'Playing' && lfmCur.heard >= 5) { lfmCur.told = true; lfmSend('nowPlaying', { artist: lfmCur.artist, title: lfmCur.title, album: lfmCur.album, dur: lfmCur.dur }); }
}
setInterval(() => { lfmTick(); lfmLed(); }, 1000);
window.addEventListener('beforeunload', () => { if (lfmCur) lfmEnd(lfmCur); });

// ── its dialog (⚙ → EXTRAS → LAST.FM) ──
async function lfmSetup(on) {
  lfmEl('lfmSetup').classList.toggle('show', on);
  if (!on) return;
  await lfmStatus();
  lfmShow('');
  setTimeout(() => (lfmState.hasKey ? lfmEl('lfmGo') : lfmEl('lfmKey')).focus(), 50);
}
function lfmShow(msg) {
  const s = lfmState;
  lfmEl('lfmState').innerHTML = !window.lastfm ? 'Last.fm anda en el programa instalado'
    : s.signedIn ? 'Conectado como <b>' + s.user.replace(/[<>&]/g, '') + '</b> · ' + s.sent.toLocaleString('es-AR') + ' temas anotados' + (s.queued ? ' · ' + s.queued + ' esperando internet' : '')
    : s.waiting ? 'Falta autorizar a Deck 90 en la página de Last.fm' : 'Sin conectar';
  lfmEl('lfmKeys').style.display = s.signedIn ? 'none' : '';
  lfmEl('lfmGo').style.display = s.signedIn ? 'none' : '';
  lfmEl('lfmGo').textContent = s.hasKey && !lfmEl('lfmKey').value ? 'CONECTAR (CON LA KEY GUARDADA)' : 'CONECTAR';
  lfmEl('lfmDone').style.display = !s.signedIn && s.waiting ? '' : 'none';
  lfmEl('lfmOut').style.display = s.signedIn ? '' : 'none';
  lfmEl('lfmMsg').textContent = msg || '';
}
async function lfmBegin() {
  if (!window.lastfm) return;
  lfmShow('Pidiendo permiso a Last.fm…');
  const r = await window.lastfm.begin(lfmEl('lfmKey').value, lfmEl('lfmSecret').value).catch(e => ({ error: e.message }));
  lfmEl('lfmSecret').value = '';
  await lfmStatus();
  if (!r || r.error) { lfmShow('⚠ ' + (r && r.error || 'No pude conectar')); return; }
  lfmEl('lfmKey').value = '';
  lfmShow('Se abrió Last.fm en el navegador: tocá YES, ALLOW ACCESS y después LISTO acá.');
}
async function lfmFinish() {
  lfmShow('Confirmando con Last.fm…');
  const r = await window.lastfm.finish().catch(e => ({ error: e.message }));
  await lfmStatus();
  if (!r || r.error) { lfmShow('⚠ ' + (r && r.error || 'No pude confirmar')); return; }
  lfmShow('');
  toast('LAST.FM · <span>conectado</span> como ' + String(r.user).replace(/[<>&]/g, ''), 2200);
}
lfmEl('lfmGo').addEventListener('click', lfmBegin);
lfmEl('lfmDone').addEventListener('click', lfmFinish);
lfmEl('lfmOut').addEventListener('click', async () => { await window.lastfm.signOut(); await lfmStatus(); if (!lfmAny()) lfmCur = null; lfmShow(''); toast('LAST.FM · <span>desconectado</span>', 1600); });
lfmEl('lfmClose').addEventListener('click', () => lfmSetup(false));
lfmEl('lfmSetup').addEventListener('click', e => { if (e.target.id === 'lfmSetup') lfmSetup(false); });
lfmEl('lfmSetup').addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape') { e.preventDefault(); lfmSetup(false); }
  else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); lfmBegin(); }
});

// ── ListenBrainz's dialog (⚙ → EXTRAS → LISTENBRAINZ), 7.10.48: the person's token, pasted once ──
async function lbzSetup(on) {
  lfmEl('lbzSetup').classList.toggle('show', on);
  if (!on) return;
  await lbzStatus();
  lbzShow('');
  if (!lbzState.signedIn) setTimeout(() => lfmEl('lbzToken').focus(), 50);
}
function lbzShow(msg) {
  const s = lbzState;
  lfmEl('lbzState').innerHTML = !window.listenbrainz ? 'ListenBrainz anda en el programa instalado'
    : s.signedIn ? 'Conectado como <b>' + s.user.replace(/[<>&]/g, '') + '</b> · ' + s.sent.toLocaleString('es-AR') + ' temas anotados' + (s.queued ? ' · ' + s.queued + ' esperando internet' : '')
    : 'Sin conectar';
  lfmEl('lbzKeys').style.display = s.signedIn ? 'none' : '';
  lfmEl('lbzGo').style.display = s.signedIn ? 'none' : '';
  lfmEl('lbzOut').style.display = s.signedIn ? '' : 'none';
  lfmEl('lbzMsg').textContent = msg || '';
}
async function lbzConnect() {
  if (!window.listenbrainz) return;
  lbzShow('Preguntando a ListenBrainz…');
  const r = await window.listenbrainz.connect(lfmEl('lbzToken').value).catch(e => ({ error: e.message }));
  lfmEl('lbzToken').value = '';
  await lbzStatus();
  if (!r || r.error) { lbzShow('⚠ ' + (r && r.error || 'No pude conectar')); return; }
  lbzShow('');
  toast('LISTENBRAINZ · <span>conectado</span> como ' + String(r.user).replace(/[<>&]/g, ''), 2200);
}
lfmEl('lbzGo').addEventListener('click', lbzConnect);
lfmEl('lbzOut').addEventListener('click', async () => { await window.listenbrainz.signOut(); await lbzStatus(); if (!lfmAny()) lfmCur = null; lbzShow(''); toast('LISTENBRAINZ · <span>desconectado</span>', 1600); });
lfmEl('lbzClose').addEventListener('click', () => lbzSetup(false));
lfmEl('lbzSetup').addEventListener('click', e => { if (e.target.id === 'lbzSetup') lbzSetup(false); });
lfmEl('lbzSetup').addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape') { e.preventDefault(); lbzSetup(false); }
  else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); lbzConnect(); }
});
