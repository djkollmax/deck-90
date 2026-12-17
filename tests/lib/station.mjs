// A pretend radio station for the tests, on 127.0.0.1 and a free port:
//   /tone.mp3  the tone, as a plain file
//   /s         an ICY stream of the tone in a loop (its first 4 s at once), a song title every 8 KiB, changing every 3 s, icy-br 128
//   /nobr      the same stream without icy-br (the program measures the rate itself)
//   /ads       the same stream whose titles are mostly ads and slogans, changing every second (7.10.51)
//   /hls/live.m3u8  an HLS station (7.10.39): a live list of 2-second pieces of a tone
//   /gone      404: a station that's gone
//   /ogg       an Ogg FLAC stream with no ICY titles, each song a new stream in it whose comments name it (7.10.28)
//   /flac      an Ogg FLAC stream that names nothing, as Radio Paradise's; /rp?chan=n says its song, as RP's page does
//   /itunes?term=  iTunes Search's answer for the songs of /s (7.10.49), their covers under /art/
// drop() breaks off the streams playing now; down(ms) answers 503 for a while (a station that's off the air).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const here = path.dirname(fileURLToPath(import.meta.url));
export const TONE = fs.readFileSync(path.join(here, '..', 'fixtures', 'tone.mp3'));
export const SONGS = ['Los Pericos - Párrafo', 'Soda Stereo - De Música Ligera', 'Charly García - Demoliendo Hoteles'];
export const OGG = fs.readFileSync(path.join(here, '..', 'fixtures', 'chained-flac.ogg'));   // "Banda Inventada - Tema 1", then "Tema 2"
export const PLAIN_OGG = fs.readFileSync(path.join(here, '..', 'fixtures', 'plain-flac.ogg'));
// 7.10.51: what Test FM sends between its songs: none of it is a song
export const ADS = ['STOP ADBREAK 1', 'AD 4', 'Radio Test FM - www.testfm.com.ar', 'www.testfm.com.ar', 'Test FM Radio - Siempre con vos', 'Du hörst Test FM', 'Test FM Digital Web', SONGS[0]];
export const RP_SONG = { artist: 'Grupo Imaginario', title: 'Canción del Paraíso' };
// 7.10.39: an HLS station: three pieces of 2 s of a tone (AAC in MPEG-TS), served as a live list that moves on
const HLS = [0, 1, 2].map(i => fs.readFileSync(path.join(here, '..', 'fixtures', 'hls', 'seg' + i + '.ts')));

