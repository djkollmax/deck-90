'use strict';
// ═══════════════════════════════════════════════════════════
//  ESTÉREO (7.7): Deck 90 as a car stereo. The tools' radio button (or E) closes the rack and the window
//  becomes the stereo's front (img/stereo/front.jpg) with the live DP940 display over its LCD
//  (vendor/dp940-display.js) and a key over each of its buttons:
//    VOL ▲▼  Windows' volume (also the mouse wheel anywhere on the front)    ATT  silence
//    MODE    PC (what the computer plays), RADIO (stations over the internet), CD, or SERVER (the DM-90's music)
//    SEL     play / pause: the radio, or the player's song                    DISP  song · time · temp · TIEMPO
//    TUNE ◀▶ the previous / next radio station, or song                      SCAN  8 s of each station
//    1–6     the band's memories, held 7–12 (BAND held, A.MEM, then a number keeps the station there)  BAND  FM1 · FM2 · FM3 · FM4 · FM5 · HIFI · AM
//    HDB     the display's brightness   SDM  its colour (or the whole front)   PWR  back to the rack   ⏏  the tray
//    PWR or HDB held (7.10.30, 7.10.31)  the other front: the DP940 or the double DIN, with its bigger display (ddin-display.js)
//  CD mode (7.8, Windows): the PC's CD/DVD drive, through the program's bridge (electron/media.ps1). An audio CD
//  plays from the drive (Windows' own CD audio); a disc of MP3s and the like plays its files here. TRACK ◀▶ and
//  SEL work on it; the display shows TRACK 03 and its time, or the file's name.
//  PC mode, music playing: the song in 16-segment letters, its artist and time, the L/R meters on the real
//  audio; paused: the radio screen. RADIO mode: the station's frequency (or name) and the meters on its sound.
//  The window side is the mini strip's (its own size and place, always on top); see electron/main.js.
// ═══════════════════════════════════════════════════════════
// DISP: what the big letters show, in any mode: the normal screen (song, station or track), the time, the
// temperature (the header's weather), both taking turns, or what's left of the song (7.9.21); the line under it
// says what's playing
// 7.9.21: BPM and loudness went; HORA Y TEMP alternates the two, TIEMPO counts down what's left of the song big
const STEREO_DISP = ['song', 'clock', 'temp', 'clocktemp', 'time'];
const STEREO_DISP_NAME = { song: 'NORMAL', clock: 'HORA', temp: 'TEMPERATURA', clocktemp: 'HORA Y TEMPERATURA', time: 'TIEMPO (lo que le queda al tema)' };
const STEREO_HUES = [0, 38, 150, 196, 248, 300];          // SDM: the original burgundy and amber, then five more lights
const STEREO_DIM = [1, 1.32, .72, .48];                    // HDB: the display's brightness (normal, high, medium, low)
const STEREO_DIM_NAME = ['NORMAL', 'ALTO', 'MEDIO', 'BAJO'];
// SDM 7 onward: whole looks, each its own glass, letters, labels and meters (ui/stereo/stereo-face.css, .st-display.look-<id>)
const STEREO_LOOKS = [
  { id: 'hd', name: 'HD', say: 'negro, letras amarillas' },
  { id: 'amber', name: 'ÁMBAR', say: 'negro, letras ámbar de los 80' },
  { id: 'ice', name: 'HIELO', say: 'azul noche, letras celestes de VFD' },
  { id: 'night', name: 'VERDE NOCHE', say: 'negro verdoso, letras verdes' },
  { id: 'sport', name: 'ROJO SPORT', say: 'negro, letras rojas' },
  { id: 'white', name: 'BLANCO', say: 'negro, letras blancas' },
  { id: 'lcd', name: 'LCD CLARO', say: 'vidrio claro, letras oscuras', light: true },
  { id: 'miami', name: 'MIAMI', say: 'violeta, letras rosas, vúmetros celestes' },
  { id: 'gold', name: 'ORO', say: 'marrón profundo, letras doradas' },
  { id: 'aqua', name: 'AQUA', say: 'verde agua, letras turquesa' },
  // 7.8.7: twelve more
  { id: 'cobalt', name: 'COBALTO', say: 'azul profundo, letras blanco azulado' },
  { id: 'lime', name: 'LIMA', say: 'negro, letras verde lima' },
  { id: 'rose', name: 'ROSA', say: 'negro, letras rosa' },
  { id: 'violet', name: 'VIOLETA', say: 'negro, letras violeta' },
  { id: 'fire', name: 'FUEGO', say: 'negro, letras naranja, vúmetros rojos' },
  { id: 'matrix', name: 'MATRIX', say: 'fósforo verde de terminal' },
  { id: 'sunset', name: 'ATARDECER', say: 'violeta oscuro, letras naranja, vúmetros rosa' },
  { id: 'nixie', name: 'NIXIE', say: 'marrón, el naranja de los tubos nixie' },
  { id: 'oled', name: 'OLED', say: 'negro puro, blanco frío, vúmetros azules' },
  { id: 'lcdblue', name: 'LCD AZUL', say: 'LCD con luz azul, letras blancas' },
  { id: 'lcdamber', name: 'LCD ÁMBAR', say: 'LCD con luz ámbar, letras oscuras', light: true },
  { id: 'duo', name: 'BICOLOR', say: 'negro, letras amarillas, carteles celestes, vúmetros verdes' },
  // 7.9.21: four more for the glass, and three that change the whole front (face: the panel and its keys too)
  { id: 'carbon', name: 'CARBONO', say: 'negro, letras blancas, carteles rojos' },
  { id: 'neon', name: 'NEÓN', say: 'negro, letras celestes, carteles fucsia' },
  { id: 'emerald', name: 'ESMERALDA', say: 'verde profundo, letras verde claro, vúmetros dorados' },
  { id: 'plasma', name: 'PLASMA', say: 'el naranja rojizo de las pantallas de plasma' },
  { id: 'tokio', name: 'TOKIO', say: 'al estilo Sony de los 2000: frente negro, teclas con luz azul, letras blancas', face: 'tokio' },
  { id: 'studio', name: 'ESTUDIO', say: 'frente negro mate de equipo pro, letras ámbar, vúmetros verdes', face: 'pro' },
  { id: 'titan', name: 'TITANIO', say: 'frente plateado de equipo pro, vidrio negro, letras blancas y naranja', face: 'titan' },
  // 7.10.5: the colours of Damián's own DP940, taken from photos of it lit in the car
  { id: 'real', name: 'ORIGINAL', say: 'los colores del DP940 de verdad: vidrio violeta, letras amarillas, segmentos apagados verde oliva' },
];
const STEREO_COLORS = STEREO_HUES.length + STEREO_LOOKS.length;   // SDM: six lights, then the looks
const stereoLook = () => STEREO_LOOKS[stereoCfg.color - STEREO_HUES.length - 1] || null;
let stereoMode = false, stereoDisplay = null, stereoTextAt = 0, stereoShown = '';
let stereoCfg = { disp: 'song', color: 1, dim: 0, mode: 'pc', front: 'dp940' };
{
  const c = store.section('stereo');
  if (c) stereoCfg = {
    disp: STEREO_DISP.includes(c.disp) ? c.disp : 'song', color: c.color >= 1 && c.color <= STEREO_COLORS ? c.color | 0 : 1,
    dim: c.dim >= 0 && c.dim < STEREO_DIM.length ? c.dim | 0 : 0, mode: ['radio', 'cd', 'music'].includes(c.mode) ? c.mode : 'pc',
    front: c.front === 'ddin' ? 'ddin' : 'dp940' };
}

