'use strict';
// ═══════════════════════════════════════════════════════════
//  CONTROLS
// ═══════════════════════════════════════════════════════════
// Look preferences survive a reload (per browser; never required to work).
const PREFS_KEY = 'deck90-prefs';
function savePrefs(){
  try { localStorage.setItem(PREFS_KEY, JSON.stringify({ spectrumSkin, flSensitivity, vuSkin, mode: spectrumModeIndex, cal: vuCal, calAuto: true, mods, modsBeforeTape, drawerOpen, controlsHidden, deckDouble, tapeStyle, chassis, rotate: rotateCfg, stereo: stereoCfg, tuner: tunerCfg, cdunit: cdUnitCfg, jukebox: jbCfg, volume: typeof volCfg === 'object' ? volCfg : undefined, eq: typeof eqCfg === 'object' ? eqCfg : undefined })); } catch(_){}
}
function loadPrefs(){ return store.read(PREFS_KEY, {}); }

// The rack's frame: brushed-metal plates, each display behind glass in a polished bevel, as the premium
// decks of the 90s, in TITANIO, NEGRO, CHAMPAGNE, ANTRACITA or PLATA; or CLÁSICO, the dark rack of the first versions.
// The displays themselves don't change.
const CHASSIS = ['TI', 'BLACK', 'GOLD', 'ANTHRACITE', 'SILVER', 'CLASSIC'];
let chassis = 'TI';
function setChassis(v){
  chassis = CHASSIS.includes(v) ? v : 'TI';
  const h = document.documentElement.classList;
  h.toggle('chassis-ti', chassis !== 'CLASSIC'); h.toggle('fin-black', chassis === 'BLACK'); h.toggle('fin-gold', chassis === 'GOLD');
  h.toggle('fin-anthracite', chassis === 'ANTHRACITE'); h.toggle('fin-silver', chassis === 'SILVER');
  tunerTheme();
  cdUnitTheme();
  jbTheme();
  volTheme();
  eqTheme();
  requestAnimationFrame(() => { sizeCanvases(); if (!capture.running) drawIdle(); });
}
function setDrawer(open){
  drawerOpen = open;
  document.getElementById('console').classList.toggle('open', open);
  savePrefs(); syncConsole(); applyModules();
}
function setControlsHidden(hidden){
  controlsHidden = hidden;
  document.querySelector('.rack-unit').classList.toggle('controls-hidden', hidden);
  if (hidden) toast('Controles escondidos · <span>H</span> o la pestaña de arriba para volver', 2600);
  savePrefs(); applyModules();
}
document.getElementById('consoleTab').addEventListener('click', () => setControlsHidden(false));
function toggleTapeOnly(){
  if (modsBeforeTape) { Object.assign(mods, modsBeforeTape); modsBeforeTape = null; }
  else { modsBeforeTape = Object.assign({}, mods); for (const k in mods) mods[k] = k === 'tape'; }
  applyModules(); savePrefs(); syncConsole();
}
function toggleModule(m){
  const on = Object.values(mods).filter(Boolean).length;
  if (mods[m] && on === 1) { toast('Tiene que quedar al menos un módulo prendido.', 2500); return; }
  mods[m] = !mods[m];
  modsBeforeTape = null;                                           // 7.10.16: a module changed by hand ends TAPE ONLY (Z)
  applyModules(); savePrefs(); syncConsole();
}
function cycleSkin(){
  const ids = SPECTRUM_SKINS.map(s => s[0]);
  setSpectrumSkin(ids[(ids.indexOf(spectrumSkin) + 1) % ids.length]); savePrefs(); syncConsole();
  if (skinMenu.classList.contains('show')) showSkinMenu(false);
  const name = SPECTRUM_SKINS.find(s => s[0] === spectrumSkin)[1];
  toast('ESPECTRO · <span>' + name + '</span>', 1400);
}
// The VU and spectrum pickers: a button with a picture of the style in use; the menu shows every style with
// its picture (img/thumbs, taken from the displays themselves) and a line about it.
const VU_INFO = {
  MODERN: ['STUDIO', 'arco verde y barra de LEDs'], HIFI90: ['HI-FI 90s', 'arco azul de minicomponente, con barra'],
  REEL70: ['CINTA 70s', 'crema de grabador a cinta'], BLUE: ['AZUL', 'retroiluminado azul'], COBALT: ['AZUL INTENSO', 'azul profundo, aguja naranja'],
  PETROL: ['HIELO', 'azul petróleo, aguja crema'], SAPPHIRE: ['ZAFIRO', 'azul zafiro, aguja crema'],
  CREAM: ['CREMA', 'marfil clásico con arco rojo'], DUO: ['DÚO', 'los dos en una cara ancha'],
  BARCYAN: ['LED CIAN', 'dos filas de LEDs turquesa'], BARGREEN: ['LED VERDE', 'dos filas de LEDs verdes'],
};
const SKIN_INFO = {
  MODERN: 'curva de colores con sus picos', RETRO: 'barras con picos, como en el 97', COLUMNS: 'columnas blancas',
  FL90: 'display fluorescente verde', LED80: 'columnas de LEDs del minicomponente', SHOWROOM: 'turquesa de vidriera, con demo en silencio',
  FLSPEC: 'verde, amarillo y naranja, con PEAK HOLD', FLSPEC2: 'turquesa, la punta de cada barra más clara',
  AMBER: 'estéreo: izquierdo arriba, derecho abajo', RTA: '31 bandas de estudio', LCD: 'matriz de puntos verde', SPECTRO: 'el tema como cascada de colores',
};
const pickerList = which => which === 'vu' ? VU_SKINS.map(id => [id, VU_INFO[id][0], VU_INFO[id][1]])
  : SPECTRUM_SKINS.map(([id, name]) => [id, name, SKIN_INFO[id] || '']);
