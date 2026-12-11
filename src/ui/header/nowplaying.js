'use strict';
// ── Now playing (from Windows' media sessions, via the program's bridge) ──
let np = null, npKey = '', trackStart = 0;
let npGone = null, npGoneT = 0;     // the track of a player that just disappeared (see below)
const trackHistory = [];
// Trust the sound as much as the player: if there is real audio, the tape is running, even when the
// player reports "Paused" (Spotless' alpha doesn't always update Windows when playback resumes).
let lastAudible = 0;
function audible(){ return performance.now() - lastAudible < 1500; }
function npPlaying(){ return np ? (np.status === 'Playing' || audible()) : audible(); }
function npPosition(now){
  if (!np || !isFinite(np.pos)) return 0;
  let p = np.pos;
  if (np.status === 'Playing' && np.at) p += Math.max(0, (Date.now() - np.at) / 1000);
  return np.dur > 0 ? Math.min(p, np.dur) : p;
}
function short(t, n){ t = t || ''; return t.length > n ? t.slice(0, n - 1) + '…' : t; }
function onNowPlaying(info){
  if (info.ready) return;
  const box = el('np');
  if (info.none || !(info.title || info.artist)) {
    // Windows sometimes drops the player's session for a moment: wait 10 s before calling the track over.
    if (np) {
      npGone = np; clearTimeout(npGoneT);
      npGoneT = setTimeout(() => { if (npGone && typeof historyFinalize === 'function') historyFinalize('player gone', npGone); npGone = null; npKey = ''; }, 10000);
    }
    np = null; box.classList.remove('on'); return;
  }
  const key = (info.app || '') + '|' + info.title + '|' + info.artist;
  const sameTrack = key === npKey;                       // before npKey moves on: a new track starts from its own info
  if (npGone) {                                          // back from a gap: same track carries on, another one closes it
    clearTimeout(npGoneT);
    if (key !== npKey) {
      if (typeof historyFinalize === 'function') historyFinalize('next track', npGone);
      if (npGone.title) trackHistory.unshift(npGone);    // it was the track before this one, for deck B
    }
    npGone = null;
  }
  // the same track started over ("repeat one", or back to its start after a good while): a new play
  const replay = sameTrack && np && np.dur > 0 && isFinite(info.pos) && info.pos < 5 && npPosition() > 30;
  if (key !== npKey || replay) {                         // a new track
    if (np && typeof historyFinalize === 'function') historyFinalize('next track');   // the one that just ended, with its own numbers
    if (np && np.title) trackHistory.unshift(np);
    trackHistory.length = Math.min(trackHistory.length, 5);
    npKey = key; trackStart = performance.now(); measureN++;
    gateBlocks = []; lraReset(trackStart); resetTrackPeaks();   // integrated loudness, LRA and peak maxima are per track
    if (typeof historyReset === 'function') historyReset();
    decks[0].title = short(info.artist ? info.artist + ' – ' + info.title : info.title, 34);
    decks[0].counter = 0;
    const prev = trackHistory[0];
    decks[1].title = prev ? short('antes: ' + (prev.artist ? prev.artist + ' – ' : '') + prev.title, 34) : short(info.album || 'LATE NIGHT DUB', 34);
    el('npCover').classList.remove('on');              // the new track's cover (if any) comes in this same message
    if (!info.cover && el('npBig')) npBigShow(false);
  }
  if (info.cover) { el('npCover').src = info.cover; el('npCover').classList.add('on'); }
  np = Object.assign({}, np && sameTrack ? np : {}, info);
  el('npTitle').textContent = info.title || '';
  el('npArtist').textContent = [info.artist, info.album].filter(Boolean).join(' · ');
  box.classList.add('on');
  box.classList.toggle('paused', info.status !== 'Playing' && !audible());
  document.title = info.title ? (info.artist ? info.artist + ' – ' : '') + info.title + ' · Deck 90' : 'Deck 90';
  if (el('npBig') && el('npBig').classList.contains('on')) npBigFill();
}
// 7.10.25: the cover big, under the header: while the mouse is on it, or touched (touched again, or anywhere, it goes)
function npBigFill() {
  if (!np || !np.cover) return npBigShow(false);
  if (el('npBigImg').getAttribute('src') !== np.cover) el('npBigImg').src = np.cover;
  el('npBigTitle').textContent = np.title || '';
  el('npBigArtist').textContent = np.artist || '';
  el('npBigAlbum').textContent = [np.record || np.album, np.year].filter(Boolean).join(' · ');   // 7.10.49: the radio's song: its record
  el('npBigQuality').textContent = np.quality || '';
}
function npBigShow(on, pinned) {
  const b = el('npBig');
  if (on && !(np && np.cover && el('npCover').classList.contains('on'))) on = false;
  if (on) {
    npBigFill();
    const r = el('npCover').getBoundingClientRect(), w = b.offsetWidth || 540;
    b.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left - 12)) + 'px';
    b.style.top = (r.bottom + 10) + 'px';
  }
  b.classList.toggle('on', !!on); b.classList.toggle('pinned', !!(on && pinned));
}
if (document.getElementById('npBig')) {                            // the phone's page shares this file, without them
  const c = el('npCover');
  document.body.append(el('npBig'));                                // over everything (the rack's units have stacking of their own)
  let t = 0;
  c.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => npBigShow(true, el('npBig').classList.contains('pinned')), 120); });
  c.addEventListener('mouseleave', () => { clearTimeout(t); if (!el('npBig').classList.contains('pinned')) npBigShow(false); });
  c.addEventListener('click', e => { e.stopPropagation(); clearTimeout(t); const b = el('npBig'); npBigShow(!b.classList.contains('pinned'), true); });
  el('npBig').addEventListener('click', () => npBigShow(false));
  document.addEventListener('pointerdown', e => { if (el('npBig').classList.contains('pinned') && !e.target.closest('#npCover, #npBig')) npBigShow(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && el('npBig').classList.contains('on')) npBigShow(false); }, true);
}
// The player can speak before the page has finished loading its scripts (guard lives in loop.js, further
// down): what comes that early waits for the page's load and is handled then.
let npEarly = null;
// 7.10.4: a source of the program's own (the DM-90) takes the header while it plays or waits paused; what the
// PC's player says meanwhile is kept, and shown again when it ends
let npOverride = null, npPc = null;
function npOverrideSet(info, changed) {
  npOverride = info;
  if (info) { if (typeof guard === 'function') guard('nowPlaying', () => onNowPlaying(info)); }
  else if (changed && typeof guard === 'function') guard('nowPlaying', () => onNowPlaying(npPc || { none: true }));
}
if (window.nowPlaying) window.nowPlaying.on(info => {
  if (!info.ready) npPc = info;
  if (npOverride && !info.ready) return;
  if (typeof guard !== 'function') { npEarly = info; return; }
  guard('nowPlaying', () => onNowPlaying(info));
});
// 7.10.7: Deck 90's own sources (the DM-90, the DC-90, the radio) register here: info() says what plays (null when
// nothing), cmd(c) takes 'play', 'pause', 'toggle', 'prev' and 'next'. One playing wins (the first registered if
// several), else one waiting paused; it gets the header, the history, the deck's keys and the keyboard's media keys
const npSources = [];
let npSourceNow = null, npSourceKey = '', npSourceFull = '', npSourceN = 0;
function npSource(name, info, cmd) { npSources.push({ name, info, cmd }); }
function npSourcesTick() {
  let pick = null, info = null;
  for (const want of ['Playing', 'Paused']) {
    for (const s of npSources) { let i = null; try { i = s.info(); } catch (_) {} if (i && i.status === want) { pick = s; info = i; break; } }
    if (pick) break;
  }
  const key = pick ? pick.name + '|' + info.title + '|' + info.artist + '|' + info.status + '|' + (info.cover || '').length : '', changed = key !== npSourceKey;   // 7.10.49: a cover that comes later
  if (!changed && !pick) return;
  const was = npSourceNow;
  npSourceNow = pick; npSourceKey = key;
  // 7.10.16: the header is told again only when something in it changed (or every 5 s, to keep the time in step): every
  // second it was rewritten whole, and the clock beside it laid out again
  const full = info ? JSON.stringify(Object.assign({}, info, { pos: 0, at: 0 })) : '';
  if (changed || full !== npSourceFull || ++npSourceN % 5 === 0) { npSourceFull = full; npOverrideSet(info, changed); }
  if (!('mediaSession' in navigator) || (!changed && was === pick)) return;
  try {
    if (pick) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: info.title || '', artist: info.artist || '', album: info.album || '',
        artwork: info.cover ? [{ src: info.cover, sizes: '600x600' }] : [] });   // 7.10.49: on Windows' media overlay too
      navigator.mediaSession.playbackState = info.status === 'Playing' ? 'playing' : 'paused';
      const go = c => () => { if (npSourceNow) npSourceNow.cmd(c); };
      navigator.mediaSession.setActionHandler('play', go('play'));
      navigator.mediaSession.setActionHandler('pause', go('pause'));
      navigator.mediaSession.setActionHandler('nexttrack', go('next'));
      navigator.mediaSession.setActionHandler('previoustrack', go('prev'));
    } else {
      navigator.mediaSession.metadata = null;
      for (const a of ['play', 'pause', 'nexttrack', 'previoustrack']) navigator.mediaSession.setActionHandler(a, null);
    }
  } catch (_) {}
}
let npSourcesSoon = 0;
const npSourcesLater = () => { if (!npSourcesSoon) npSourcesSoon = setTimeout(() => { npSourcesSoon = 0; npSourcesTick(); }, 50); };
setInterval(npSourcesTick, 1000);
if (typeof deck !== 'undefined' && deck.on) for (const ev of ['music', 'cd', 'radio']) deck.on(ev, npSourcesLater);
// the PC's own player is playing (not one of Deck 90's sources, which take the header while they play)
const npPcPlaying = () => !!(npPc && npPc.status === 'Playing');
window.addEventListener('load', () => { if (npEarly) { const i = npEarly; npEarly = null; guard('nowPlaying', () => onNowPlaying(i)); } });