// ── the fronts (7.10.30): the DP940, one DIN (its photo and keys in index.html), and the double DIN, the same family
// twice as tall with a bigger glass (img/stereo/front-ddin.jpg, 1683 × 935; its keys are made here, from the
// photo's pixels). PWR held changes from one to the other; the window takes the front's shape (main.js).
const STEREO_DDIN = { img: 'img/stereo/front-ddin.jpg', w: 1683, h: 935, display: [466, 297, 934, 382], aux: [1556, 432, 22, 22],
  keys: [['volup', 55, 285, 95, 135], ['voldown', 55, 560, 95, 130], ['sel', 78, 428, 170, 125, 1], ['mode', 178, 290, 138, 102, 1],
    ['disp', 265, 440, 118, 105, 1], ['band', 178, 578, 138, 107, 1], ['hdb', 325, 315, 107, 105, 1], ['sdm', 325, 562, 107, 106, 1],
    ['pwr', 58, 782, 122, 73], ['att', 190, 782, 115, 73], ['scan', 315, 782, 125, 73], ['loc', 440, 782, 125, 73],
    ['prev', 582, 782, 124, 73], ['next', 706, 782, 126, 73], ['m1', 843, 782, 112, 78], ['m2', 958, 782, 112, 78],
    ['m3', 1073, 782, 112, 78], ['m4', 1190, 782, 112, 78], ['m5', 1308, 782, 112, 78], ['m6', 1425, 782, 115, 78],
    ['slot', 150, 118, 1380, 87], ['eject', 1513, 207, 101, 101, 1], ['aux', 1522, 398, 90, 90, 1]] };
let stereoDp940 = null;                                        // the DP940's places, as index.html has them
function stereoFrontApply() {
  const face = document.querySelector('#stereo .st-face'); if (!face) return;
  const disp = document.getElementById('stDisplay'), aux = face.querySelector('.st-aux'), img = face.querySelector('.st-photo');
  if (!stereoDp940) stereoDp940 = { display: disp.getAttribute('style'), aux: aux.getAttribute('style') };
  const dd = stereoCfg.front === 'ddin', D = STEREO_DDIN;
  const at = ([x, y, w, h]) => `left:${(x / D.w * 100).toFixed(3)}%;top:${(y / D.h * 100).toFixed(3)}%;width:${(w / D.w * 100).toFixed(3)}%;height:${(h / D.h * 100).toFixed(3)}%`;
  if (dd && !face.querySelector('.st-hot.dd')) for (const [k, x, y, w, h, round] of D.keys) {
    const b = document.createElement('button'), same = face.querySelector('.st-hot:not(.dd)[data-st="' + k + '"]');
    b.className = 'st-hot dd' + (round ? ' round' : ''); b.dataset.st = k; b.setAttribute('style', at([x, y, w, h]));
    b.title = same ? same.title : k.toUpperCase();
    if (k === 'pwr') b.title = 'PWR · apagar el estéreo y volver al rack (E) · apretado: el otro frente (DP940)';
    face.append(b);
  }
  face.dataset.front = dd ? 'ddin' : 'dp940';
  img.src = dd ? D.img : 'img/stereo/front.jpg';
  disp.setAttribute('style', dd ? at(D.display) : stereoDp940.display);
  aux.setAttribute('style', dd ? at(D.aux) : stereoDp940.aux);
  if (window.winCtl && window.winCtl.stereoShape) window.winCtl.stereoShape(dd ? D.w / D.h : 2001 / 539);
}
// the display for the front: the DP940's (vendor/dp940-display.js) or the double DIN's (ddin-display.js)
function stereoDisplayMake() {
  if (stereoDisplay) { stereoDisplay.destroy(); stereoDisplay = null; }
  const root = document.getElementById('stDisplay'), radio = { band: radioMem.band, frequency: '102.3', preset: radioMem.slot || 1 };
  if (stereoCfg.front === 'ddin' && typeof Deck90DoubleDin === 'function') {
    stereoDisplay = new Deck90DoubleDin(root, { attackMs: 35, releaseMs: 140, radio});
    stereoDisplay.svg.setAttribute('preserveAspectRatio', 'none');
  } else if (typeof Deck90Display === 'function') {
    stereoDisplay = new Deck90Display(root, { attackMs: 35, releaseMs: 140, radio });
    const svg = stereoDisplay.svg;                             // only its glass, over the photo's own LCD
    svg.setAttribute('viewBox', '23 24 1141 156'); svg.setAttribute('preserveAspectRatio', 'none');
    svg.removeAttribute('width'); svg.removeAttribute('height');
  }
  stereoShown = ''; stereoText(true);
}
// the window knows the front's shape from the start (it opens as the stereo in that shape)
if (stereoCfg.front === 'ddin' && window.winCtl && window.winCtl.stereoShape) window.winCtl.stereoShape(STEREO_DDIN.w / STEREO_DDIN.h);
function stereoFrontNext() {
  stereoCfg.front = stereoCfg.front === 'ddin' ? 'dp940' : 'ddin'; savePrefs();
  // 7.10.35: the window changes shape too: dark first, as from the rack (controls.js), the new front lit once drawn
  const swap = () => {
    stereoFrontApply();
    if (stereoDisplay) stereoDisplayMake();
    stereoPaint();
    toast('FRENTE · <span>' + (stereoCfg.front === 'ddin' ? 'DOBLE DIN' : 'DP940') + '</span> · PWR o HDB apretado: el otro', 2000);
  };
  if (!(window.winCtl && window.winCtl.stereoShape && stereoMode)) return swap();
  document.documentElement.classList.add('switching');
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { swap(); miniUncover(); }, 60)));
}
// what the double DIN's bigger glass adds: the clock and the temperature always, and the spectrum on the sound
const stereoDd = () => !!(stereoDisplay && typeof stereoDisplay.setSpectrum === 'function');
const stSpec = { fd: null, out: new Float32Array(20) };
function stereoSpectrum() {
  const a = capture.aMain; if (!a || !capture.actx) return null;
  if (!stSpec.fd || stSpec.fd.length !== a.frequencyBinCount) stSpec.fd = new Float32Array(a.frequencyBinCount);
  a.getFloatFrequencyData(stSpec.fd);
  const fd = stSpec.fd, nyq = capture.actx.sampleRate / 2, bins = a.frequencyBinCount, F0 = 40, F1 = 16000, N = stSpec.out.length;
  for (let b = 0; b < N; b++) {
    const f1 = F0 * Math.pow(F1 / F0, b / N), f2 = F0 * Math.pow(F1 / F0, (b + 1) / N);
    const i1 = Math.max(1, Math.floor(f1 / nyq * bins)), i2 = Math.min(bins, Math.max(i1 + 1, Math.ceil(f2 / nyq * bins)));
    let db = -140; for (let i = i1; i < i2; i++) if (fd[i] > db) db = fd[i];
    db += 3 * Math.log2((f1 + f2) / 2 / 1000);                  // tilted up to the highs, as the rack's spectrum
    stSpec.out[b] = Math.max(0, Math.min(1, (db + 72) / 60));
  }
  return stSpec.out;
}