// 7.10.49: a 16×16 red PNG, the pretend record's cover
const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
const chunk = (t, d) => { const h = Buffer.alloc(4); h.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([h, td, c]); };
const IHDR = Buffer.alloc(13); IHDR.writeUInt32BE(16, 0); IHDR.writeUInt32BE(16, 4); IHDR[8] = 8; IHDR[9] = 2;
export const RED = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', IHDR),
  chunk('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: 16 }, () => Buffer.from([0, ...Array(16).fill([220, 30, 40]).flat()]))))), chunk('IEND', Buffer.alloc(0))]);

export function startStation() {
  const live = new Set();
  let downUntil = 0;
  const server = http.createServer((req, res) => {
    if (Date.now() < downUntil) { res.writeHead(503); res.end(); return; }
    if (req.url.startsWith('/gone')) { res.writeHead(404); res.end(); return; }   // a station that's gone (7.10.13)
    if (req.url.startsWith('/hls/')) {                        // 7.10.39: /hls/live.m3u8 and its pieces /hls/<n>.ts
      const m = req.url.match(/^\/hls\/(\d+)\.ts/);
      if (m) { res.writeHead(200, { 'Content-Type': 'video/mp2t', 'Access-Control-Allow-Origin': '*' }); res.end(HLS[Number(m[1]) % 3]); return; }
      const now = Math.floor(Date.now() / 2000);
      const list = ['#EXTM3U', '#EXT-X-VERSION:3', '#EXT-X-TARGETDURATION:2', '#EXT-X-MEDIA-SEQUENCE:' + (now - 2)];
      for (let n = now - 2; n <= now; n++) list.push('#EXTINF:2.0,', n + '.ts');
      res.writeHead(200, { 'Content-Type': 'application/vnd.apple.mpegurl', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' });
      res.end(list.join('\n') + '\n'); return;
    }
    if (req.url.startsWith('/tone.mp3')) {
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': TONE.length });
      res.end(TONE); return;
    }
    if (req.url.startsWith('/itunes?')) {                    // 7.10.49: iTunes Search: each song's record, a live take first
      const term = new URL(req.url, 'http://x').searchParams.get('term') || '', i = SONGS.findIndex(s => s.replace(' - ', ' ') === term);
      const [artistName, trackName] = i < 0 ? ['', ''] : SONGS[i].split(' - '), base = 'http://' + req.headers.host;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ results: i < 0 ? [] : [
        { artistName, trackName: trackName + ' (En Vivo)', collectionName: 'En vivo en Obras', releaseDate: '1994-05-01T07:00:00Z', artworkUrl100: base + '/art/live/' + i + '/100x100bb.png' },
        { artistName, trackName, collectionName: 'Disco de prueba', releaseDate: '1990-01-01T08:00:00Z', artworkUrl100: base + '/art/' + i + '/100x100bb.png' }] }));
      return;
    }
    if (req.url.startsWith('/art/')) { res.writeHead(200, { 'Content-Type': 'image/png' }); res.end(RED); return; }
    if (req.url.startsWith('/rp?')) {                        // 7.10.28: Radio Paradise's page
      const chan = new URL(req.url, 'http://x').searchParams.get('chan');
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(Object.assign({ time: 120, chan }, RP_SONG))); return;
    }
    if (req.url.startsWith('/ogg') || /^\/(\w+-)?flac/.test(req.url)) {   // 7.10.28: Ogg FLAC, about in real time (a burst first)
      const file = req.url.startsWith('/ogg') ? OGG : PLAIN_OGG;
      res.writeHead(200, { 'Content-Type': 'application/ogg' });
      let at = 0, first = true, gone = false; const t = setInterval(() => {
        if (gone) return clearInterval(t);
        const n = first ? 9000 : 600; first = false; res.write(file.subarray(at, at + n)); at += n; if (at >= file.length) at = 0;
      }, 125);
      live.add(res); req.on('close', () => { gone = true; live.delete(res); clearInterval(t); });
      return;
    }
    const icy = req.headers['icy-metadata'] === '1', metaint = 8192;
    const head = { 'Content-Type': 'audio/mpeg', 'icy-name': 'Test FM' };
    if (icy) head['icy-metaint'] = metaint;
    if (!req.url.startsWith('/nobr')) head['icy-br'] = '128';
    res.writeHead(200, head);
    let pos = 0, since = 0, closed = false;
    const t0 = Date.now();
    live.add(res);
    req.on('close', () => { closed = true; live.delete(res); });
    let burst = 65536;                                       // the first 4 s at once, as Icecast does (burst-size)
    const tick = () => {
      if (closed) return;
      let n = burst || 2048; burst = 0;                      // then ~16 KB/s, 128 kbps
      while (n > 0) {
        const take = Math.min(n, TONE.length - pos, icy ? metaint - since : Infinity);
        res.write(TONE.subarray(pos, pos + take)); pos = (pos + take) % TONE.length; n -= take; since += take;
        if (icy && since === metaint) {
          since = 0;
          const said = req.url.startsWith('/ads') ? ADS[Math.floor((Date.now() - t0) / 1000) % ADS.length] : SONGS[Math.floor((Date.now() - t0) / 3000) % SONGS.length];
          const m = Buffer.from("StreamTitle='" + said + "';", 'utf8');
          const b = Buffer.alloc(1 + Math.ceil(m.length / 16) * 16); b[0] = Math.ceil(m.length / 16); m.copy(b, 1); res.write(b);
        }
      }
      setTimeout(tick, 125);
    };
    tick();
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => {
    const base = 'http://127.0.0.1:' + server.address().port;
    // drop(): every stream playing now breaks off, as a station's server does when it restarts
    ok({ base, drop: async () => { for (const r of live) r.destroy(); live.clear(); }, down: ms => { downUntil = Date.now() + ms; }, close: () => new Promise(done => { server.closeAllConnections?.(); server.close(() => done()); }) });
  }));
}