// Deck keys are live: they drive Spotless (or whatever player Windows reports); 7.10.7: while one of Deck 90's own
// sources plays or waits paused (the DM-90, the DC-90, the radio), they drive that one
function deckCmd(cmd) {
  if (npSourceNow) { npSourceNow.cmd(cmd); return true; }
  if (!window.nowPlaying) { toast('Las teclas manejan Spotless desde el programa (Deck 90.exe).', 3500); return false; }
  window.nowPlaying.cmd(cmd); return true;
}
let deckHits = [];
const deckPressed = {};
const DECK_CMD = { '◀◀': 'prev', '▶': 'play', '■': 'pause', '▶▶': 'next', '❚❚': 'toggle' };
function deckKeyAt(ev){
  const r = cDK.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  return deckHits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
}
cDK.addEventListener('mousemove', ev => { const h = deckKeyAt(ev); cDK.style.cursor = h && (window.nowPlaying || npSourceNow || h.k === '●') ? 'pointer' : 'default'; });
cDK.addEventListener('click', ev => {
  const h = deckKeyAt(ev); if (!h) return;
  if (h.k === '●') { toast('REC · esta casetera solo reproduce 🙂', 2200); return; }
  const cmd = DECK_CMD[h.k];
  if (!cmd || !deckCmd(cmd)) return;
  deckPressed[h.k] = performance.now();
  if (!capture.running) drawDeck(cDK, xDK, false);
});

cTP.addEventListener('mousemove', ev => { cTP.style.cursor = tapeKeyAt(ev) ? 'pointer' : 'default'; });
cTP.addEventListener('click', ev => {
  const h = tapeKeyAt(ev); if (!h) return;
  if (h.local) { deckPressed[h.k] = performance.now(); h.local(); return; }     // the CD-90's own keys (TIME, REPEAT, eject)
  const cmd = DECK_CMD[h.k];
  if (!cmd || !deckCmd(cmd)) return;
  deckPressed[h.k] = performance.now();
});