const pickerThumb = (which, id) => 'img/thumbs/' + (which === 'vu' ? 'vu-' : 'sp-') + id + '.jpg';
const skinMenu = document.getElementById('styleMenu');
let pickerOpen = null;
function syncPickers() {
  for (const which of ['vu', 'skin']) {
    const p = document.querySelector('.seg.picker[data-picker="' + which + '"]'); if (!p) continue;
    const cur = which === 'vu' ? vuSkin : spectrumSkin, it = pickerList(which).find(x => x[0] === cur) || [cur, cur];
    const img = p.querySelector('.picker-thumb'), src = pickerThumb(which, it[0]);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    p.querySelector('.picker-name').textContent = it[1];
    p.querySelector('.picker-btn').classList.toggle('open', pickerOpen === which && skinMenu.classList.contains('show'));
  }
}
function renderPicker(which) {
  const cur = which === 'vu' ? vuSkin : spectrumSkin;
  skinMenu.querySelector('.style-head').textContent = which === 'vu' ? 'CARA DEL VÚMETRO' : 'ESTILO DEL ESPECTRO';
  skinMenu.querySelector('.style-grid').innerHTML = pickerList(which).map(([id, name, desc]) =>
    '<button data-v="' + id + '"' + (id === cur ? ' class="on"' : '') + '><img src="' + pickerThumb(which, id) + '" alt=""><b>' + name + '</b><span>' + desc + '</span></button>').join('');
  skinMenu.querySelector('.style-foot').innerHTML = which === 'vu'
    ? 'Con el teclado: <kbd>V</kbd> pasa a la siguiente cara. Cada look (1–5, C1–C3) guarda la suya.'
    : 'Con el teclado: <kbd>T</kbd> pasa al siguiente estilo, <kbd>K</kbd> cambia la sensibilidad de los FL, LED, LCD y RTA.';
}
function showSkinMenu(on, which) {
  if (on) {
    pickerOpen = which || pickerOpen || 'skin';
    renderPicker(pickerOpen);
    skinMenu.classList.add('show');
    const b = document.querySelector('.seg.picker[data-picker="' + pickerOpen + '"]').getBoundingClientRect();
    skinMenu.style.left = Math.max(8, Math.min(window.innerWidth - skinMenu.offsetWidth - 8, b.left)) + 'px';
    skinMenu.style.top = Math.max(8, Math.min(window.innerHeight - skinMenu.offsetHeight - 8, b.bottom + 6)) + 'px';
  } else skinMenu.classList.remove('show');
  syncPickers();
}
skinMenu.addEventListener('click', e => {
  const b = e.target.closest('.style-grid button'); if (!b) return;
  if (pickerOpen === 'vu') { setVUSkin(b.dataset.v); if (!mods.vu) toggleModule('vu'); }
  else { setSpectrumSkin(b.dataset.v); if (!mods.spectrum) toggleModule('spectrum'); }
  showSkinMenu(false); savePrefs(); syncConsole();
  if (!capture.running) drawIdle();
});
document.addEventListener('click', e => { if (skinMenu.classList.contains('show') && !e.target.closest('#styleMenu') && !e.target.closest('.seg.picker')) showSkinMenu(false); });
function toggleFullscreen(){
  if (window.winCtl && window.winCtl.fs) { window.winCtl.fs(); return; }   // program: native window full screen
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
}