// ── the display ──
function stereoOpen(on) {
  stereoMode = on;
  document.body.classList.toggle('stereo', on);
  if (on && radioPlaying() && stereoCfg.mode !== 'radio') { stereoCfg.mode = 'radio'; savePrefs(); }   // the tuner's radio goes on here
  else if (on && cdPlaying() && stereoCfg.mode !== 'cd') { stereoCfg.mode = 'cd'; savePrefs(); }        // and the DC-90's CD
  else if (on && musicPlaying() && stereoCfg.mode !== 'music') { stereoCfg.mode = 'music'; savePrefs(); }   // and the DM-90's music (7.10.4)
  if (on) stereoFrontApply();
  if (on && !stereoDisplay && (typeof Deck90Display === 'function' || typeof Deck90DoubleDin === 'function')) {
    stereoDisplayMake();
    if (stereoCfg.mode === 'cd' && !cdPlaying()) cdAsk();       // (a disc already playing in the rack's DC-90 goes on)
  }
  if (!on) {
    // the stereo off: its radio and CD too (the radio goes on in the rack's tuner, when it's there)
    if ((radioPlaying() || radioNow) && !(typeof tunerKeeps === 'function' && tunerKeeps())) radioStop();
    if (!(typeof cdUnitKeeps === 'function' && cdUnitKeeps())) {
      cdStop();
      // 7.10.14: the PC's player the CD paused plays again (the DC-90 isn't going on with it)
      if (typeof cdUnitResumePc !== 'undefined' && cdUnitResumePc && !cdUnitPower) { cdUnitResumePc = false; if (window.nowPlaying) window.nowPlaying.cmd('play'); }
    }
    if (musicPlaying() && !(typeof jbKeeps === 'function' && jbKeeps())) musicStop();   // 7.10.4: the DM-90's music goes on in the rack
    if (stereoDisplay) { stereoDisplay.destroy(); stereoDisplay = null; }
  }
  stereoPaint();
}
// 7.10.21: LOCAL lights on the display while a station from LOC's list plays (finder.js keeps their addresses);
// 7.10.23: and in the LOCAL band
const stereoLocal = () => radioMem.band === RADIO_LOCAL && radioMem.slot > 0 || !!(radioNow && typeof rfLocal === 'object' && rfLocal.has(radioNow.url));
// LOC: the LOCAL band, the 12 most heard of the weather's city (found again for another city or after a few days);
// on it already, back to the band before
let stereoLocBusy = false;
async function stereoLoc() {
  if (radioMem.band === RADIO_LOCAL) { radioLocalBack(); toast('LOC · de vuelta a <span>' + radioMem.band + '</span>', 1500); return stereoText(true); }
  const place = typeof clockCfg === 'object' ? clockCfg.place : null;
  if (!place) { toast('LOC · poné tu ciudad en el clima (<span>⚙ PANTALLA → RELOJ</span>) y LOC te trae sus radios', 3500); return; }
  if (stereoLocBusy) return;
  if (radioLocalStale(place)) {
    stereoLocBusy = true;
    toast('LOC · buscando las radios de <span>' + place.name.replace(/[<>&]/g, '') + '</span>…', 2500);
    const r = await radioLocalFind(place);
    stereoLocBusy = false;
    if (!r) { toast('LOC · ⚠ no pude buscar: ¿hay internet?', 2500); return; }
    if (!r.length) { toast('LOC · no encontré radios de ' + place.name.replace(/[<>&]/g, '') + ': probá SCAN apretado', 3000); return; }
  }
  radioLocalGo();
  toast('LOCAL · las radios de <span>' + place.name.replace(/[<>&]/g, '') + '</span> · LOC otra vez para volver; apretado, la lista entera', 3000);
  stereoText(true);
}
function toggleStereo() {
  if (window.winCtl && window.winCtl.stereo) window.winCtl.stereo();
  else setMini(!stereoMode, 'stereo');
}
function stereoPaint() {
  const p = document.getElementById('stereo');
  const look = stereoLook(), d = document.getElementById('stDisplay');
  p.style.setProperty('--st-hue', (look ? 0 : STEREO_HUES[stereoCfg.color - 1]) + 'deg');
  d.className = d.className.replace(/\s*\blook(-[a-z]+)?\b/g, '') + (look ? ' look look-' + look.id + (look.light ? ' look-light' : '') : '');
  p.querySelector('.st-face').dataset.face = look && look.face || '';   // 7.9.21: the looks that change the whole front
  p.style.setProperty('--st-dim', STEREO_DIM[stereoCfg.dim]);
  p.classList.toggle('aux-on', !!capture.running || radioPlaying() || cdPlaying() || musicPlaying());   // 7.10.30: the DM-90's music too
}
// DISP's words, and the line under them: what's playing in this mode
function stereoTemp() {
  if (typeof wx === 'undefined' || !wx || typeof wx.temp !== 'number' || Date.now() - wxAt > 3 * 3600e3) return '';
  return Math.round(wx.temp) + '°C';
}
// what the mode plays is sounding (7.10.4: the DM-90's music is a mode too: SERVER)
const stereoLive = () => stereoCfg.mode === 'radio' ? radioPlaying() : stereoCfg.mode === 'cd' ? cdPlaying() : stereoCfg.mode === 'music' ? musicPlaying() : stereoPlaying();
function stereoDispText() {
  if (stereoFlash.until > Date.now()) return stereoFlash.text;   // the volume, for a moment
  let d = stereoCfg.disp;
  if (d === 'clocktemp') d = stereoTemp() && Math.floor(Date.now() / 4000) % 2 ? 'temp' : 'clock';   // 4 s each
  if (d === 'clock') { const t = new Date(); return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }
  if (d === 'temp') return stereoTemp() || 'NO WEATHER';
  if (d === 'time') {
    if (stereoCfg.mode === 'radio') return 'LIVE';
    const i = stereoInfo();
    if (stereoCfg.mode === 'cd') return i.length ? String(i.number).padStart(2, '0') + '  -' + mmss(Math.max(0, i.length - cdPosition())) : '--:--';
    if (stereoCfg.mode === 'music') return i.length ? String(i.number).padStart(2, '0') + '  -' + mmss(Math.max(0, i.length - musicAudio.currentTime)) : '--:--';
    const dur = np && np.dur > 0 ? np.dur : 0, pos = np ? npPosition() : 0;
    return stereoPlaying() ? (dur ? '-' + mmss(Math.max(0, dur - pos)) : mmss(pos)) : '--:--';
  }
  return '';
}
// 7.9.21: VOL ▲ ▼ and ATT write the volume big on the display for two seconds ("VOL 24"), Windows' own number
const stereoFlash = { text: '', until: 0 };
function stereoFlashSay(text) { stereoFlash.text = text; stereoFlash.until = Date.now() + 2000; stereoText(true); }
if (window.nowPlaying && window.nowPlaying.onVolume) window.nowPlaying.onVolume(v => {
  if (!v || !stereoMode || stereoFlash.until < Date.now() - 1500) return;   // only an answer to the stereo's own keys
  stereoFlashSay(v.mute ? 'ATT' : v.vol >= 0 ? 'VOL ' + v.vol : stereoFlash.text);
});
// 7.9.21: the small print at the bottom: the song's number and length (the time left counts down there) and the
// quality: the radio's stream ("MP3 128"), an audio CD's PCM ("CD 16/44"), a disc of files their format (FLAC, MP3)
function stereoInfo() {
  if (stereoCfg.mode === 'radio') return { quality: radioPlaying() && !radioTrouble ? radioQuality(radioNow) : '' };
  if (stereoCfg.mode === 'music') {
    const m = musicNow();
    const source = { server: 'SRV', pc: 'PC', usb: 'USB' }[m && m.src || musicModes.source];   // 7.10.24: what plays, under PLAY (it said CD)
    return m ? { number: musicPos + 1, length: isFinite(musicAudio.duration) ? musicAudio.duration : m.len || 0, quality: musicQualityShort(m.media), source } : { source };
  }
  if (stereoCfg.mode !== 'cd' || !cdInfo || !cdInfo.present) return {};
  const files = cdFiles();
  if (files.length) return { number: cdFile + 1, length: isFinite(cdAudio.duration) ? cdAudio.duration : 0, quality: cdQuality(), disc: true };
  const tr = cdAudioTracks(), n = cdState.track || (tr[0] && tr[0].n) || 0, t = tr.find(x => x.n === n);
  return tr.length ? { number: n, length: t && t.len || 0, quality: cdQuality(), disc: true } : {};
}
const stereoWxRange = sep => wx && typeof wx.max === 'number' && typeof wx.min === 'number'
  ? 'MAX ' + Math.round(wx.max) + '°' + sep + 'MIN ' + Math.round(wx.min) + '°' : '';
