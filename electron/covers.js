'use strict';
// 7.10.49: the radio's covers. A station only says "Artist - Song" (ICY, or Radio Paradise's page); the cover of that
// song's record comes from Apple's iTunes Search (free, no key, no sign-in), its picture at 600 px, handed to the page
// as a data URL (the page reaches no network: connect-src 'none'). It shows in the header (and big over it) and in
// the system's media controls (Media Session). A result counts only when its artist and its song are the two halves of
// what the station said (either way round: stations swap them), and a live take, a karaoke or a remix only when the
// station said so. Each song asked once (100 kept); the same as the Android app's Covers.kt.
const SEARCH = process.env.DECK90_ITUNES || 'https://itunes.apple.com/search';   // (the tests' pretend one)
const ODD = /\b(live|en vivo|ao vivo|en directo|karaoke|remix|remixed|rework|extended|club mix|dub mix|demo|acoustic|acustico|unplugged|instrumental|tribute|cover|version karaoke|8 bit)\b/i;
const HITS = /\b(greatest hits|grandes exitos|best of|lo mejor|hits)\b/i;

// a name to compare: no accents, no "(Remastered)" or "[Live]", no "feat. …", letters and numbers only
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]+/g, '').replace(/[(\[][^)\]]*[)\]]/g, ' ')
  .replace(/\b(feat|ft|featuring)\b.*$/, ' ').replace(/&/g, ' y ').replace(/[^a-z0-9]+/g, ' ').trim();
const words = s => s.split(' ').filter(Boolean);
// the shorter's words all in the longer
function within(x, y) {
  const [a, b] = words(x).length <= words(y).length ? [x, y] : [y, x];
  const wb = new Set(words(b)), wa = words(a);
  return wa.length > 0 && wa.every(w => wb.has(w));
}
const split = said => { const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(String(said || '').trim()); return m && m[1].trim().length >= 2 && m[2].trim().length >= 2 ? [m[1].trim(), m[2].trim()] : null; };

// the best of iTunes' answers for "a - b" (or "b - a"); null when none is that song
function pick(o, a, b, said) {
  const list = o && Array.isArray(o.results) ? o.results : [];
  const na = norm(a), nb = norm(b), odd = ODD.test(said);
  let best = null, top = -Infinity, topYear = '';
  for (const r of list) {
    const art = r && typeof r.artworkUrl100 === 'string' ? r.artworkUrl100 : ''; if (!art) continue;
    const ar = norm(r.artistName), tr = norm(r.trackName);
    if (!ar || !tr) continue;
    const fits = (artist, song) => !!artist && !!song && within(ar, artist) &&
      (tr === song || tr.startsWith(song + ' ') || song.startsWith(tr + ' ') || within(tr, song) && words(tr).length >= 2);
    if (!fits(na, nb) && !fits(nb, na)) continue;
    let score = 0;
    if (tr === nb || tr === na) score += 3;
    if (ar === na || ar === nb) score += 2;
    if (ODD.test((r.trackName || '') + ' ' + (r.collectionName || ''))) score += odd ? 2 : -5;   // live when the station said live
    if (HITS.test(r.collectionName || '')) score -= 1;
    const year = String(r.releaseDate || '').slice(0, 4);
    if (score > top || score === top && year && year < topYear) {     // a tie: the oldest, the record it came out on
      top = score; topYear = year;
      best = { url: art.replace(/\/\d+x\d+bb\./, '/600x600bb.'), artist: String(r.artistName || ''), title: String(r.trackName || ''),
        album: String(r.collectionName || ''), year };
    }
  }
  return best;
}

// what's asked: both halves without brackets; and, when a half names several artists, only the first of them
function terms(a, b) {
  const clean = s => s.replace(/[(\[][^)\]]*[)\]]/g, ' ').replace(/\s+/g, ' ').trim();
  const first = s => clean(s).split(/\s*(?:\/|;|\s&\s|\s(?:feat|ft|featuring)\.?\s)\s*/i)[0];
  const t0 = (clean(a) + ' ' + clean(b)).slice(0, 120), t1 = (first(a) + ' ' + first(b)).slice(0, 120);
  return [t0, t1 !== t0 ? t1 : ''];
}

function createCovers({ net, log, agent }) {
  const cache = new Map();
  const pretend = process.env.DECK90_ITUNES ? new URL(process.env.DECK90_ITUNES).origin : '';
  async function get(url, ms) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try { return await net.fetch(url, { signal: ac.signal, headers: { 'User-Agent': agent } }); } finally { clearTimeout(t); }
  }
  // the picture itself, as a data URL: only Apple's image servers (or the tests' pretend one)
  async function picture(url) {
    let u; try { u = new URL(url); } catch (_) { return ''; }
    if (!(u.protocol === 'https:' && /(^|\.)mzstatic\.com$/.test(u.hostname)) && u.origin !== pretend) return '';
    const r = await get(u.href, 12000), type = (r.headers.get('content-type') || '').split(';')[0];
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(type)) return '';
    const b = Buffer.from(await r.arrayBuffer());
    return b.length && b.length < 900000 ? 'data:' + type + ';base64,' + b.toString('base64') : '';
  }
  // the cover of what a station says now (its country's store first, then the US one); null: none, or not a song
  async function find(said, cc) {
    const ab = split(said); if (!ab) return null;
    const key = norm(said);
    if (cache.has(key)) return cache.get(key);
    const [t0, t1] = terms(ab[0], ab[1]);
    const country = /^[A-Z]{2}$/.test(String(cc || '').toUpperCase()) ? String(cc).toUpperCase() : '';
    const cs = [...new Set([country, 'US'].filter(Boolean))];
    let found = null, asked = false;
    // the whole names in the station's store, then in the US one; then the first artist alone ("A/B", "A & B", "A feat. B")
    for (const [term, c] of [[t0, cs[0]], [t0, cs[1]], [t1, cs[0]]]) {
      if (!term || !c) continue;
      let o = null;
      try { const r = await get(SEARCH + '?term=' + encodeURIComponent(term) + '&entity=song&limit=15&country=' + c, 8000); if (r.ok) o = await r.json(); }
      catch (e) { log('cover: ' + (e && e.message || e)); }
      if (!o) continue;
      asked = true;
      found = pick(o, ab[0], ab[1], said); if (found) break;
    }
    if (found) {
      try { found.data = await picture(found.url); } catch (e) { log('cover picture: ' + (e && e.message || e)); }
      if (!found.data) { found = null; asked = false; }          // the picture didn't come: asked again next time
    }
    if (asked) { cache.set(key, found); if (cache.size > 100) cache.delete(cache.keys().next().value); }
    log('cover: ' + said.slice(0, 80) + (found ? ' → ' + found.artist + ' – ' + found.album + (found.year ? ' (' + found.year + ')' : '') : asked ? ' → none' : ' → no answer'));
    return found;
  }
  return { find };
}

module.exports = { createCovers, pick, norm, split, terms };
