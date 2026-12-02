'use strict';
// ═══════════════════════════════════════════════════════════
//  RIP (7.10.44): the DC-90's audio CD copied to FLAC, as Deck 90 for Android does. RIP asks where to (the Jellyfin
//  music folders this PC can write to, or the Desktop), then the main process reads the disc as it is, checks it with
//  AccurateRip and writes Artist/Year - Album/NN - Title.flac with the tags and the cover (electron/cdrip.js). The
//  DC-90's display shows how far it's got; RIP again cancels. Ending in Jellyfin's folder, the library is refreshed
//  and the disc shows up in the DM-90.
// ═══════════════════════════════════════════════════════════
let ripState = { busy: false }, ripShownUntil = 0, ripAsking = null;
const ripModal = document.createElement('div');
ripModal.id = 'ripModal'; ripModal.setAttribute('role', 'dialog'); ripModal.setAttribute('aria-label', 'RIP: el CD a FLAC');
ripModal.innerHTML = '<div class="rip-card"><div class="rip-head">RIP · EL CD A FLAC <button class="rip-x" title="Cancelar (Esc)">✕</button></div>'
  + '<div class="rip-disc"></div><div class="rip-ask">¿Adónde van los temas?</div><div class="rip-places"></div><div class="rip-note"></div>'
  + '<div class="rip-help">Se lee el disco tal cual, se verifica con AccurateRip y queda en FLAC con los nombres y la tapa, en Artista / Año - Disco. RIP de nuevo lo cancela.</div></div>';
document.body.append(ripModal);
const ripOpen = () => ripModal.classList.contains('show');
const ripEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function ripClose() { ripModal.classList.remove('show'); ripAsking = null; }
ripModal.querySelector('.rip-x').addEventListener('click', ripClose);
ripModal.addEventListener('click', e => { if (e.target === ripModal) ripClose(); });
// while it's open it has the keyboard: 1, 2… or ↑ ↓ and Enter choose, Esc closes
window.addEventListener('keydown', e => {
  if (!ripOpen()) return;
  e.stopPropagation();
  const b = [...ripModal.querySelectorAll('.rip-place')], at = b.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); ripClose(); }
  else if (/^[1-9]$/.test(e.key) && b[+e.key - 1]) { e.preventDefault(); b[+e.key - 1].click(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (b[(at + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length] || b[0]).focus(); }
}, true);

// RIP on the DC-90: a disc that's there and has sound; asks where to; RIP while copying cancels
async function ripKey() {
  if (ripState.busy) { window.cdrom.ripStop(); toast('RIP · <span>cancelando</span>…', 1600); return; }
  if (!window.cdrom || !window.cdrom.ripPlaces) return;
  if (!cdInfo || !cdInfo.present) { toast('RIP · <span>no hay disco</span> en la lectora', 2200); return; }
  if (!cdAudioTracks().length) { toast('RIP · <span>este disco no tiene temas de audio</span> (es de archivos)', 2600); return; }
  const names = cdNames && cdNames.tracks ? cdNames : null;
  const r = await window.cdrom.ripPlaces(names && names.id || '');
  if (!r || r.error === 'windows') { toast('RIP · <span>se usa desde el programa en Windows</span>', 2600); return; }
  const tr = cdAudioTracks();
  ripModal.querySelector('.rip-disc').innerHTML = names
    ? '<b>' + ripEsc(names.artist) + '</b> · ' + ripEsc(names.album) + (names.year ? ' (' + ripEsc(names.year) + ')' : '') + ' · ' + tr.length + ' temas'
    : '<b>CD de audio</b> · ' + tr.length + ' temas';
  const note = [];
  if (r.ripped) note.push('Este disco ya lo ripeaste: ' + ripEsc(r.ripped) + '. Si va al mismo lugar, se escribe encima.');
  if (!names) note.push('MusicBrainz no conoce este disco (o no contestó): los temas quedan como Track 01, Track 02…');
  if (!r.places.some(p => p.kind === 'jellyfin')) note.push(window.jellyfin && (await window.jellyfin.status().catch(() => null) || {}).signedIn
    ? 'Las carpetas de Jellyfin no se ven desde esta PC (o tu usuario no es administrador del servidor).'
    : 'Para mandarlo a Jellyfin, entrá a tu servidor desde el DM-90.');
  ripModal.querySelector('.rip-note').innerHTML = note.join('<br>');
  const list = ripModal.querySelector('.rip-places'); list.innerHTML = '';
  r.places.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'rip-place ' + p.kind;
    b.innerHTML = '<span class="rip-n">' + (i + 1) + '</span><span class="rip-name">' + ripEsc(p.name) + '</span><span class="rip-path">' + ripEsc(p.path) + '</span>';
    b.addEventListener('click', () => ripGo(p));
    list.append(b);
  });
  ripAsking = r; ripModal.classList.add('show');
  list.querySelector('button').focus();
}
async function ripGo(place) {
  ripClose();
  if (!cdInfo || !cdInfo.present) return;
  cdStopHere();                                                   // the drive is RIP's now: the disc stops
  const n = cdNames && cdNames.tracks ? cdNames : {};
  const r = await window.cdrom.rip({ path: place.path, drive: cdInfo.drive || '',
    names: { id: n.id || '', artist: n.artist || '', album: n.album || '', year: n.year || '', release: n.release || '', tracks: n.tracks || {} } });
  if (!r || r.error) { toast('RIP · <span>' + (r && r.error === 'busy' ? 'ya está ripeando' : 'no se pudo empezar') + '</span>', 2600); return; }
  toast('RIP · <span>' + ripEsc(place.name) + '</span> · RIP de nuevo lo cancela', 3000);
}
// what the DC-90's display says while copying, and for a while after
function ripLine() {
  const s = ripState;
  if (s.busy) return { title: s.title || 'RIP', artist: 'RIP ' + (s.pct | 0) + '%' + (s.total ? ' · ' + s.index + ' DE ' + s.total : '') + ' · ' + (s.where || ''),
    track: s.index || 0, totalTracks: s.total || 0 };
  if (s.result && performance.now() < ripShownUntil) return { title: s.verified === 'fail' ? 'RIP · REVISÁ EL REGISTRO' : 'RIP · LISTO', artist: s.result };
  return null;
}
window.cdrom && window.cdrom.onRip && window.cdrom.onRip(s => {
  const was = ripState.busy;
  ripState = s || { busy: false };
  if (was && !ripState.busy && ripState.result) {
    ripShownUntil = performance.now() + 20000;
    toast('RIP · <span>' + ripEsc(ripState.result) + '</span>', 9000);
    radioLog('rip: ' + ripState.result);
  }
  if (cdUnit) { cdUnit.setRip(ripState.busy); cdUnitSync(); }
});