const stereoWxLine2 = () => stereoCfg.disp === 'temp' && stereoTemp() ? stereoWxRange(' · ') : '';   // the double DIN's second line
function stereoContext() {
  const d = stereoCfg.disp;
  if (d === 'temp' && stereoTemp() && typeof clockCfg === 'object' && clockCfg.place) {
    // 7.10.42: the place and the sky in words; the day's highest and lowest as MAX and MIN (the displays' letters have
    // no arrows: ↑ ↓ came out as ?), on the double DIN's line under it, on the DP940's taking turns (4 s each)
    const range = stereoDd() ? '' : stereoWxRange(' · ');
    return range && Math.floor(Date.now() / 4000) % 2 ? range : [clockCfg.place.name, wx && WX_TEXT[wx.code] || ''].filter(Boolean).join(' · ');
  }
  if (stereoCfg.mode === 'radio') { const st = radioNow || radioMem[radioMem.band][(radioMem.slot || 1) - 1]; return st ? (st.freq ? radioMem.band + ' ' + st.freq + ' · ' : '') + st.name : radioMem.band; }
  if (stereoCfg.mode === 'music') { const m = musicNow(); return m ? m.name + (m.artist ? ' · ' + m.artist : '') : 'DM-90'; }
  if (stereoCfg.mode === 'cd') {
    if (cdFiles().length) return String(cdFiles()[cdFile] || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
    const n = cdAudioTracks().length ? cdState.track || cdAudioTracks()[0].n : 0, song = n && cdSongName(n);
    return song ? song.title + (song.artist ? ' · ' + song.artist : '') : n ? 'CD · TRACK ' + String(n).padStart(2, '0') : 'CD';
  }
  return np && np.title ? np.title + (np.artist ? ' · ' + np.artist : '') : '';
}
const stereoPlaying = () => capture.running && (np ? npPlaying() : audible());
// 7.10.43: the DE-90 shaping the sound (on, and not flat): the display's LOUD lights red
const stereoLoud = () => !!(eqState && eqState.on && eqState.gains.some(g => g !== 0));
function stereoText(force) {
  if (!stereoDisplay) return;
  let key;
  const dd = stereoDd();
  if (typeof stereoDisplay.setLoud === 'function') stereoDisplay.setLoud(stereoLoud());   // 7.10.43: LOUD with the DE-90
  if (dd) { const t = new Date(); stereoDisplay.setClock(String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0')); stereoDisplay.setTemp(stereoTemp()); }
  const extra = stereoDispText();
  if (extra) {                                                 // DISP: the time, the temperature, BPM or loudness
    key = 'disp|' + stereoCfg.mode + '|' + extra + '|' + stereoContext() + '|' + stereoWxLine2() + '|' + radioPlaying() + '|' + JSON.stringify(stereoInfo());
    if (key !== stereoShown || force) {
      stereoShown = key;
      if (stereoCfg.mode === 'radio') {                        // the radio keeps its own screen, the words in place of the dial
        stereoDisplay.setPlayback(false);
        stereoDisplay.setRadio({ band: '', frequency: extra, preset: radioMem.slot || 1, live: radioPlaying(), name: stereoContext(), line2: dd ? stereoWxLine2() : '', mono: radioMem.band === 'AM', local: stereoLocal(), quality: stereoInfo().quality || '' });
      } else stereoDisplay.setTrack({ title: extra, artist: stereoContext(), ...(dd ? { album: stereoWxLine2() } : {}), playing: true, ...stereoInfo() });
    }
    stereoDisplay.setElapsed(stereoCfg.mode === 'cd' ? cdPosition() : stereoCfg.mode === 'music' ? musicAudio.currentTime || 0 : stereoCfg.mode === 'pc' && np ? npPosition() : 0);
    if (!(stereoLive())) stereoDisplay.setLevels(0, 0);
    stereoPaint(); return;
  }
  if (stereoCfg.mode === 'music') {                            // 7.10.4: the DM-90's song, as the CD's
    const m = musicNow(), info = stereoInfo();
    const ready = musicSourceReady(), src = musicModes.source;
    const title = m ? m.name : ready ? musicSourceName() : { server: 'NO SERVER', pc: 'NO FOLDERS', usb: 'NO USB' }[src];
    const artist = m ? (dd ? m.artists || m.artist || '' : [m.artists || m.artist, m.album].filter(Boolean).join(' · ')) + (musicPaused() ? ' · PAUSE' : '')
      : ready ? 'DM-90 · SEL PLAYS IT ALL AT RANDOM · BAND: SERVER, PC, USB' : src === 'usb' ? 'PLUG IN A PENDRIVE · BAND: SERVER, PC, USB' : 'DM-90 · SETUP IN THE RACK · BAND: SERVER, PC, USB';
    // 7.10.30: the double DIN's second line: the album, its year, and where the song is in the queue
    const album = m ? [m.album, m.year || '', musicQueue.length > 1 ? (musicPos + 1) + '/' + musicQueue.length : ''].filter(Boolean).join(' · ') : '';
    key = 'music|' + title + '|' + artist + '|' + album + '|' + JSON.stringify(info);
    if (key !== stereoShown || force) { stereoShown = key; stereoDisplay.setTrack({ title, artist, album, playing: true, ...info }); }
    stereoDisplay.setElapsed(musicAudio.currentTime || 0);
    if (!musicPlaying()) stereoDisplay.setLevels(0, 0);
  } else if (stereoCfg.mode === 'cd') {
    let title, artist = '', album = '', playing = true;
    const tr = cdAudioTracks(), files = cdFiles();
    if (!cdInfo) title = 'READING';
    else if (cdInfo.none === 'windows') { title = 'WINDOWS ONLY'; artist = 'THE CD DRIVE WORKS ON WINDOWS'; }
    else if (!cdInfo.drive) { title = 'NO CD DRIVE'; artist = 'CONNECT A CD DRIVE AND PRESS MODE'; }
    else if (!cdInfo.present) { title = 'NO DISC'; artist = 'INSERT A DISC AND PRESS THE SLOT'; }
    else if (files.length) {
      const f = String(files[cdFile] || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
      title = f || 'MP3'; artist = 'DISC · ' + (cdFile + 1) + '/' + files.length;
    } else if (tr.length) {
      const n = cdState.track || tr[0].n, total = tr.reduce((a, t) => a + (t.len || 0), 0), song = cdSongName(n);
      if (song) { title = song.title; artist = song.artist + (dd ? '' : ' · ' + String(n).padStart(2, '0')) + (cdState.state === 'paused' ? ' · PAUSE' : ''); }
      else { title = 'TRACK ' + String(n).padStart(2, '0'); artist = 'CD · ' + tr.length + ' TRACKS · ' + mmss(total) + (cdState.state === 'paused' ? ' · PAUSE' : ''); }
      album = [cdNames && cdNames.album, tr.length + ' TRACKS · ' + mmss(total)].filter(Boolean).join(' · ');   // 7.10.30: the double DIN's second line
    } else { title = 'NO AUDIO'; artist = 'THIS DISC HAS NO MUSIC'; }
    const info = stereoInfo();
    key = 'cd|' + title + '|' + artist + '|' + album + '|' + JSON.stringify(info);
    if (key !== stereoShown || force) { stereoShown = key; stereoDisplay.setTrack({ title, artist, album, playing, ...info }); }
    stereoDisplay.setElapsed(cdPosition());
    if (!cdPlaying()) stereoDisplay.setLevels(0, 0);
  } else if (stereoCfg.mode === 'radio') {
    const st = radioNow || (radioMem[radioMem.band][(radioMem.slot || 1) - 1]) || RADIO_DEFAULTS[0];
    const live = radioPlaying();
    const freq = st.freq ? st.freq : shortName(st.name).toUpperCase();
    const q = stereoInfo().quality || '', song = radioSong();
    // the line under the frequency is short: the song, and every few seconds the station (7.9.21: the quality is
    // at the bottom now; a station that dropped says so)
    const trouble = radioNow && radioTrouble === 'retry' ? 'RECONNECTING…' : radioNow && radioTrouble === 'lost' ? 'NO SIGNAL' : '';
    // 7.10.30: the double DIN has two lines: the song (or the station), and under it the station and its country
    const line = trouble || (!live ? '' : dd ? song || st.name : song && Math.floor(Date.now() / 4000) % 3 !== 2 ? song : st.name);
    const line2 = dd && live ? [song || trouble ? st.name : '', st.cc, stereoLocal() ? 'LOCAL' : ''].filter(Boolean).join(' · ') : '';
    key = 'radio|' + radioMem.band + '|' + freq + '|' + live + '|' + radioMem.slot + '|' + line + '|' + line2 + '|' + q;
    if (key !== stereoShown || force) {
      stereoShown = key;
      stereoDisplay.setPlayback(false);
      stereoDisplay.setRadio({ band: radioMem.band, frequency: freq, preset: radioMem.slot || 1, live, name: line, line2, mono: radioMem.band === 'AM', local: stereoLocal(), quality: q });
    }
  } else {
    const playing = stereoPlaying();
    let title = '', artist = '';
    if (playing) {
      const song = np && np.title ? np.title : activeSource === 'demo' ? 'DEMO 124 BPM' : activeSource === 'mic' ? 'MICROPHONE' : 'PC AUDIO';
      artist = np && np.artist ? np.artist : '';
      title = song;
    }
    key = 'pc|' + playing + '|' + title + '|' + artist;
    if (key !== stereoShown || force) {
      stereoShown = key;
      if (playing) stereoDisplay.setTrack({ title, artist, album: np && [np.album, np.year].filter(Boolean).join(' · ') || '', playing: true });
      else { stereoDisplay.setRadio({ band: 'FM1', frequency: '102.3', preset: 12, live: false, name: '', mono: false, quality: '' }); stereoDisplay.setPlayback(false); }
    }
    if (playing) stereoDisplay.setElapsed(np ? npPosition() : 0);
  }
  stereoPaint();
}
// The stereo's own meters (7.8.1): lively like a car stereo's, not a VU. Each frame's level (the analyser's
// ~40 ms RMS, before any VU ballistics) is shown around the music's own loudness of the last few seconds:
// that loudness sits a little above the middle, the beats and the quiet moments swing above and below it,
// whatever the master's level. The display adds a quick rise and a short fall.
let stAvg = -20, stAt = 0;
function stereoLevels(now) {
  const dt = stAt ? Math.min(200, now - stAt) : 16; stAt = now;
  const L = vu.L.dbfs, R = vu.R.dbfs, loud = Math.max(L, R);
  if (loud > -60) stAvg += (loud - stAvg) * (1 - Math.exp(-dt / 2500));
  const f = d => d < -60 ? 0 : Math.max(0, Math.min(1, (d - (stAvg - 8)) / 13));
  stereoDisplay.setLevels(f(L), f(R));
}
// every frame from the loop: the meters (smoothed by the display itself); the words a few times a second
function stereoFeed(now) {
  if (!stereoDisplay) return;
  if (stereoLive()) stereoLevels(now);
  if (stereoDd()) stereoDisplay.setSpectrum(stereoLive() ? stereoSpectrum() : null);   // 7.10.30
  if (now - stereoTextAt > 250) { stereoTextAt = now; stereoText(); }
}
setInterval(() => { if (stereoMode && !capture.running) stereoText(); }, 500);   // the loop sleeps with nothing running

// The stereo on the phone (7.9.4): the phone draws its own DP940 display; this says what to put on it, by running
// the PC's stereoText into a recorder in place of the real display, so both say exactly the same.
function phoneStereoView() {
  const rec = { kind: '', setRadio(o) { this.kind = 'radio'; this.radio = o; }, setTrack(o) { this.kind = 'track'; this.track = o; },
    setPlayback(p) { this.playback = p; }, setElapsed(s) { this.elapsed = s; }, setLevels() {} };
  const keepDisplay = stereoDisplay, keepShown = stereoShown;
  stereoDisplay = rec; stereoShown = '';
  try { stereoText(true); } finally { stereoDisplay = keepDisplay; stereoShown = keepShown; }
  const look = stereoLook();
  return {
    kind: rec.kind, radio: rec.radio || null, track: rec.track || null, elapsed: Math.floor(rec.elapsed || 0),
    live: stereoLive(),
    hue: look ? 0 : STEREO_HUES[stereoCfg.color - 1], dim: STEREO_DIM[stereoCfg.dim],
    look: look ? look.id : '', light: !!(look && look.light), face: look && look.face || '', aux: !!capture.running || radioPlaying() || cdPlaying() || musicPlaying(),
  };
}
const PHONE_STEREO_KEYS = ['volup', 'voldown', 'att', 'sel', 'mode', 'disp', 'band', 'hdb', 'sdm', 'scan', 'prev', 'next', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'slot', 'eject'];
if (window.phoneDisplay && window.phoneDisplay.onStereoKey) window.phoneDisplay.onStereoKey((k, hold) => {
  if (PHONE_STEREO_KEYS.includes(k) && !(k === 'scan' && hold)) stereoKey(k, !!hold);   // the search is typed on the PC
});

// ── the keys ──
// Changing mode pauses what the mode you leave was playing, and coming back to it picks it up again:
// the player's song (PC), the CD where it was; the radio, a live stream, is tuned again. Returns true when the
// CD was picked up again (then the drive needn't be read).
const stereoResume = { pc: false, cd: false, music: false };
function stereoSwitch(next) {
  const from = stereoCfg.mode;
  if (from === 'pc' && npPcPlaying() && window.nowPlaying) { window.nowPlaying.cmd('pause'); stereoResume.pc = true; }
  if (from === 'radio') radioStop();
  if (from === 'cd' && cdPlaying() && cdState.state !== 'paused') { cdPauseHere(); stereoResume.cd = true; }   // 7.10.14: seeking too, through the core
  if (from === 'music' && musicPlaying()) { musicPauseHere(); stereoResume.music = true; }
  stereoCfg.mode = next; savePrefs();
  if (next === 'music' && stereoResume.music) { stereoResume.music = false; musicToggle(); toast('MODE · <span>SERVER</span> · sigue donde estaba', 1600); return true; }
  if (next === 'pc' && stereoResume.pc) { stereoResume.pc = false; if (window.nowPlaying) window.nowPlaying.cmd('play'); }
  if (next === 'cd' && stereoResume.cd) {
    stereoResume.cd = false;
    if ((cdFiles().length && cdAudio.getAttribute('src')) || cdState.state === 'paused') { if (typeof cdUnitTakeSound === 'function') cdUnitTakeSound(); cdToggle(); }
    else return false;
    toast('MODE · <span>CD</span> · sigue donde estaba', 1600);
    return true;                                                // picked up again: no need to read the drive
  }
  return false;
}
// VOL ▲ is one step of Windows' volume (2 %); VOL ▼ three at once (6 %), so turning it down is quick, as in a car
const STEREO_VOL_DOWN = 3;
function stereoVolume(step) {
  if (!window.nowPlaying) { toast('El volumen se maneja desde el programa en Windows.', 2400); return; }
  stereoFlashSay(step > 0 ? 'VOL +' : step < 0 ? 'VOL -' : 'ATT');   // until Windows says the number
  if (step < 0) { for (let i = 0; i < STEREO_VOL_DOWN; i++) window.nowPlaying.cmd('voldown'); return; }
  window.nowPlaying.cmd(step > 0 ? 'volup' : 'mute');
  if (!step) toast('ATT · <span>silencio</span> (otra vez para volver)', 1400);
}
let stereoMemo = 0, stereoTray = false;
function stereoKey(k, hold) {
  if (k === 'volup') return stereoVolume(1);
  if (k === 'voldown') return stereoVolume(-1);
  if (k === 'att') return stereoVolume(0);
  if (k === 'pwr') return hold ? stereoFrontNext() : toggleStereo();   // 7.10.30: held, the other front
  if (k === 'eject') {
    if (!window.cdrom) { toast('La bandeja se abre desde el programa en Windows.', 2400); return; }
    // 7.10.14: ⏏ again (or SLOT) closes it, and the disc that comes in plays (core/cd.js reads it once it has spun up)
    if (stereoTray) { stereoTray = false; cdClose(); toast('⏏ · <span>cerrando</span> y leyendo el disco…', 1800); return stereoText(true); }
    stereoTray = true; cdEject(); toast('⏏ · <span>bandeja abierta</span> (⏏ otra vez la cierra)', 1800); return stereoText(true);
  }
  // 7.10.34: AUX, as in a car: the other source, here what plays on the computer (Spotify, the browser…), straight
  if (k === 'aux') {
    if (stereoCfg.mode === 'pc') { toast('AUX · <span>PC</span>: ya suena lo de la computadora', 1400); return; }
    stereoSwitch('pc');
    toast('AUX · <span>PC</span>: lo que suena en la computadora (MODE: radio, CD, música)', 2000);
    return stereoText(true);
  }
  if (k === 'mode' || k === 'slot') {
    const next = k === 'slot' ? 'cd' : { pc: 'radio', radio: 'cd', cd: 'music', music: 'pc' }[stereoCfg.mode];
    if (next === stereoCfg.mode) {                              // SLOT in CD mode: the tray closed, or the disc read again
      if (stereoTray) { stereoTray = false; cdClose(); return stereoText(true); }
      if (!cdPlaying()) cdAsk(); else toast('CD · <span>sonando</span>', 1000);   // 7.10.14: playing, it goes on
      return;
    }
    const resumed = stereoSwitch(next);
    if (next === 'pc') toast('MODE · <span>PC</span>: lo que suena en la computadora', 1800);
    else if (next === 'radio') { toast('MODE · <span>RADIO</span> por internet', 1600); if (radioNow) radioTune(radioNow); else radioMemory(radioMem.slot || 1); }
    else if (next === 'music') { if (!resumed) toast('MODE · <span>' + musicSourceName() + '</span>: la música del DM-90' + (musicSourceReady() ? ' (SEL la pone; BAND: servidor, PC o USB)' : musicModes.source === 'usb' ? ' · enchufá un pendrive (BAND: servidor o PC)' : ' · elegila con SETUP en el rack (BAND: servidor, PC o USB)'), 2600); }
    else if (!resumed) { toast('MODE · <span>CD</span> · leyendo la lectora…', 1600); cdAsk(); }
    return stereoText(true);
  }
  if (k === 'disp') {
    stereoCfg.disp = STEREO_DISP[(STEREO_DISP.indexOf(stereoCfg.disp) + 1) % STEREO_DISP.length]; savePrefs();
    toast('DISP · <span>' + STEREO_DISP_NAME[stereoCfg.disp] + '</span>' + (stereoCfg.disp === 'temp' && !stereoTemp() ? ' · prendé el clima en ⚙ PANTALLA → RELOJ' : ''), stereoCfg.disp === 'temp' && !stereoTemp() ? 3200 : 1500);
    return stereoText(true);
  }
  if (k === 'hdb' && hold) return stereoFrontNext();            // 7.10.31: held, the other front too (as on Android, where PWR held is SLEEP)
  if (k === 'hdb') { stereoCfg.dim = (stereoCfg.dim + 1) % STEREO_DIM.length; savePrefs(); toast('HDB · brillo <span>' + STEREO_DIM_NAME[stereoCfg.dim] + '</span>', 1200); return stereoPaint(); }
  if (k === 'sdm') {
    stereoCfg.color = (stereoCfg.color - 1 + (hold ? STEREO_COLORS - 1 : 1)) % STEREO_COLORS + 1; savePrefs();   // held: the one before
    const look = stereoLook();
    toast('SDM ' + stereoCfg.color + '/' + STEREO_COLORS + ' · <span>' + (look ? look.name + '</span>: ' + look.say : 'COLOR ' + stereoCfg.color + '</span>'), look ? 2000 : 1200);
    return stereoPaint();
  }
  // 7.10.24: BAND in the DM-90's mode is its SOURCE: SERVER → PC → USB
  if (k === 'band' && !hold && stereoCfg.mode === 'music') { jbSourceNext(); return stereoText(true); }
  // 7.10.12: BAND held is A.MEM (printed under it): the next number keeps the station playing, as the tuner's MEMO
  if (k === 'band' && hold) {
    if (!radioNow) { toast('Primero sintonizá una radio (TUNE) y después BAND apretado y el número', 2600); return; }
    clearTimeout(stereoMemo); stereoMemo = setTimeout(() => { stereoMemo = 0; }, 6000);
    toast('A.MEM · tocá el <span>1–6</span> donde guardarla (mantenelo apretado para el <span>7–12</span>)', 2600);
    return;
  }
  if (k === 'band') {
    radioMem.band = radioMem.band === RADIO_LOCAL ? radioMem.lastBand : RADIO_BANDS[(RADIO_BANDS.indexOf(radioMem.band) + 1) % RADIO_BANDS.length]; radioMem.slot = 0; saveRadio();   // 7.10.23: LOCAL goes back
    toast('BAND · <span>' + radioMem.band + '</span> · doce memorias (1–6, y 7–12 manteniendo apretado)', 1800);
    return stereoText(true);
  }
  if (/^m[1-6]$/.test(k) && stereoCfg.mode === 'cd') {     // on a CD the numbers are its tracks: 1–6, held 7–12 (printed above them)
    const n = Number(k[1]) + (hold ? 6 : 0);
    if (cdFiles().length) { if (n <= cdFiles().length) cdPlayFile(n - 1); else toast('El disco tiene ' + cdFiles().length + ' archivos', 1600); return; }
    const tr = cdAudioTracks();
    if (tr.some(t => t.n === n)) { cdGo(n); toast('TRACK · <span>' + String(n).padStart(2, '0') + '</span>', 1200); }
    else toast(tr.length ? 'El CD tiene ' + tr.length + ' pistas' : 'No hay un CD de audio', 1600);
    return;
  }
  if (/^m[1-6]$/.test(k)) {                                        // 7.10.12: held, 7–12; after A.MEM, kept there
    if (stereoCfg.mode !== 'radio') stereoSwitch('radio');
    const store = !!stereoMemo; clearTimeout(stereoMemo); stereoMemo = 0;
    return radioMemory(Number(k[1]) + (hold ? 6 : 0), store);
  }
  const radio = stereoCfg.mode === 'radio';
  if (stereoCfg.mode === 'music' && (k === 'sel' || k === 'prev' || k === 'next')) {   // 7.10.4: the DM-90's queue
    if (k === 'sel') {
      if (musicQueue.length || musicAudio.getAttribute('src')) musicToggle();
      else if (musicSourceReady()) musicShuffleAll().then(n => n && toast('SHUFFLE ALL · <span>' + n.toLocaleString('es-AR') + ' temas</span> al azar', 2000)).catch(() => {});
      else toast('MÚSICA · <span>' + (musicModes.source === 'usb' ? 'enchufá un pendrive' : musicModes.source === 'pc' ? 'elegí tus carpetas' : 'conectá Jellyfin') + '</span> con SETUP en el DM-90 del rack', 2400);
    } else if (k === 'next') musicNext(); else musicPrev();
    return;
  }
  if (stereoCfg.mode === 'cd' && (k === 'sel' || k === 'prev' || k === 'next')) {
    if (k === 'sel') cdToggle(); else cdTrack(k === 'next' ? 1 : -1);
    return;
  }
  if (k === 'sel') {
    // 7.10.13: the radio "paused" is stopped and waiting (a live stream doesn't wait): ▶ tunes it back (tuner.js's source)
    if (radio) {
      const src = npSources.find(x => x.name === 'radio');
      if (radioPlaying()) { src.cmd('pause'); toast('RADIO · <span>pausa</span>', 1200); }
      else if (tunerHeld) src.cmd('play');
      else if (radioNow) radioTune(radioNow); else radioMemory(radioMem.slot || 1);
    }
    else if (window.nowPlaying) window.nowPlaying.cmd('toggle');
    return;
  }
  if (k === 'prev' || k === 'next') {
    if (radio) { radioScanSet(false); return radioStep(k === 'next' ? 1 : -1); }
    if (window.nowPlaying) window.nowPlaying.cmd(k);
    return;
  }
  if (k === 'scan' && hold) {                                      // 7.10.18: held, any station in the world (as on the DT-90)
    if (!radio) stereoSwitch('radio');
    radioScanSet(false);
    return rfOpen(true);
  }
  if (k === 'loc') {                                               // 7.10.20: LOC, the radios of the weather's place
    if (!radio) stereoSwitch('radio');
    radioScanSet(false);
    if (hold) return rfNear();                                     // held: the whole list, in the search
    return stereoLoc();                                            // 7.10.23: LOCAL, as on Deck 90 for Android
  }
  if (k === 'scan') {
    if (!radio) stereoSwitch('radio');
    if (radioScan) { radioScanSet(false); toast('SCAN · <span>te quedás en esta</span>', 1500); }
    else { radioScanSet(true); toast('SCAN · <span>8 s de cada radio</span>, SCAN otra vez para quedarte; apretado, buscás cualquier radio', 2400); }
  }
}

(function () {
  const p = document.getElementById('stereo');
  // a key: a click; the memories also know a long press (1 s keeps the station there), and SDM (1 s: the look before)
  // VOL ▲ ▼ act on the press and repeat while held (every 0.1 s after 0.35 s)
  let holdT = 0, held = false, volT = 0;
  p.addEventListener('pointerdown', e => {
    const b = e.target.closest('.st-hot'); if (!b) return;
    b.classList.add('down'); held = false;
    if (/^vol(up|down)$/.test(b.dataset.st)) {
      held = true; stereoKey(b.dataset.st, false);
      volT = setTimeout(function rep() { stereoKey(b.dataset.st, false); volT = setTimeout(rep, 100); }, 350);
      return;
    }
    if (/^(m[1-6]|sdm|band|scan|loc|pwr|hdb)$/.test(b.dataset.st)) holdT = setTimeout(() => { held = true; stereoKey(b.dataset.st, true); }, 1000);
  });
  const up = e => { clearTimeout(holdT); clearTimeout(volT); p.querySelectorAll('.st-hot.down').forEach(b => b.classList.remove('down')); };
  p.addEventListener('pointerup', up); p.addEventListener('pointerleave', up); p.addEventListener('pointercancel', up);
  p.addEventListener('click', e => {
    const b = e.target.closest('.st-hot'); if (!b) return;
    if (held) { held = false; return; }
    stereoKey(b.dataset.st, false);
  });
  // the wheel anywhere on the front: the volume, like turning the knob
  p.addEventListener('wheel', e => { e.preventDefault(); stereoVolume(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  stereoPaint();
})();

// the radio and the CD (src/core) say what changed; in CD mode a disc that comes in plays, as in a car
deck.on('radio', () => stereoText(true));
deck.on('cd', () => stereoText(true));
deck.on('music', () => { if (stereoCfg.mode === 'music') stereoText(true); });
// 7.10.14: as the DC-90 starts it (cdUnitStart): taking the sound, through cdGo; a disc read again while it plays goes on
deck.on('cd-disc', () => {
  if (stereoCfg.mode !== 'cd' || !stereoMode || cdPlaying()) return;
  stereoTray = false;
  if (typeof cdUnitStart === 'function') cdUnitStart();
});
