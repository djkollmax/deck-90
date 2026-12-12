// The DT-90 in the rack: every key and the knob, as a person clicks them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch } from './lib/app.mjs';
import { startStation } from './lib/station.mjs';

let station, d;
const K = k => `#tuner g[data-key="${k}"]`;
const radio = () => d.win.evaluate(() => {
  const r = tuner.getState().radio;
  return { power: tunerPower, playing: radioPlaying(), band: radioMem.band, shown: r.band, freq: r.frequency, label: r.label,
    preset: r.preset, name: r.name, text: r.text, stereo: r.stereo, mono: r.mono, scan: r.scan, memo: r.memo, slot: radioMem.slot,
    quality: r.quality, place: r.place, corner: r.corner, cornerSub: r.cornerSub };
});

before(async () => { station = await startStation(); d = await launch({ station, size: [1300, 1100] }); });
after(async () => { await d?.close(); await station?.close(); });

test('POWER turns the radio on with its memory and pauses the PC', async () => {
  await d.win.evaluate(() => { npPc = { app: 'Spotless', status: 'Playing', title: 'Tema', artist: 'Banda' }; np = Object.assign(np || {}, npPc); });
  await d.cmds();
  await d.click(K('power'), 2000);
  const r = await radio();
  assert.equal(r.power, true); assert.equal(r.playing, true);
  assert.equal(r.band, 'FM1'); assert.equal(r.preset, 1);
  assert.ok((await d.cmds()).includes('pause'), 'the PC player is paused');
});

test('memory keys tune their station', async () => {
  for (const m of [3, 6, 1]) {
    await d.click(K('m' + m), 1200);
    const r = await radio();
    assert.equal(r.preset, m); assert.equal(r.playing, true);
  }
});

test('band keys FM1 FM2 FM3 FM4 FM5 HI-FI AM, STEREO on FM, MONO on AM', async () => {
  for (const b of ['FM2', 'FM3', 'FM4', 'FM5', 'HIFI', 'AM', 'FM1']) {
    await d.click(K('band-' + b.toLowerCase()), 1500);
    const r = await radio();
    assert.equal(r.band, b, 'band ' + b);
    assert.equal(r.playing, true, b + ' plays');
    assert.equal(r.stereo, b !== 'AM'); assert.equal(r.mono, b === 'AM');
  }
});

test('a station only on the internet shows its name big and no needle', async () => {
  await d.click(K('band-fm3'), 1500);
  const r = await radio();
  assert.equal(r.freq, null); assert.ok(r.label.length > 0);
  assert.equal(await d.win.evaluate(() => tuner.svg.querySelector('[data-role="needle"]').getAttribute('opacity')), '0');
  await d.click(K('band-fm1'), 1500);
});