// One delegated handler for the whole console.
document.getElementById('console').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const g = b.closest('.seg').dataset.group, v = b.dataset.v;
  if (g === 'src') {
    if (v === 'stop') stopAudio();
    else if (v === 'demo') startDemo();
    else startAudio(v);
    return;
  }
  if (g === 'vupick' || g === 'skinpick') {
    const which = g === 'vupick' ? 'vu' : 'skin';
    showSkinMenu(!(skinMenu.classList.contains('show') && pickerOpen === which), which); return;
  }
  if (g === 'skin') setSpectrumSkin(v);
  if (g === 'vu')   setVUSkin(v);
  if (g === 'cal')  vuCal = v === 'AUTO' ? 'AUTO' : Number(v);
  if (g === 'sens') setFlSensitivity(Number(v));
  if (g === 'mode') setSpectrumMode(Number(v));
  if (g === 'mods') { if (v === 'tuner') tunerShow(!tunerCfg.show); else if (v === 'cdunit') cdUnitShow(!cdUnitCfg.show); else if (v === 'jukebox') jbShow(!jbCfg.show); else if (v === 'volume') volShow(!volCfg.show); else if (v === 'eq') eqShow(!eqCfg.show); else toggleModule(v); }
  if (g === 'deckmode') { deckDouble = v === 'double'; if (!mods.deck) toggleModule('deck'); else applyModules(); }
  if (g === 'tapestyle') { tapeStyle = v; if (!mods.tape) toggleModule('tape'); }
  if (g === 'phone') phoneButton(v);
  if (g === 'lastfm') { lfmSetup(true); return; }                   // 7.10.10 (ui/app/lastfm.js)
  if (g === 'listenbrainz') { lbzSetup(true); return; }            // 7.10.48 (ui/app/lastfm.js)
  if (g === 'chassis') setChassis(v);
  if (g === 'vfd') unitColorSet(v);                                // 7.10.15 (ui/jukebox/jukebox.js)
  if (g === 'vfddim') unitDimSet(Number(v));
  if (g === 'clock') setClockMode(v);
  if (g === 'preset') { presetButton(v, e.shiftKey); return; }
  if (g === 'tools') {
    if (v === 'fs') toggleFullscreen();
    if (v === 'drawer') setDrawer(!drawerOpen);
    if (v === 'hide') setControlsHidden(true);
    if (v === 'tapeonly') toggleTapeOnly();
    if (v === 'mini') toggleMini();
    if (v === 'stereo') toggleStereo();
    if (v === 'history') showHistory(!histOpen());
    if (v === 'about') showAbout(!aboutOpen());
  }
  savePrefs(); syncConsole();
  if (!capture.running) drawIdle();
});

