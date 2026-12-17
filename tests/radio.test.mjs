// The radio through the program's own proxy: the song the station sends and its quality reach the tuner, the
// car stereo and the phone; the phone's keys work the PC.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch } from './lib/app.mjs';
import { startStation, SONGS, ADS } from './lib/station.mjs';

let station, d;
const until = async (f, ms, what) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await new Promise(r => setTimeout(r, 250))) { const v = await f(); if (v) return v; } assert.fail('waited ' + ms + ' ms for ' + what); };
const tunerShows = () => d.win.evaluate(() => { const r = tuner.getState().radio; return { name: r.name, text: r.text, quality: r.quality }; });

before(async () => {
  station = await startStation();
  process.env.DECK90_RP_API = station.base + '/rp?chan=';         // 7.10.28: Radio Paradise's page, pretended
  process.env.DECK90_ITUNES = station.base + '/itunes';           // 7.10.49: iTunes Search, pretended
  d = await launch({ station });
  await d.win.evaluate(base => {
    radioMem.FM1[0] = { name: 'Test FM', freq: '99.1', q: 'Test FM', cc: 'AR', url: base + '/s' };
    radioMem.FM1[1] = { name: 'Sin BR', freq: '', q: 'Sin BR', cc: 'AR', url: base + '/nobr' };
    radioMem.band = 'FM1'; radioMem.slot = 1;
  }, station.base);
});
after(async () => { await d?.close(); await station?.close(); });

test('the song and the quality the station sends show on the tuner', async () => {
  await d.win.evaluate(() => tunerKey('power')); await d.wait(4000);
  assert.ok(await d.win.evaluate(() => radioAudio.src.startsWith('http://127.0.0.1:') && !radioAudio.src.includes(':9')), 'through the proxy');
  const { name, quality } = await tunerShows();
  assert.ok(SONGS.some(s => name === 'Test FM · ' + s), name);
  assert.equal(quality, 'MP3 128');
});

test('a station without its rate gets it measured', async () => {
  await d.win.evaluate(() => tunerKey('m2')); await d.wait(14000);
  assert.match((await tunerShows()).quality, /^MP3 1[0-9]{2}$/);
});

test('a break in the stream is bridged: the sound goes on, nothing to reconnect', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(4000);
  await station.drop();
  for (const t0 = Date.now(); Date.now() - t0 < 6000;) {
    assert.equal(await d.win.evaluate(() => radioTrouble), '', 'no RECONNECTING');
    await d.wait(200);
  }
  assert.equal(await d.win.evaluate(() => radioPlaying()), true);
  assert.ok(await d.win.evaluate(() => Date.now() - radioStallAt < 10000), 'the break is noted (SIGNAL one bar less)');
});

test('a station that goes off the air is tuned again by itself (RECONECTANDO), then plays on', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(3000);
  const seen = new Set();
  station.down(9000); await station.drop();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) {
    const s = await d.win.evaluate(() => ({ trouble: radioTrouble, text: tuner.getState().radio.text, playing: radioPlaying() }));
    if (s.trouble) seen.add(s.text);
    if (seen.size && !s.trouble && s.playing) break;
    await d.wait(100);
  }
  assert.ok(seen.has('RECONNECTING…'), [...seen].join());
  assert.equal(await d.win.evaluate(() => radioPlaying() && !radioTrouble), true, 'back on the air');
});

test('a station that does not answer: the one before goes quiet at once, its saved address is kept', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(3000);
  assert.equal(await d.win.evaluate(() => radioPlaying()), true);
  await d.app.evaluate(() => { global.findAnswer = () => []; });
  await d.win.evaluate(base => { radioMem.FM1[5] = { name: 'Muda', freq: '', q: 'Muda', cc: 'AR', url: base + '/gone', hq: 1 }; tunerKey('m6'); }, station.base);
  await d.wait(300);
  assert.equal(await d.win.evaluate(() => radioPlaying() || !radioAudio.paused), false, 'the station before is quiet');
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await d.win.evaluate(() => radioTrouble !== 'lost'); await d.wait(300));
  assert.equal(await d.win.evaluate(() => radioTrouble), 'lost');
  assert.equal(await d.win.evaluate(() => radioMem.FM1[5].url), station.base + '/gone', 'the address stays saved');
  await d.app.evaluate(() => { global.findAnswer = null; });
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(3000);
  assert.equal(await d.win.evaluate(() => radioPlaying()), true);
});