test('the needle points at the frequency on the dial', async () => {
  for (const [band, slot] of [['FM1', 1], ['FM1', 5], ['AM', 1], ['AM', 6]]) {
    await d.win.evaluate(([b, s]) => { tunerBand(b); radioMemory(s); }, [band, slot]);
    await d.wait(1500);
    const [want, read] = await d.win.evaluate(() => {
      const r = tuner.getState().radio, n = tuner.svg.querySelector('[data-role="needle"]');
      const x = Number(/translate\(([\d.]+)/.exec(n.getAttribute('transform'))[1]);
      return [r.frequency, r.band === 'AM' ? 530 + (x - 65) / 789 * 1180 : 87.5 + (x - 65) / 789 * 20.5];
    });
    if (want !== null) assert.ok(Math.abs(read - want) < (band === 'AM' ? 3 : 0.06), `${band}-${slot}: ${want} read ${read}`);
  }
  await d.win.evaluate(() => { tunerBand('FM1'); radioMemory(1); }); await d.wait(1200);
});

test('◀ ▶ and the knob step through the most heard stations', async () => {
  await d.click(K('tune-up'), 1500);
  let r = await radio();
  assert.equal(r.preset, 0); assert.match(r.name, /La 100|Radio 10|Cadena 3/);
  const first = r.name;
  await d.click(K('tune-up'), 1500);
  assert.notEqual((await radio()).name, first);
  await d.click(K('tune-down'), 1500);
  assert.equal((await radio()).name, first);
  const b = await d.win.locator('#tuner [data-role="tuning-knob"]').boundingBox();
  await d.win.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await d.win.mouse.wheel(0, -100); await d.wait(1200);
  assert.notEqual((await radio()).name, first);
});

test('MEMO then a number keeps the station; held, the numbers are 7–12 (MEMO and held keeps it there)', async () => {
  const name = await d.win.evaluate(() => radioNow.name);
  await d.click(K('memo'), 300);
  assert.equal((await radio()).memo, true);
  await d.click(K('m4'));
  let r = await radio();
  assert.equal(r.memo, false); assert.equal(r.preset, 4);
  assert.equal(await d.win.evaluate(() => radioMem.FM1[3].name), name);
  // MEMO, then 2 held: memory 8
  await d.click(K('memo'), 300); await d.hold(K('m2'));
  r = await radio();
  assert.equal(r.preset, 8);
  assert.equal(await d.win.evaluate(() => radioMem.FM1[7].name), name);
  // another station, then 2 held tunes memory 8 back, its lamp the 2's
  await d.click(K('m1'), 1500);
  assert.equal((await radio()).preset, 1);
  await d.hold(K('m2')); await d.wait(1500);
  r = await radio();
  assert.equal(r.preset, 8); assert.equal(await d.win.evaluate(() => radioNow.name), name);
  assert.match(await d.win.evaluate(() => document.querySelector('#tuner svg').getAttribute('aria-label')), /Memoria 8/);
  // an empty one held says how to fill it
  await d.hold(K('m6'));
  assert.equal(await d.win.evaluate(() => radioMem.slot), 8, 'memory 12 is empty: nothing changes');
});

test('SCAN moves on by itself and SCAN again stays', async () => {
  await d.click(K('m1'), 1200);
  await d.click(K('scan'), 300);
  assert.equal((await radio()).scan, true);
  const was = (await radio()).name;
  await d.wait(9000);
  assert.notEqual((await radio()).name, was, 'SCAN moved on');
  await d.click(K('scan'), 300);
  assert.equal((await radio()).scan, false);
});

test('one line with the station and its song, the quality after TUNED, the city under the memory', async () => {
  await d.click(K('m1'), 2500);
  const r = await radio();
  assert.match(r.name, /^Aspen · (Los Pericos|Soda Stereo|Charly García) - /); assert.equal(r.text, '');
  assert.equal(r.quality, 'MP3 128'); assert.equal(r.place, 'BS AS');
  await d.click(K('m2'), 2500);
  assert.equal((await radio()).place, 'GERMANY', 'a station from elsewhere: its country');
  await d.click(K('m1'), 2500);
});

// 7.10.46: the line is a VFD's: 23 cells with their unlit dots, and a long line moves a whole letter at a time
test('the text line moves a whole letter at a time, over its unlit cells', async () => {
  if (!await d.win.evaluate(() => tunerPower)) await d.click(K('power'), 2000);
  const was = await d.win.evaluate(() => tunerCfg.line);
  await d.win.evaluate(() => { tunerCfg.line = 'all'; tunerSync(); });            // everything on the line: longer than 23 letters
  assert.ok(await d.win.evaluate(() => [...(tuner.getState().radio.name + ' - ' + tuner.getState().radio.text)].length > 26));
  const xs = new Set();
  for (let i = 0; i < 16; i++) {
    xs.add(await d.win.evaluate(() => Number(document.querySelector('#tuner [data-role="rds-text"]').getAttribute('transform').match(/translate\(([-\d.]+)/)[1])));
    await d.wait(220);
  }
  assert.ok(xs.size >= 3, 'it moved: ' + [...xs]);
  for (const x of xs) assert.ok(Math.abs((516 - x) / 16.2 - Math.round((516 - x) / 16.2)) < .01, x + ' is a whole letter');
  assert.equal(await d.win.evaluate(() => document.querySelector('#tuner clipPath[id$="rds-clip"] rect').getAttribute('width')), String(23 * 16.2));
  await d.win.evaluate(w => { tunerCfg.line = w; tunerSync(); }, was);
});

test('MODE picks what follows the station; DISP the line; the clock top right; SLEEP and EVEN LEVEL held', async () => {
  const lines = [];
  for (let i = 0; i < 4; i++) { await d.click(K('mode'), 300); lines.push((await radio()).name); }
  assert.match(lines[0], /^Aspen · BUENOS AIRES, ARGENTINA · FM1 102\.3 MHZ$/); assert.equal(lines[1], 'Aspen · QUALITY MP3 · 128 KBPS');
  assert.match(lines[2], /^Aspen · .+ - .+ · BUENOS AIRES, ARGENTINA · FM1 102\.3 MHZ · QUALITY MP3 · 128 KBPS$/, 'all of it');
  assert.match(lines[3], /^Aspen · .+ - /);
  // the clock top right, and under it EVEN LEVEL's cut or the buffer
  let r = await radio();
  assert.match(r.corner, /^\d\d:\d\d$/); assert.match(r.cornerSub, /^(EVEN LEVEL -?\d+ DB|BUFFER \d+\.\d S)$/);
  await d.click(K('disp'), 300); r = await radio();
  assert.match(r.name, /^.+ - .+$/, 'the song alone: ' + r.name); assert.ok(!r.name.startsWith('Aspen'));
  await d.click(K('disp'), 300); assert.equal((await radio()).name, 'NO WEATHER');
  await d.click(K('disp'), 300); assert.match((await radio()).name, /^Aspen · ON THE AIR \d\d:\d\d:\d\d$/);
  await d.click(K('disp'), 300); assert.match((await radio()).name, /^Aspen · /);
  // DISP held: SLEEP 15, 30 …; off again after 90
  await d.hold(K('disp')); await d.wait(400);
  assert.equal((await radio()).cornerSub, 'SLEEP 15 MIN');
  await d.hold(K('disp')); await d.wait(400);
  assert.equal((await radio()).cornerSub, 'SLEEP 30 MIN');
  await d.win.evaluate(() => tunerSleep(0)); await d.wait(400);
  assert.ok(!/SLEEP/.test((await radio()).cornerSub));
  // the time runs out: the radio goes off
  await d.win.evaluate(() => { tunerSleep(15); clearTimeout(tunerSleepT); tunerSleepT = setTimeout(() => { tunerSleepAt = 0; tunerSleepMin = 0; tunerOn(false); }, 300); });
  await d.wait(1200);
  assert.equal(await d.win.evaluate(() => tunerPower || radioPlaying()), false);
  await d.click(K('power'), 2500);
  assert.equal(await d.win.evaluate(() => tuner.svg.querySelector('[data-key="mode"] rect:last-child').getAttribute('opacity')), '.22', 'MODE has no lamp');
});

test('POWER off silences it and gives the PC back; a memory or band key wakes it', async () => {
  await d.cmds();
  await d.click(K('power'), 800);
  let r = await radio();
  assert.equal(r.power, false); assert.equal(r.playing, false); assert.equal(r.text, 'STANDBY');
  assert.ok((await d.cmds()).includes('play'), 'the PC player goes on');
  await d.click(K('m2'), 1500);
  r = await radio(); assert.equal(r.power, true); assert.equal(r.playing, true); assert.equal(r.preset, 2);
  await d.click(K('power'), 800);
  await d.click(K('band-fm3'), 1500);
  r = await radio(); assert.equal(r.power, true); assert.equal(r.band, 'FM3');
  await d.click(K('power'), 800);
});

test('9 hides the tuner and the RADIO button shows it again', async () => {
  await d.win.keyboard.press('9'); await d.wait(500);
  assert.equal(await d.win.evaluate(() => getComputedStyle(tunerPanel).display), 'none');
  await d.win.evaluate(() => tunerShow(true, true)); await d.wait(500);
  assert.equal(await d.win.evaluate(() => getComputedStyle(tunerPanel).display), 'block');
  assert.deepEqual(d.errors(), []);
});

test('SIGNAL shows how the stream is doing; MODE held turns EVEN LEVEL off and on', async () => {
  await d.click(K('m1'), 4000);
  const bars = await d.win.evaluate(() => tuner.getState().radio.signal);
  assert.ok(bars >= 1 && bars <= 5, 'bars ' + bars);
  // a stall a moment ago: one bar less
  const less = await d.win.evaluate(() => { const a = radioSignal(); radioStallAt = Date.now(); return [a, radioSignal()]; });
  assert.equal(less[1], Math.max(1, less[0] - 1));
  assert.equal(await d.win.evaluate(() => radioMem.even), true);
  await d.hold(K('mode'), 1300);
  assert.equal(await d.win.evaluate(() => radioMem.even && radioAudio.volume), false);
  assert.equal(await d.win.evaluate(() => radioAudio.volume), 1);
  await d.hold(K('mode'), 1300);
  assert.equal(await d.win.evaluate(() => radioMem.even), true);
  assert.deepEqual(d.errors(), []);
});

test('SCAN held searches any station in the world; one touched plays, a number keeps it', async () => {
  await d.hold(K('scan'), 1300);
  assert.equal(await d.win.evaluate(() => document.getElementById('rfFind').classList.contains('show')), true);
  await d.win.fill('#rfName', 'jazz'); await d.win.selectOption('#rfCountry', 'FR');
  await d.win.press('#rfName', 'Enter'); await d.wait(800);
  const items = await d.win.locator('#rfList .rf-item').allTextContents();
  assert.equal(items.length, 3);
  assert.match(items[0], /jazz Uno.*Île-de-France.*Francia.*MP3 128/);
  assert.match(items[1], /HI-FI · FLAC/);
  assert.deepEqual(await d.app.evaluate(() => global.searches.slice(-1)[0]), ['jazz', 'FR']);
  await d.win.locator('#rfList .rf-item').nth(1).click(); await d.wait(3000);
  const r = await d.win.evaluate(() => ({ name: radioNow.name, url: radioNow.url, slot: radioMem.slot, playing: radioPlaying() }));
  assert.equal(r.name, 'jazz Dos FLAC'); assert.match(r.url, /\?w1$/); assert.equal(r.slot, 0); assert.equal(r.playing, true);
  await d.win.click('#rfFind .rf-keep button[data-m="5"]'); await d.wait(300);
  assert.equal(await d.win.evaluate(() => radioMem[radioMem.band][4].name), 'jazz Dos FLAC');
  await d.win.press('#rfName', 'Escape'); await d.wait(200);
  assert.equal(await d.win.evaluate(() => document.getElementById('rfFind').classList.contains('show')), false);
  assert.deepEqual(d.errors(), []);
});

// 7.10.18
test('the car stereo: SCAN held opens the same search, a station touched plays there', async () => {
  await d.win.keyboard.press('e'); await d.wait(1500);
  assert.equal(await d.win.evaluate(() => stereoMode), true);
  await d.hold('.st-hot[data-st="scan"]', 1300);
  assert.equal(await d.win.evaluate(() => [document.getElementById('rfFind').classList.contains('show'), stereoCfg.mode, !!radioScan]).then(x => x.join()), 'true,radio,false');
  const box = await d.win.locator('#rfFind .rf-box, #rfFind > div').first().boundingBox(), vp = d.win.viewportSize() || await d.win.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= vp.width + 1 && box.y + box.height <= vp.height + 1, 'the search fits the stereo window');
  await d.win.fill('#rfName', 'jazz'); await d.win.press('#rfName', 'Enter'); await d.wait(800);
  await d.win.locator('#rfList .rf-item').first().click(); await d.wait(3000);
  assert.deepEqual(await d.win.evaluate(() => [radioNow.name, radioPlaying(), stereoCfg.mode]), ['jazz Uno', true, 'radio']);
  await d.win.press('#rfName', 'Escape'); await d.wait(200);
  await d.click('.st-hot[data-st="scan"]', 300);                      // a plain press: SCAN as always
  assert.equal(await d.win.evaluate(() => !!radioScan), true);
  await d.click('.st-hot[data-st="scan"]', 300);
  await d.win.keyboard.press('e'); await d.wait(1200);
  assert.deepEqual(d.errors(), []);
});

// 7.10.20
test('the car stereo: SCAN and LOC are two keys; LOC is the LOCAL band of the weather\'s city, held its whole list', async () => {
  await d.win.keyboard.press('e'); await d.wait(1500);
  const scan = await d.win.locator('.st-hot[data-st="scan"]').boundingBox(), loc = await d.win.locator('.st-hot[data-st="loc"]').boundingBox();
  assert.ok(scan && loc && Math.abs(scan.x + scan.width - loc.x) < 2 && Math.abs(scan.width - loc.width) < 4, 'LOC is the right half of the rocker');
  const localLit = () => d.win.evaluate(() => [...stereoDisplay.svg.querySelectorAll('text')].find(t => t.textContent === 'LOCAL').getAttribute('fill'));
  const hold = async () => { await d.win.mouse.move(loc.x + loc.width / 2, loc.y + loc.height / 2); await d.win.mouse.down(); await d.wait(1300); await d.win.mouse.up(); await d.wait(900); };
  assert.equal(await localLit(), '#809641', 'LOCAL is dark on a station of the bands');
  const before = await d.win.evaluate(() => [radioMem.band, radioMem.slot]);
  // no city for the weather: LOC says where to put it
  await d.win.evaluate(() => { clockCfg.place = null; });
  d.toasts(); await d.click('.st-hot[data-st="loc"]', 400);
  assert.ok(d.toasts().some(t => /poné tu ciudad en el clima/.test(t)));
  // with one (7.10.23): LOC goes to the LOCAL band, its stations the most heard of the city, the first playing
  await d.win.evaluate(() => { clockCfg.place = { name: 'Mar del Plata', area: 'Buenos Aires, Argentina', lat: -38.0, lon: -57.55, cc: 'AR' }; });
  await d.click('.st-hot[data-st="loc"]', 3000);
  assert.deepEqual(await d.app.evaluate(() => global.nears.slice(-1)[0]), [-38, -57.55, 'Mar del Plata', 'AR']);
  assert.deepEqual(await d.win.evaluate(() => [radioMem.band, radioMem.slot, radioMem.LOCAL.filter(Boolean).map(s => s.name), radioNow && radioNow.name, radioPlaying()]),
    ['LOCAL', 1, ['Mar del Plata FM', 'Mar del Plata Rock'], 'Mar del Plata FM', true]);
  assert.equal(await localLit(), '#ff1e1e', 'LOCAL lights in the LOCAL band');
  assert.equal(await d.win.evaluate(() => stereoDisplay.state.radio.band), 'LOCAL');
  await d.click('.st-hot[data-st="m2"]', 2500);                       // its memories as any band's
  assert.equal(await d.win.evaluate(() => radioNow.name), 'Mar del Plata Rock');
  // LOC again: back to the band and memory before; LOC once more: LOCAL without asking again (same city, fresh)
  await d.click('.st-hot[data-st="loc"]', 2500);
  assert.deepEqual(await d.win.evaluate(() => [radioMem.band, radioMem.slot]), [before[0], before[1] || 1]);   // (a station tuned by hand: its band's 1)
  assert.equal(await localLit(), '#809641');
  const asked = await d.app.evaluate(() => global.nears.length);
  await d.click('.st-hot[data-st="loc"]', 2500);
  assert.equal(await d.win.evaluate(() => radioMem.band), 'LOCAL');
  assert.equal(await d.app.evaluate(() => global.nears.length), asked, 'the list kept is used');
  // held: the whole list of the city in the search; one touched plays
  await hold();
  assert.equal(await d.win.evaluate(() => document.getElementById('rfFind').classList.contains('show')), true);
  assert.equal(await d.win.locator('#rfTitle').textContent(), 'RADIOS DE MAR DEL PLATA');
  assert.match(await d.win.locator('#rfMsg').textContent(), /2 radios de Mar del Plata/);
  assert.match(await d.win.locator('#rfBand').textContent(), /^FM/, 'from LOCAL, the numbers keep in the band before');
  await d.win.locator('#rfList .rf-item').nth(1).click(); await d.wait(2500);
  assert.equal(await d.win.evaluate(() => radioNow.name), 'Mar del Plata Rock');
  // a search by name is the world's again; CERCA the city's list
  await d.win.fill('#rfName', 'jazz'); await d.win.press('#rfName', 'Enter'); await d.wait(800);
  assert.equal(await d.win.locator('#rfTitle').textContent(), 'BUSCAR RADIO EN EL MUNDO');
  await d.win.click('#rfNear'); await d.wait(800);
  assert.equal(await d.win.locator('#rfTitle').textContent(), 'RADIOS DE MAR DEL PLATA');
  await d.win.press('#rfName', 'Escape'); await d.wait(200);
  // BAND from LOCAL: the band before
  await d.click('.st-hot[data-st="band"]', 600);
  assert.equal(await d.win.evaluate(() => radioMem.band), before[0]);
  await d.click('.st-hot[data-st="m1"]', 2500);
  assert.equal(await localLit(), '#809641');
  await d.win.keyboard.press('e'); await d.wait(1200);
  assert.deepEqual(d.errors(), []);
});

test('7.10.39: the stations that came with Deck 90 and stopped working become their replacements in the memories kept', async () => {
  await d.win.evaluate(() => {
    const r = JSON.parse(localStorage.getItem('deck90-radio') || JSON.stringify(radioMem));
    r.FM2[0] = { name: 'Con Vos', freq: '89.9', q: 'Con Vos', cc: 'AR', url: 'https://example.invalid/convos', hq: 1 };
    r.FM2[3] = { name: 'Delta', freq: '90.3', q: 'Delta 90.3', cc: 'AR', url: 'https://cdn.instream.audio/:9069/stream' };
    r.FM2[4] = { name: 'Blue', freq: '100.7', q: 'Blue 100.7', cc: 'AR' };   // 7.10.50: FM2 isn't Buenos Aires' any more
    r.AM[1] = { name: 'Radio 10', freq: '710', q: 'Radio 10', cc: 'AR' };
    r.FM5[0] = { name: 'Mother Earth', freq: '', q: 'Mother Earth Radio', cc: 'DE', url: 'https://motherearth.streamserver24.com/listen/motherearth/motherearth' };
    r.FM1[7] = { name: 'Mother Earth', freq: '', q: 'Mother Earth Radio', cc: 'DE', url: 'x' };   // moved by the person: replaced too
    r.FM1[8] = { name: 'Con Vos', freq: '', q: 'Radio Con Vos 89.9', cc: 'AR', url: 'y' };       // found and kept by hand: stays
    localStorage.setItem('deck90-radio', JSON.stringify(r));
  });
  await d.win.reload(); await d.wait(2500);
  const m = await d.win.evaluate(() => ({ fm2: [radioMem.FM2[0].name, radioMem.FM2[3].url, radioMem.FM2[4].q], am: [radioMem.AM[1].name, radioMem.AM[2].q],
    fm5: radioMem.FM5.slice(0, 4).map(s => s.name), moved: radioMem.FM1[7].name, kept: radioMem.FM1[8].q }));
  assert.deepEqual(m.fm2, ['Urbana', 'https://live-ar1.cdnrad.com/hls/radio-1781/live.m3u8', 'Blue FM 100.7']);
  assert.deepEqual(m.am, ['AM 750', 'Continental 590']);
  assert.deepEqual(m.fm5, ['FluxFM', 'Jazzradio', 'VeniceClassic', 'ChillHop']);
  assert.equal(m.moved, 'FluxFM');
  assert.equal(m.kept, 'Radio Con Vos 89.9');
  assert.deepEqual(d.errors(), []);
});

// 7.10.50: FM2 is the world's classical, country and rock now; a profile with Buenos Aires' gets them once in its
// first eight places, and a station kept there by hand moves to the first free place after them
test('7.10.50: FM2 becomes the world\'s stations once, what was kept by hand stays', async () => {
  await d.win.evaluate(() => {
    const r = JSON.parse(localStorage.getItem('deck90-radio') || JSON.stringify(radioMem));
    r.v = 2;
    r.FM2 = [{ name: 'Urbana', freq: '104.3', q: 'Urbana Play 104.3', cc: 'AR' }, { name: 'Clásica', freq: '96.7', q: 'Nacional Clasica', cc: 'AR' },
      { name: 'Mía', freq: '', q: 'Mi radio', cc: 'AR', url: 'https://example.invalid/mia' }, { name: 'Delta', freq: '90.3', q: 'Delta 90.3', cc: 'AR' },
      null, null, null, null, null, { name: 'Mitre', freq: '790', q: 'Radio Mitre', cc: 'AR' }, null, null];
    localStorage.setItem('deck90-radio', JSON.stringify(r));
  });
  await d.win.reload(); await d.wait(2500);
  const m = await d.win.evaluate(() => ({ names: radioMem.FM2.map(s => s && s.name), v: radioMem.v, place: radioPlace(radioMem.FM2[2], true) }));
  assert.deepEqual(m.names, ['CRo D-dur', 'WFMT Chicago', 'WSM 650', 'Boot Liquor', '1.FM Country', 'Radio BOB!', 'ROKS Classic', 'Left Coast', 'Mía', 'Mitre', null, null]);
  assert.equal(m.v, 3); assert.equal(m.place, 'NASHVILLE, USA');
  await d.win.reload(); await d.wait(2000);                                         // once: Mía stays where it went
  assert.equal(await d.win.evaluate(() => radioMem.FM2[8] && radioMem.FM2[8].name), 'Mía');
  assert.deepEqual(d.errors(), []);
});