// ── MINI MODE ───────────────────────────────────────────────
// In the program the main process resizes the window, puts it on top and tells the page;
// in a browser the page just switches to the strip.
function setMini(on, style) {
  miniMode = on;
  document.body.classList.toggle('mini', on);
  stereoOpen(on && style === 'stereo');
  requestAnimationFrame(() => { sizeCanvases(); if (!capture.running) drawIdle(); });
}
function toggleMini() {
  if (window.winCtl && window.winCtl.mini) window.winCtl.mini();
  else setMini(!miniMode);
}
if (window.winCtl && window.winCtl.onMini) window.winCtl.onMini((on, style) => { showSkinMenu(false); setMini(on, style); miniUncover(); });
// 7.10.35: the window is about to change shape: dark first (main.js waits for it), lit again once the new view is
// drawn at the new size (its size steady for two frames, the stereo's photo decoded), at most 700 ms later
let miniCoverT = 0;
function miniCover() {
  document.documentElement.classList.add('switching');
  clearTimeout(miniCoverT); miniCoverT = setTimeout(miniUncoverNow, 1500);   // never left dark
  // two frames and a moment: the dark frame on screen (not just drawn) before the window changes
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => window.winCtl.coverOk(), 60)));
}
function miniUncoverNow() { clearTimeout(miniCoverT); document.documentElement.classList.remove('switching'); }
function miniUncover() {
  if (!document.documentElement.classList.contains('switching')) return;
  const t0 = performance.now(), photo = document.querySelector('#stereo .st-photo');
  const ready = stereoMode && photo && photo.decode ? photo.decode().catch(() => {}) : Promise.resolve();
  let w = -1, h = -1, same = 0;
  const look = () => {
    if (innerWidth === w && innerHeight === h) same++; else { same = 0; w = innerWidth; h = innerHeight; }
    if (same >= 2 || performance.now() - t0 > 700) ready.then(() => requestAnimationFrame(miniUncoverNow));
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}
if (window.winCtl && window.winCtl.onCover) window.winCtl.onCover(miniCover);
window.addEventListener('resize', () => { if (skinMenu.classList.contains('show')) showSkinMenu(false); });
document.querySelector('.mini-panel').addEventListener('dblclick', toggleMini);

// ── SPLASH ──────────────────────────────────────────────────
function closeSplash() {
  const splash = document.getElementById('splash');
  if (splash.style.display === 'none') return;
  splash.classList.add('fade-out');
  setTimeout(() => { splash.style.display = 'none'; }, 420);
}
document.getElementById('splashSys').addEventListener('click', e => { e.stopPropagation(); closeSplash(); startAudio('sys'); });
document.getElementById('splashMic').addEventListener('click', e => { e.stopPropagation(); closeSplash(); startAudio('mic'); });
document.getElementById('splashDemo').addEventListener('click', e => { e.stopPropagation(); closeSplash(); startDemo(); });

// ── KEYBOARD ────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.target && e.target.closest && e.target.closest('input, textarea')) return;   // typing (the city) isn't a shortcut
  const k = e.key.toLowerCase();
  // An open window takes Esc (and L closes the history again); nothing else reaches the rack meanwhile.
  if (welcomeOpen()) {
    if (k === 'escape') { e.preventDefault(); showWelcome(false); }
    if (/^f[1-8]$/.test(k)) e.preventDefault();
    return;
  }
  if (aboutOpen()) {
    if (k === 'escape' || k === 'i' || k === '?') { e.preventDefault(); showAbout(false); }
    if (/^f[1-8]$/.test(k)) e.preventDefault();
    return;
  }
  if (savedModal.classList.contains('show')) {                    // 7.10.11: the saved songs, over the history
    if (k === 'escape') { e.preventDefault(); showSaved(false); }
    return;
  }
  if (histOpen() || document.getElementById('phoneModal').classList.contains('show')) {
    if (k === 'escape' || (k === 'l' && histOpen())) { e.preventDefault(); showHistory(false); showPhoneModal(false); if (presetSaveArmed) { presetSaveArmed = false; syncConsole(); } }
    if (/^f[1-8]$/.test(k)) e.preventDefault();
    return;
  }
  // 7.10.16: a held key acts once (it flipped full screen, a look or a module on and off at key-repeat speed); only the
  // keys that step through a list (T, V, K, N, C) go on stepping while held
  if (e.repeat && !['t', 'v', 'k', 'n', 'c'].includes(k)) { if (k !== 'escape') e.preventDefault(); return; }
  // F1–F5 the favourite looks, F6–F8 yours (C1–C3); Shift+F6–F8 (or GUARDAR, then F6–F8) saves what's on screen there
  const fk = /^f([1-8])$/.exec(k);
  if (fk) {
    e.preventDefault();
    if (skinMenu.classList.contains('show')) showSkinMenu(false);
    const n = Number(fk[1]), id = n <= 5 ? String(n) : 'c' + (n - 5);
    (e.shiftKey || presetSaveArmed ? savePreset : applyPreset)(id); return;
  }
  if (k === 'escape' && presetSaveArmed) { presetSaveArmed = false; syncConsole(); return; }
  if (k === '?') { e.preventDefault(); showAbout(true, 'keys'); return; }   // 7.10.36: every key of the program
  const act = {
    s: () => { closeSplash(); startAudio('sys'); },
    m: () => { closeSplash(); startAudio('mic'); },
    d: () => { closeSplash(); startDemo(); },
    ' ': () => { if (capture.running) stopAudio(); },
    r: () => { if (!e.repeat) setRotate(!rotateCfg.on); },
    escape: () => { if (rotateMenuOpen()) { showRotateMenu(false); return; } if (skinMenu.classList.contains('show')) { showSkinMenu(false); return; } if (capture.running && !document.fullscreenElement) stopAudio(); },
    f: toggleFullscreen,
    t: cycleSkin,
    v: () => { const o = VU_SKINS; setVUSkin(o[(o.indexOf(vuSkin) + 1) % o.length]); savePrefs(); syncConsole(); },
    k: () => { setFlSensitivity(); savePrefs(); syncConsole(); },
    n: () => { setSpectrumMode(spectrumModeIndex + 1); savePrefs(); syncConsole(); },
    a: () => setDrawer(!drawerOpen),
    l: () => { if (!miniMode) showHistory(true); },
    i: () => { if (!miniMode) showAbout(true); },
    e: () => { if (!e.repeat) toggleStereo(); },
    g: () => { if (!e.repeat) songSave(); },                           // 7.10.11: keep the song playing (saved.js)
    h: () => setControlsHidden(!controlsHidden),
    1: () => toggleModule('vu'), 2: () => toggleModule('bpm'), 3: () => toggleModule('meters'),
    4: () => toggleModule('spectrum'), 5: () => toggleModule('osc'), 6: () => toggleModule('deck'), 7: () => toggleModule('tape'), 8: () => toggleModule('gonio'), 9: () => tunerShow(!tunerCfg.show), 0: () => cdUnitShow(!cdUnitCfg.show), j: () => jbShow(!jbCfg.show), u: () => volShow(!volCfg.show), w: () => eqShow(!eqCfg.show), z: () => toggleTapeOnly(), p: () => { if (!e.repeat) toggleMini(); },
    c: () => { const o = ['AUTO', 18, 14, 10]; vuCal = o[(o.indexOf(vuCal) + 1) % o.length]; savePrefs(); syncConsole(); },
  }[k];
  if (act) { e.preventDefault(); act(); }
});