// 7.10.45: no internet when it was chosen, then the internet back: the station starts by itself
test('a station that could not start plays by itself when the internet comes back', async () => {
  await d.app.evaluate(() => { global.findAnswer = () => []; });     // nothing answers: no other stream of it either
  await d.win.evaluate(base => { radioMem.FM1[6] = { name: 'Vuelve', freq: '', q: 'Vuelve', cc: 'AR', url: base + '/gone', hq: 1 }; radioMemory(7); }, station.base);
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await d.win.evaluate(() => radioTrouble !== 'lost'); await d.wait(300));
  assert.equal(await d.win.evaluate(() => radioTrouble), 'lost');
  await d.app.evaluate(() => { global.findAnswer = null; });
  await d.win.evaluate(base => { radioNow.url = base + '/s'; window.dispatchEvent(new Event('online')); }, station.base);
  for (const t0 = Date.now(); Date.now() - t0 < 15000 && !await d.win.evaluate(() => radioPlaying() && !radioTrouble); await d.wait(300));
  assert.equal(await d.win.evaluate(() => radioPlaying() && !radioTrouble), true, 'on the air again');
});

test('the best stream of a station plays: FLAC over AAC over MP3; a saved one is checked once', async () => {
  await d.app.evaluate(() => { global.findAnswer = (q, base) => [
    { name: q + ' 64k', url: base + '/s?aac64', codec: 'AAC', bitrate: 64 },
    { name: q, url: base + '/s?mp3', codec: 'MP3', bitrate: 128 },
    { name: 'Otra Radio', url: base + '/s?otra', codec: 'FLAC', bitrate: 900 },
    { name: q + ' FLAC', url: base + '/s?flac', codec: 'FLAC', bitrate: 0 },
    { name: q + ' HQ', url: base + '/s?aac', codec: 'AAC', bitrate: 192 }]; });
  await d.win.evaluate(() => { radioMem.FM1[2] = { name: 'Nueva', freq: '', q: 'Nueva', cc: 'AR', url: '' }; tunerKey('m3'); });
  await d.wait(4000);
  assert.match(await d.win.evaluate(() => radioMem.FM1[2].url), /\?flac$/);
  // saved before, an MP3 64: a better address of the same station takes its place, once
  await d.app.evaluate(() => { global.finds = []; });
  await d.win.evaluate(base => { radioMem.FM1[3] = { name: 'Vieja', freq: '', q: 'Vieja', cc: 'AR', url: base + '/s?old', codec: 'MP3', kbps: 64 }; tunerKey('m4'); }, station.base);
  await d.wait(4000);
  assert.match(await d.win.evaluate(() => radioMem.FM1[3].url), /\?flac$/);
  assert.equal(await d.win.evaluate(() => radioMem.FM1[3].hq), 1);
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
  await d.win.evaluate(() => tunerKey('m4')); await d.wait(2500);
  assert.deepEqual(await d.app.evaluate(() => global.finds), ['Vieja'], 'looked up once');
  await d.app.evaluate(() => { global.findAnswer = null; });
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
});

test('radio songs go to the header and the history; the deck keys go through the memories', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(4500);
  const head = await d.win.evaluate(() => ({ title: el('npTitle').textContent, artist: el('npArtist').textContent, app: np && np.app }));
  assert.equal(head.app, 'Deck 90 · Radio');
  assert.ok(SONGS.some(s => s === head.artist.split(' · ')[0] + ' - ' + head.title), JSON.stringify(head));
  assert.match(head.artist, /Test FM 99\.1/);
  // ▶▶ on the deck: the next memory of the band, ❚❚ stops it waiting, ▶ puts it back
  await d.win.evaluate(() => npSourceNow.cmd('next')); await d.wait(3000);
  assert.equal(await d.win.evaluate(() => radioMem.slot), 2);
  await d.win.evaluate(() => npSourceNow.cmd('toggle')); await d.wait(1500);
  assert.equal(await d.win.evaluate(() => radioPlaying()), false);
  assert.equal(await d.win.evaluate(() => np && np.status), 'Paused');
  await d.win.evaluate(() => npSourceNow.cmd('play')); await d.wait(3000);
  assert.equal(await d.win.evaluate(() => radioPlaying() && radioMem.slot), 2);
  assert.ok(!(await d.cmds()).some(c => /^(play|pause|toggle|next|prev)$/.test(c)), 'the PC player is left alone');
});

