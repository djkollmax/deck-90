// 7.10.51: the history kept by an earlier Deck 90 had what radio stations send between songs as songs (Damián's had 58:
// "AD 7", "STOP ADBREAK 2", "www.radioswissjazz.ch" by Radio Swiss Jazz, "Du hörst HIT RADIO FFH"). They are left out
// when the program reads it; the songs, and the stations heard with no song (their place and name), stay.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch } from './lib/app.mjs';

const now = Date.now(), R = 'Deck 90 · Radio';
const row = (i, title, artist, album, app = R) => ({ id: 'h' + i, at: now - i * 60000, title, artist, album, app, dur: null, heard: 30, i: -12, lra: 6, tp: -1, pk: -1, bpm: 120, spot: 0 });
const KEEP = [row(0, 'Rhythm Is A Dancer', 'Snap!', 'Intense'), row(1, 'Absolute Radio 80s', 'UK', 'Absolute Radio 80s'), row(2, 'Feelin\' Blue', 'Creedence Clearwater Revival', 'Willy And The Poor Boys', 'Spotless.exe'),
  row(3, 'Radio Ga Ga', 'Queen', '80s80s')];
const JUNK = [row(4, 'AD 7', '', 'Absolute Radio 80s'), row(5, 'STOP ADBREAK 2', '', 'Absolute Radio 80s'), row(6, 'www.radioswissjazz.ch', 'Radio Swiss Jazz', 'Swiss Jazz'),
  row(7, 'Du hörst HIT RADIO FFH', '', 'HIT RADIO FFH'), row(8, '80s80s Digital Web', '', '80s80s')];

let d;
before(async () => { d = await launch({ files: { 'history.json': [...KEEP, ...JUNK].sort((a, b) => b.at - a.at) } }); });
after(async () => { await d?.close(); });

test('the history opens without the radio\'s ads, sites and slogans; the songs and the stations heard stay', async () => {
  await d.win.keyboard.press('l'); await d.wait(1200);
  const rows = (await d.win.locator('#histBody tr:not(.live)').allTextContents()).join('\n');
  for (const r of KEEP) assert.ok(rows.includes(r.title), 'kept: ' + r.title + '\n' + rows);
  for (const r of JUNK) assert.ok(!rows.includes(r.title), 'left out: ' + r.title);
  await d.win.keyboard.press('Escape');
  assert.match(d.file('media.log'), /history: 5 radio ads and slogans taken out/);
  assert.deepEqual(d.errors(), []);
});