// A window dragged to a screen with another scale (100 % → 150 %) may not resize: size everything again
// for the new density, or the still layers (painted at the new one) wouldn't match the canvases.
(function watchDensity() {
  try { matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)').addEventListener('change', () => { sizeCanvases(); if (!capture.running) drawIdle(); watchDensity(); }, { once: true }); } catch (_) {}
})();

// ── INIT ────────────────────────────────────────────────────
const prefs = loadPrefs();
setSpectrumMode(Number.isInteger(prefs.mode) ? prefs.mode : 0);
setFlSensitivity(Number.isInteger(prefs.flSensitivity) ? prefs.flSensitivity : 1);
setVUSkin(VU_SKINS.includes(prefs.vuSkin) ? prefs.vuSkin : 'MODERN');
setSpectrumSkin(SPECTRUM_SKINS.some(s => s[0] === prefs.spectrumSkin) ? prefs.spectrumSkin : 'MODERN');
// 7.10.22: a fixed calibration from before goes back to AUTO once (18 pinned the needles with loud radios); C still
// fixes it again, and then it stays (calAuto marks the change as done)
if ([18, 14, 10].includes(prefs.cal) && prefs.calAuto) vuCal = prefs.cal;
else if ([18, 14, 10].includes(prefs.cal)) setTimeout(() => { savePrefs(); toast('VU · la calibración volvió a <span>AUTO</span>: en −' + prefs.cal + ' dBFS las radios fuertes clavaban la aguja. C la cambia', 5000); }, 2500);
if (prefs.mods && typeof prefs.mods === 'object') {
  for (const k in mods) if (typeof prefs.mods[k] === 'boolean') mods[k] = prefs.mods[k];
  if (typeof prefs.mods.gonio !== 'boolean') mods.gonio = false;   // settings from before 6.1: the goniometer starts off
  if (!Object.values(mods).some(Boolean)) for (const k in mods) mods[k] = true;
  // closed in tape-only mode (Z): Z still brings back the rack it came from
  const mb = prefs.modsBeforeTape;
  if (mb && typeof mb === 'object' && Object.keys(mods).every(k => mods[k] === (k === 'tape'))) {
    modsBeforeTape = {}; for (const k in mods) modsBeforeTape[k] = typeof mb[k] === 'boolean' ? mb[k] : mods[k];
    if (!Object.values(modsBeforeTape).some(Boolean)) modsBeforeTape = null;
  }
}
if (typeof prefs.deckDouble === 'boolean') deckDouble = prefs.deckDouble;
setChassis(prefs.chassis);
if (['CLEAR', 'REEL', 'CD'].includes(prefs.tapeStyle)) tapeStyle = prefs.tapeStyle;
if (prefs.drawerOpen) { drawerOpen = true; document.getElementById('console').classList.add('open'); }
if (prefs.controlsHidden) { controlsHidden = true; document.querySelector('.rack-unit').classList.add('controls-hidden'); }
applyModules();
syncConsole();
sizeCanvases();
drawIdle();
document.getElementById('ledPower').className = 'led amber';
// Running as the Deck 90 program (Electron): system audio is taken directly, no sharing dialog.
const IS_APP = /Electron/.test(navigator.userAgent);
if (IS_APP) {
  document.body.classList.add('is-app');
  // Shift+✕ quits for real even when ✕ leaves Deck 90 in the tray
  document.querySelectorAll('.win-ctl button').forEach(b => b.addEventListener('click', e => window.winCtl && window.winCtl[b.dataset.w === 'close' && e.shiftKey ? 'quit' : b.dataset.w]()));
  // The program starts listening right away: no splash, straight to whatever is playing on the PC.
  const sp = document.getElementById('splash');
  if (sp) sp.style.display = 'none';
  // a timer, not an animation frame: started with Windows the window is hidden and gets no frames
  setTimeout(async () => {
    sizeCanvases();
    try { await startAudio('sys'); } catch (_) {}
    // one drawn frame of live meters (a hidden window gets no animation frames), then show the window
    if (capture.running) { try { frame(true); } catch (_) {} }
    setTimeout(() => window.winCtl && window.winCtl.ready && window.winCtl.ready(), 60);
  }, 30);
  const tip = document.querySelector('.splash-tip');
  if (tip) tip.innerHTML = '<span>SISTEMA</span> escucha directo todo lo que suena en la PC (Spotless incluido), sin diálogos.<br>' +
    '<span>S</span> sistema · <span>M</span> micrófono · <span>D</span> demo · <span>ESPACIO</span> detener · <span>F</span> pantalla completa<br>' +
    '<span>T</span> spectrum · <span>V</span> VU · <span>C</span> calibración · <span>K</span> sens · <span>N</span> tono · <span>L</span> historial';
}
if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
  toast('Este navegador no puede capturar el audio del sistema.<br><span>Usá Chrome o Edge en la PC.</span>', 9000);
}