// 7.10.49
test('a radio song\'s cover comes to the header, the studio take, and big with its record and the station', async () => {
  await d.win.evaluate(() => tunerKey('m1'));
  const c = await until(() => d.win.evaluate(() => {
    const a = radioArt();
    return a && el('npCover').classList.contains('on') && el('npCover').src === a.data ? { album: a.album, year: a.year, url: a.url, src: a.data.slice(0, 22), song: radioSong() } : null;
  }), 20000, 'a cover in the header');
  assert.equal(c.album, 'Disco de prueba'); assert.equal(c.year, '1990');
  assert.match(c.url, /\/art\/\d\/600x600bb\.png$/, 'the studio take, at 600 px');
  assert.equal(c.src, 'data:image/png;base64,');
  assert.match(await d.win.evaluate(() => el('npArtist').textContent), /Test FM 99\.1/, 'the station still in the header');
  await d.win.evaluate(() => el('npCover').click());
  const big = await d.win.evaluate(() => ({ on: el('npBig').classList.contains('on'), album: el('npBigAlbum').textContent, q: el('npBigQuality').textContent }));
  assert.ok(big.on); assert.equal(big.album, 'Disco de prueba · 1990'); assert.match(big.q, /TEST FM 99\.1/);
  await d.win.evaluate(() => npBigShow(false));
});

// 7.10.28
test('an Ogg FLAC station names its songs in the stream, Radio Paradise\'s FLAC on its page: the tuner has them', async () => {
  await d.win.evaluate(base => { radioMem.FM1[4] = { name: 'Ogg FM', freq: '', q: 'Ogg FM', cc: 'AR', url: base + '/ogg' }; tunerKey('m5'); }, station.base);
  const seen = new Set();
  for (const t0 = Date.now(); Date.now() - t0 < 12000 && seen.size < 2;) { const t = await d.win.evaluate(() => radioMeta.title); if (t) seen.add(t); await d.wait(200); }
  assert.deepEqual([...seen].sort(), ['Banda Inventada - Tema 1', 'Banda Inventada - Tema 2']);
  assert.equal(await d.win.evaluate(() => radioMeta.codec), 'FLAC');
  // Radio Paradise's FLAC names nothing in the stream: its page says the song
  await d.win.evaluate(base => { radioMem.FM1[5] = { name: 'RP Mellow', freq: '', q: 'RP Mellow', cc: 'US', url: base + '/mellow-flac' }; tunerKey('m6'); }, station.base);
  let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 8000 && !t;) { t = await d.win.evaluate(() => radioMeta.title); await d.wait(200); }
  assert.equal(t, 'Grupo Imaginario - Canción del Paraíso');
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
});

test('Last.fm gets a radio song the right way round: "Song - Artist" stations are turned, and remembered', async () => {
  await d.app.evaluate(({ ipcMain }) => {
    global.order = { as: 0, flip: 900 };
    for (const ch of ['lfm-status', 'lfm-now', 'lfm-scrobble', 'lfm-order']) ipcMain.removeHandler(ch);
    ipcMain.handle('lfm-status', () => ({ hasKey: true, signedIn: true, user: 'damian', sent: 0, queued: 0 }));
    ipcMain.handle('lfm-now', () => {}); ipcMain.handle('lfm-scrobble', () => {});
    ipcMain.handle('lfm-order', () => global.order);
  });
  await d.win.evaluate(() => lfmStatus());
  // the next song's check (a new one: the station changes song every 3 s)
  const turned = () => d.win.evaluate(() => new Promise(done => {
    const t0 = Date.now(), was = lfmCur, iv = setInterval(() => {
      const raw = radioSong();
      if (lfmCur && lfmCur !== was && lfmCur.order === 'done' && raw === lfmCur.key.replace(/^radio\|(.*?)\|(.*)$/, '$1 - $2')) { clearInterval(iv); done({ raw, artist: lfmCur.artist, title: lfmCur.title }); }
      else if (Date.now() - t0 > 4500) { clearInterval(iv); done(null); }
    }, 100);
  }));
  let r = null; for (let i = 0; i < 6 && !r; i++) r = await turned();
  assert.ok(r, 'a song checked');
  assert.equal(r.title + ' - ' + r.artist, r.raw, 'Last.fm knows it the other way round: turned');
  assert.ok(await d.win.evaluate(() => lfmStations['test fm'].flip >= 1), 'the station noted');
  // a song Last.fm doesn't know goes the station's usual way
  await d.win.evaluate(() => { lfmStations['test fm'] = { as: 0, flip: 3 }; });
  await d.app.evaluate(() => { global.order = { as: 0, flip: 0 }; });
  r = null; for (let i = 0; i < 6 && !r; i++) r = await turned();
  assert.ok(r); assert.equal(r.title + ' - ' + r.artist, r.raw);
  await d.app.evaluate(() => { global.order = { as: 4000, flip: 0 }; });
  r = null; for (let i = 0; i < 6 && !r; i++) r = await turned();
  assert.ok(r); assert.equal(r.artist + ' - ' + r.title, r.raw, 'known as sent: as sent');
  await d.app.evaluate(({ ipcMain }) => { ipcMain.removeHandler('lfm-status'); ipcMain.handle('lfm-status', () => ({ hasKey: false, signedIn: false, user: '', sent: 0, queued: 0 })); });
  await d.win.evaluate(() => lfmStatus());
});

test('7.10.39: an HLS station (a list of short pieces, as Delta sends now) plays, straight, not through the proxy', async () => {
  await d.app.evaluate(() => { global.findAnswer = (q, base) => [{ name: q, url: base + '/hls/live.m3u8', codec: 'AAC', bitrate: 48, hls: 1 }]; });
  await d.win.evaluate(() => { radioMem.FM1[4] = { name: 'Delta', freq: '90.3', q: 'Delta 90.3', cc: 'AR', url: '' }; tunerKey('m5'); });
  let on = false;
  for (const t0 = Date.now(); Date.now() - t0 < 15000 && !(on = await d.win.evaluate(() => radioPlaying() && radioAudio.currentTime > 1)); await d.wait(300));
  assert.ok(on, 'it plays');
  assert.match(await d.win.evaluate(() => radioAudio.src), /\/hls\/live\.m3u8$/, 'straight, without the proxy');
  assert.match((await tunerShows()).name, /^Delta/);
  await d.app.evaluate(() => { global.findAnswer = null; });
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
});

test('7.10.39: a search that finds only other stations plays none of them ("Radio 10" found a radio of Chaco)', async () => {
  await d.app.evaluate(() => { global.findAnswer = (q, base) => [{ name: 'La Radio 104.7 FM. Resistencia Chaco', url: base + '/s?chaco', codec: 'AAC+', bitrate: 64 },
    { name: 'Radio 10 Mar del Plata FM 105.5', url: base + '/s?mdq', codec: 'AAC', bitrate: 112 }]; });
  await d.win.evaluate(() => { radioMem.FM1[4] = { name: 'Diez', freq: '710', q: 'Radio Diez', cc: 'AR', url: '' }; tunerKey('m5'); });
  await d.wait(2500);
  assert.equal(await d.win.evaluate(() => radioPlaying()), false, 'nothing else plays in its place');
  assert.equal((await tunerShows()).text, 'NO SIGNAL');
  // what fits: every word searched in its name ("AM750" fits "AM 750"), the words radio, FM and AM not counting
  assert.deepEqual(await d.win.evaluate(() => [radioFits('Radio 10', 'La Radio 104.7 FM'), radioFits('AM750', 'Radio AM 750'),
    radioFits('Nacional Clasica', 'Radio Nacional Clásica 96.7 FM'), radioFits('Rock & Pop', 'Rock And Pop FM 95.9'), radioFits('La 100', 'La 100 - 99.9 FM')]),
    [false, true, true, true, true]);
  await d.app.evaluate(() => { global.findAnswer = null; });
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
});

test('a station that can\'t be found says NO SIGNAL', async () => {
  await d.app.evaluate(({ ipcMain }) => { ipcMain.removeHandler('radio-find'); ipcMain.handle('radio-find', () => []); });
  await d.win.evaluate(() => { radioMem.FM1[2] = { name: 'Muda', freq: '', q: 'Muda', cc: 'AR', url: '' }; tunerKey('m3'); });
  await d.wait(1500);
  assert.equal((await tunerShows()).text, 'NO SIGNAL');
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
});

test('the car stereo opens on the radio, on its band and dial', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2500);
  await d.win.evaluate(() => toggleStereo()); await d.wait(2000);
  const label = await d.win.evaluate(() => document.querySelector('#stDisplay svg').getAttribute('aria-label'));
  assert.equal(await d.win.evaluate(() => stereoCfg.mode), 'radio');
  assert.match(label, /Radio FM1 99\.1/);
  // 7.9.21: the quality at the bottom; 7.10.21: LOCAL dark on a station of the bands (red only for LOC's)
  const foot = await d.win.evaluate(() => [...document.querySelectorAll('#stDisplay text')].map(t => t.textContent + '=' + t.getAttribute('fill')));
  assert.ok(foot.includes('MP3 128=#ffdd50'), foot.join()); assert.ok(foot.includes('LOCAL=#809641'), foot.join());
  // 7.10.29: the sharper front, twice the size (the keys and the display laid out as before, in its 2001×539 units)
  assert.deepEqual(await d.win.evaluate(() => { const i = document.querySelector('#stereo .st-photo'); return [i.naturalWidth, i.naturalHeight]; }), [4002, 1078]);
  // 7.10.28: every cell of the dial's line has its unlit segments, the space between FM1 and 99.1 too
  const ghosts = await d.win.evaluate(() => document.querySelectorAll('#stDisplay polygon[fill="#62751e"]').length);
  assert.equal(ghosts, 16 * 'FM1 99.1'.length);
  await d.win.evaluate(() => toggleStereo()); await d.wait(1200);
});

test('the stereo\'s meters stay lit while the line under the dial changes (7.10.19)', async () => {
  await d.win.evaluate(() => toggleStereo()); await d.wait(2000);
  // a steady sound on the meters, and the line redrawn every 150 ms (it changes every 4 s between song and station)
  await d.win.evaluate(() => {
    window.levelTimer = setInterval(() => stereoDisplay.setLevels(.7, .7), 16);   // (the test has no sound to capture)
    window.lineTimer = setInterval(() => stereoText(true), 150);
  });
  await d.wait(800);
  const lit = await d.win.evaluate(() => new Promise(res => {
    const v = [], end = performance.now() + 2000;
    (function f() { v.push(stereoDisplay._shown.left); if (performance.now() < end) requestAnimationFrame(f); else res(v); })();
  }));
  await d.win.evaluate(() => { clearInterval(window.lineTimer); clearInterval(window.levelTimer); });
  assert.ok(Math.min(...lit) >= Math.max(...lit) - 2, `the cells lit never drop: ${Math.min(...lit)}–${Math.max(...lit)}`);
  assert.ok(Math.max(...lit) >= 8, 'and they show the sound');
  // a new line still shows
  await d.win.evaluate(() => stereoDisplay.setRadio({ ...stereoDisplay.state.radio, name: 'UNA LINEA NUEVA' }));
  assert.equal(await d.win.evaluate(() => document.querySelector('#stDisplay [data-role], #stDisplay svg') && stereoDisplay._artist.textContent), 'UNA LINEA NUEVA');
  await d.win.evaluate(() => toggleStereo()); await d.wait(1200);
});

test('the stereo window keeps its face shape at any size: no black round it', async () => {
  await d.win.evaluate(() => toggleStereo()); await d.wait(2000);
  const ratio = 2001 / 539;
  const look = () => d.win.evaluate(() => { const f = document.querySelector('.st-face').getBoundingClientRect(); return { w: innerWidth, h: innerHeight, fw: f.width, fh: f.height }; });
  for (const [w, h] of [[1200, 270], [700, 300], [400, 100], [1500, 600]]) {
    await d.app.evaluate(({ BrowserWindow }, [w, h]) => BrowserWindow.getAllWindows()[0].setContentSize(w, h), [w, h]);
    await d.wait(900);
    const s = await look();
    assert.ok(Math.abs(s.h - s.w / ratio) <= 1.5, `${w}×${h} asked, ${s.w}×${s.h} kept`);
    assert.ok(s.w >= 480, 'never narrower than 480');
    assert.ok(Math.abs(s.fw - s.w) <= 1 && Math.abs(s.fh - s.h) <= 2, `the face fills it: ${JSON.stringify(s)}`);
  }
  await d.win.evaluate(() => toggleStereo()); await d.wait(1500);
  assert.ok((await look()).h >= 600, 'the rack comes back at its own size');
});

// 7.10.30
test('PWR held turns the stereo into the double DIN: its shape, its keys, its bigger display; held again, the DP940', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(2000);
  await d.win.evaluate(() => toggleStereo()); await d.wait(2000);
  const hold = async sel => { const b = await d.win.locator(sel).boundingBox(); await d.win.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await d.win.mouse.down(); await d.wait(1200); await d.win.mouse.up(); await d.wait(1500); };
  const shape = () => d.win.evaluate(() => { const f = document.querySelector('.st-face'); const r = f.getBoundingClientRect(); return { front: f.dataset.front, w: innerWidth, h: innerHeight, fw: r.width, fh: r.height }; });
  await hold('.st-hot:not(.dd)[data-st="pwr"]');
  let s = await shape();
  assert.equal(s.front, 'ddin');
  assert.ok(Math.abs(s.w / s.h - 1683 / 935) < .02, 'the window takes its shape: ' + JSON.stringify(s));
  assert.ok(Math.abs(s.fw - s.w) <= 2 && Math.abs(s.fh - s.h) <= 2, 'the front fills it: ' + JSON.stringify(s));
  assert.deepEqual(await d.win.evaluate(() => { const i = document.querySelector('#stereo .st-photo'); return [i.naturalWidth, i.naturalHeight]; }), [1683, 935]);
  // its display: the dial in the big cells, the station's song and the station on the dot lines, the clock, the spectrum
  const v = await d.win.evaluate(() => ({
    label: document.querySelector('#stDisplay svg').getAttribute('aria-label'),
    lines: [...document.querySelectorAll('#stDisplay path[data-dm]')].map(p => p.getAttribute('d').length),
    cells: document.querySelectorAll('#stDisplay g[data-role="spectrum"] > g').length,
    clock: (document.querySelector('#stDisplay [data-role="clock"]') || {}).textContent,
    line2: stereoDisplay.state.radio.line2, line1: stereoDisplay.state.radio.name,
  }));
  assert.match(v.label, /Radio FM1 99\.1/);
  assert.ok(v.lines[0] > 100 && v.lines[1] > 100, 'both dot lines lit: ' + v.lines);
  assert.equal(v.cells, 20 * 14);
  assert.match(v.clock, /^\d\d:\d\d$/);
  assert.match(v.line1, / - /, 'the song on the first line');
  assert.match(v.line2, /^Test FM/, 'the station under it');
  // 7.10.41: the bottom row laid out from its words' widths: a long quality no longer runs into LIVE, nor into the clock
  const row = await d.win.evaluate(() => {
    stereoDisplay.setRadio({ ...stereoDisplay.state.radio, quality: 'FLAC 16/44.1', live: true });
    return [...document.querySelectorAll('#stDisplay g[data-layer="footer"] text')].map(t => { const b = t.getBBox(); return { t: t.textContent, x0: b.x, x1: b.x + b.width }; });
  });
  const words = row.filter(w => w.t !== 'S-HDB').sort((a, b) => a.x0 - b.x0);
  assert.ok(words.some(w => w.t === 'FLAC 16/44.1') && words.some(w => w.t === 'LIVE'), 'the quality and LIVE both shown: ' + JSON.stringify(words));
  for (let i = 1; i < words.length; i++) assert.ok(words[i].x0 - words[i - 1].x1 >= 8, `${words[i - 1].t} and ${words[i].t} apart: ` + JSON.stringify(words));
  // 7.10.42: DISP on the temperature: the place and the sky in words, MAX and MIN under it (the displays have no arrows)
  const t = await d.win.evaluate(() => {
    wx = { temp: 31.1, max: 31.3, min: 21.1, code: 0, day: 1 }; wxAt = Date.now();
    const place = clockCfg.place, disp = stereoCfg.disp; clockCfg.place = { ...(place || {}), name: 'Quilmes' }; stereoCfg.disp = 'temp';
    stereoText(true);
    const r = { big: stereoDisplay.state.radio.frequency, name: stereoDisplay.state.radio.name, line2: stereoDisplay.state.radio.line2 };
    clockCfg.place = place; stereoCfg.disp = disp; stereoText(true);
    return r;
  });
  assert.deepEqual(t, { big: '31°C', name: 'Quilmes · DESPEJADO', line2: 'MAX 31° · MIN 21°' });
  // its keys: a memory, the volume; the spectrum lights with the sound
  await d.click('.st-hot.dd[data-st="m2"]', 2500);
  assert.equal(await d.win.evaluate(() => radioMem.slot), 2);
  await d.win.evaluate(() => { window.specT = setInterval(() => stereoDisplay.setSpectrum(Array(20).fill(.8)), 30); });
  await d.wait(600);
  const lit = await d.win.evaluate(() => document.querySelectorAll('#stDisplay g[data-role="spectrum"] > g[fill="#c5f4df"]').length);
  await d.win.evaluate(() => clearInterval(window.specT));
  assert.ok(lit >= 20 * 10, 'the spectrum lit: ' + lit);
  // 7.10.34: AUX: the computer's own sound, the radio stopped; MODE goes on from there to the radio
  await d.click('.st-hot.dd[data-st="aux"]', 1500);
  assert.deepEqual(await d.win.evaluate(() => [stereoCfg.mode, radioPlaying()]), ['pc', false]);
  assert.match(await d.win.evaluate(() => document.getElementById('toast').textContent), /AUX · PC/);
  await d.click('.st-hot.dd[data-st="mode"]', 2500);
  assert.equal(await d.win.evaluate(() => stereoCfg.mode), 'radio');
  // kept: the stereo opens again as the double DIN
  await d.win.evaluate(() => toggleStereo()); await d.wait(1500);
  await d.win.evaluate(() => toggleStereo()); await d.wait(2000);
  assert.equal((await shape()).front, 'ddin');
  await hold('.st-hot.dd[data-st="hdb"]');                       // 7.10.31: HDB held too, as on Android
  s = await shape();
  assert.equal(s.front, 'dp940');
  assert.ok(Math.abs(s.w / s.h - 2001 / 539) < .03, 'back to its shape: ' + JSON.stringify(s));
  assert.equal(await d.win.evaluate(() => document.querySelectorAll('#stDisplay path[data-dm]').length), 0, 'the DP940 display again');
  await d.click('.st-hot:not(.dd)[data-st="aux"]', 1500);           // AUX on the DP940 too
  assert.equal(await d.win.evaluate(() => stereoCfg.mode), 'pc');
  await d.win.evaluate(() => toggleStereo()); await d.wait(1500);
});

test('the phone shows the stereo and its keys work the PC', async () => {
  const { chromium } = await import('./lib/app.mjs').then(m => m.playwrightModule());
  const st = await d.win.evaluate(() => new Promise(ok => { window.phoneDisplay.on(s => { if (s.on && s.urls.length) ok(s); }); window.phoneDisplay.set(true); }));
  const url = st.urls[0].replace(/http:\/\/[^:]+:/, 'http://127.0.0.1:');
  const br = await chromium.launch();
  try {
    const ph = await (await br.newContext({ viewport: { width: 915, height: 412 }, hasTouch: true })).newPage();
    const errs = []; ph.on('pageerror', e => errs.push(e.message));
    await ph.goto(url); await ph.waitForTimeout(1500);
    await ph.evaluate(() => setView(VIEWS.indexOf('view-stereo'))); await ph.waitForTimeout(1500);
    const tap = async k => { const b = await ph.locator(`.st-hot[data-st="${k}"]`).boundingBox(); await ph.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    await tap('m3'); await ph.waitForTimeout(3000);
    assert.equal(await d.win.evaluate(() => radioMem.slot), 3);
    const band = await d.win.evaluate(() => radioMem.band);
    await tap('band'); await ph.waitForTimeout(3000);
    assert.notEqual(await d.win.evaluate(() => radioMem.band), band);
    assert.match(await ph.evaluate(() => document.querySelector('#stDisplay svg').getAttribute('aria-label')), /\S/);
    assert.deepEqual(errs, []);
  } finally { await br.close(); await d.win.evaluate(() => window.phoneDisplay.set(false)); }
  assert.deepEqual(d.errors(), []);
});

test('G keeps the song playing on the radio; L, then GUARDADOS, lists it with its searches', async () => {
  await d.win.evaluate(() => tunerKey('m1')); await d.wait(3000);
  await d.win.keyboard.press('g'); await d.wait(300);
  const saved = await d.win.evaluate(() => JSON.parse(localStorage.getItem('deck90-saved')));
  assert.equal(saved.length, 1);
  assert.ok(SONGS.includes(saved[0].artist + ' - ' + saved[0].title), JSON.stringify(saved[0]));
  assert.match(saved[0].where, /^Radio · \S/);
  await d.win.keyboard.press('g'); await d.wait(300);
  assert.ok((await d.win.evaluate(() => JSON.parse(localStorage.getItem('deck90-saved')).length)) <= 2, 'the same song twice is kept once');
  await d.win.keyboard.press('l'); await d.wait(500);
  await d.win.click('#histSaved'); await d.wait(400);
  const rows = await d.win.locator('#savedBody tr').allTextContents();
  assert.ok(rows.length >= 1);
  assert.match(rows[rows.length - 1], /YOUTUBE.*SPOTIFY/);
  assert.match(await d.win.locator('#savedBody a').first().getAttribute('href'), /^https:\/\/www\.youtube\.com\/results\?search_query=/);
  await d.win.keyboard.press('Escape'); await d.wait(300);
  assert.equal(await d.win.evaluate(() => savedModal.classList.contains('show')), false);
  await d.win.keyboard.press('Escape'); await d.wait(300);
  assert.deepEqual(d.errors(), []);
});

// 7.10.51: Damián's history had "AD 7", "STOP ADBREAK 2" and "www.radioswissjazz.ch" by Radio Swiss Jazz as songs (the
// last ones scrobbled too): what a station sends between songs isn't a song, in the tuner, the history or Last.fm
test('ads, the station\'s site and its slogans are not songs: only the song reaches the tuner and the history', async () => {
  await d.win.evaluate(base => { radioMem.FM1[4] = { name: 'Test FM', freq: '99.1', q: 'Test FM', cc: 'AR', url: base + '/ads', hq: 1 }; radioMem.band = 'FM1'; tunerKey('m5'); }, station.base);
  await until(() => d.win.evaluate(() => radioPlaying() && radioNow.url.endsWith('/ads')), 15000, 'the station with ads');
  const seen = new Set();
  for (const t0 = Date.now(); Date.now() - t0 < 12000; await d.wait(200)) seen.add(await d.win.evaluate(() => radioSong()));
  assert.ok(seen.has(SONGS[0]), [...seen].join(' | '));
  for (const s of seen) assert.ok(s === '' || s === SONGS[0], 'not a song: ' + s);
  assert.ok(ADS.length > 2);
  const shown = (await tunerShows()).name;
  for (const ad of ADS.slice(0, -1)) assert.ok(!shown.includes(ad), shown);
  assert.deepEqual(d.errors(), []);
});

