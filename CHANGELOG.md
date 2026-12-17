# Changelog

## 7.10.51

### Fixed
- What a radio station sends between its songs is no longer a song (`radioNotSong` in core/radio.js): an ad's mark
  ("AD 4", "STOP ADBREAK 1", Absolute Radio), its site ("Radio Swiss Jazz - www.radioswissjazz.ch"), a slogan under
  its name ("Intense Radio - We love Dance", "80s80s Digital Web"), "you're listening to…" ("Du hörst HIT RADIO FFH").
  They showed as the song, went to the history (58 rows in Damián's) and, the ones with an artist, to Last.fm and
  ListenBrainz. A station playing an artist of its name stays a song (Kiss FM playing Kiss). The history drops the ones
  it already had when it's read (electron/tracklog.js `notSong`); a station heard with no song, which Deck 90 writes
  as its place and its name, stays.
- A station keeps its own address, not where it sent Radio Browser's checker the day it checked (`url_resolved`):
  that was one of StreamTheWorld's servers, which come and go (Aspen failed for days at 24503.live.streamtheworld.com),
  or an address with that listener's token (80s80s' `?sABC=…`). `url_resolved` only for a playlist the player can't
  open (.pls, .m3u). The addresses already kept become lasting ones when the memories are read, and when one plays
  (`radioStable`: a StreamTheWorld server → its livestream-redirect; a streamabc.net address without its token).
  Checked against Radio Browser: Aspen, 80s80s, Absolute Radio 80s, Rock & Pop, La 100, Metro, Vorterix, Radio
  Paradise and Radio Swiss all answer with audio at the address kept.
- MusicBrainz's "busy" (503), asked when Last.fm can't say which side of a radio's "A - B" is the artist, is asked
  again 2 and 4 s later instead of leaving the song without its order.
- The DT-90's, DC-90's and DM-90's quarter-second checks wait for the page to load: a slow start ran one before
  loop.js and the names after it existed ("winShown is not defined", seen in the tests under load).

## 7.10.50

### Changed
- FM2 is the world's music now (Damián's choice, as Deck 90 for Android 0.1.70–0.1.71), eight memories: classical at
  its best, Czech Radio's D-dur lossless (FLAC, CESNET's relay) and WFMT Chicago (AAC 256); country, WSM 650 Nashville,
  SomaFM Boot Liquor (MP3 320) and 1.FM Classic Country (MP3 256); rock, RADIO BOB!, Radio ROKS Classic Rock (Kyiv,
  MP3 320) and SomaFM Left Coast 70s (MP3 320). Each keeps its Radio Browser name for when its address stops answering,
  and its city for the display (Prague, Chicago, Nashville, San Francisco, Kyiv). A profile with Buenos Aires' FM2
  gets them once (`radioMem.v` 3): the first eight places, and a station kept there by hand moves to the first free
  place after them. Buenos Aires' FM2 is `RADIO_FM2_BEFORE`, what the 7.10.39 replacements still point to.

## 7.10.49

### Added
- The radio's covers (as Deck 90 for Android 0.1.66–0.1.68): the song a station says ("Artist - Song", ICY or Radio
  Paradise's page) is looked up in Apple's iTunes Search from the main process (`electron/covers.js`; the station's
  country store, then the US one, then the first artist alone when a half names several), and a result counts only
  when its artist and song are the two halves of what was said, either way round. Live takes, remixes, extended mixes,
  reworks, demos and acoustic takes count only when the station said so; on a tie the oldest record wins. The picture
  (600 px, Apple's image servers only) reaches the page as a data URL. The header shows it beside the song, and big
  (hover or click) with the record's album and year and the station; Media Session gets it as artwork. Each song is
  asked once (100 kept). The radio test checks it against a pretend iTunes.

## 7.10.48

### Added
- ListenBrainz, beside Last.fm or instead of it (as Spotless 2.3.0): the radio's, the CD's and the DM-90's songs go to
  the person's ListenBrainz profile at the same moments (playing now after 5 s, a listen after half the song, 4 minutes,
  or 90 s of radio). ⚙ → EXTRAS → LISTENBRAINZ takes the user token from listenbrainz.org/settings (no API account),
  checked with `validate-token` and kept sealed in `listenbrainz.json`; listens wait there while offline and go
  together (`import`); a token ListenBrainz stops taking signs out and keeps them (`electron/listenbrainz.js`). The
  SCROBBLING lamp lights for either.

### Changed
- A radio's "Song - Artist" is turned by MusicBrainz with no Last.fm key at all (ListenBrainz alone).

## 7.10.47

### Fixed
- The radio's "Artist - Song" order: Last.fm's `track.getInfo` answers "Pro Required" since 2026-12-02 (about thirty
  failures a day in the log), so a title sent the other way round wasn't turned any more. MusicBrainz says which way
  round now (its count of recordings for each order, a second apart, with Deck 90's User-Agent); Last.fm is asked
  again a day later (`electron/lastfm.js`).

## 7.10.46

### Changed
- The DT-90's display as a VFD (`src/vendor/dt90-tuner.js`, patch 7.10.46): the text line is 23 cells that show their
  unlit dots, faint, and a long line moves a whole letter every 250 ms instead of sliding (no letter cut at its edges,
  four moves a second instead of sixty under the display's glow); an internet station's big name shows its unlit dots
  too; the glass has two filament wires and a sheen.
- The DT-90, DC-90 and DM-90 don't refresh while the window is in the tray or minimized.

## 7.10.45

### Fixed
- Radio Browser: two of the four servers the radio asked (nl1, at1) are gone. Its own list
  (`all.api.radio-browser.info/json/servers`) is asked once a day and tried first; de1, de2 and `all` after
  (`rbHosts` in `electron/main.js`).
- The radio after a long cut: it gave up after six tries 10 s apart (a router taking more than a minute to come back
  was the end of it). Now 2, 4, 8, 15 and 30 s apart, then every minute for half an hour (`RADIO_WAITS`), as Deck 90 for
  Android; and when Windows says the internet is back (`online`), a station waiting is tried at once, and one that
  couldn't start in the last half hour starts by itself.

### Changed
- A FLAC stream Radio Browser labels OGG or not at all is known by its address or name (`radioCodec`): Naim Radio's
  FLAC now wins over its AAC 320.
- The DM-90's component (`src/ui/jukebox/dm90.js`), for Deck 90 for Android's DM-90 front: `rows` (10–40),
  `setTrackWord`, `keyRoom` and `keysArea()`, `rowScale` with `cols()` and `rowHeight()`. The PC draws it as before.

## 7.10.44

### Added
- RIP on the DC-90: the audio CD to FLAC, as Deck 90 for Android's RIP. It asks where to (the Jellyfin music
  libraries' folders this PC can write to, from `/Library/VirtualFolders`, or the Desktop), stops the disc and copies it
  in a worker thread (`electron/ripworker.js`, started by `electron/cdrip.js`): the drive read as it is through
  `electron/cdraw.ps1` (DeviceIoControl: the TOC, IOCTL_CDROM_RAW_READ with retries then sector by sector, the speed,
  the drive's name); the read offset from AccurateRip's frame-450 checksums (`electron/accuraterip.js`), kept per disc,
  the drive's own once two discs agree; each track's v1/v2 checksums checked, a mismatch read again at 4×; FLAC written
  by `electron/flac.js` with Vorbis comments and the Cover Art Archive's big front cover; `Deck 90 - ripeo.txt` beside
  them. Ending in Jellyfin's folder, `/Library/Refresh`. The display shows the song, the percentage and where; RIP again
  cancels; a disc ripped before is said. The transport keys are narrower for the new key (a marked patch of
  dc90-cd.js, `setRip`). Test in rip.test.mjs (a pretend drive 667 samples late and a pretend AccurateRip: the files'
  MD5 is the disc's sound); the reader compiles in CI's Windows job (`scripts/test-cdraw.ps1`).

## 7.10.43

### Changed
- The stereo's LOUD lights red while the DE-90 shapes the sound (on, and not flat), and takes the unlit colour
  otherwise: `setLoud(on)` on both displays (the DP940's a marked patch, "loud"), driven by `stereoLoud()` in
  stereoText. Test in eq.test.mjs, on both fronts.

## 7.10.42

### Fixed
- The stereo's DISP on the temperature wrote the day's high and low with ↑ and ↓, which neither the DP940's 16-segment
  font nor the double DIN's dot letters have (they came out as ?). Now `MAX 31° · MIN 21°`: on the double DIN's second
  line, taking turns every 4 s with the place on the DP940's. The place is followed by the sky in words (`WX_TEXT`).
  Test in radio.test.mjs.

## 7.10.41

### Fixed
- The double DIN's bottom row placed its words at fixed x's, so a long quality (FLAC 16/44.1) ran into LIVE. It's now
  laid out from the words' measured widths, a little bigger (29 and 32 units): the temperature and the clock
  right-aligned at the end, the rest from LOUD on, and RAND then LOUD left out when there's no room. Test in
  radio.test.mjs.

## 7.10.40

### Fixed
- SETUP's CONECTAR with the password empty, already signed in to that server as that user, asked Jellyfin again and
  showed its "unauthorized" as if the session were wrong (it wasn't: the one before stays). Now it says it's
  connected and asks nothing; to sign in again, the password. Test in music.test.mjs.

## 7.10.39

### Changed
- The stations that came with Deck 90, checked one by one: Mother Earth closed (FM5 1–4 are FluxFM, Jazzradio, Venice
  Classic Radio and FluxFM ChillHop, 320 kbps); Con Vos and Radio 10 now answer only their own sites' players (FM2 1
  is Urbana Play 104.3, AM 2 is AM 750); Delta moved to HLS (its address is saved); Blue and Continental are looked
  up as "Blue FM 100.7" and "Continental 590". The memories people kept with the old ones are replaced on load
  (`RADIO_RETIRED`, by the name and search they came with; one found by hand stays).

### Added
- HLS stations: `radioList` no longer leaves them out, marks them (`hls`), and the page plays them straight
  (Chromium plays HLS itself), never through the proxy. Test: a live HLS station served by the pretend station.

### Fixed
- A memory looked up by name played whatever came first ("Radio 10" played a station of Chaco): `radioFits` keeps
  only the answers whose name has every word searched (radio, FM, AM and articles left out) or the search's words
  together ("AM750" = "AM 750"); none fitting is NO SIGNAL.

## 7.10.38

### Fixed
- Characters with no dot letter showed `?` on the units' displays (Pearl Jam's "½ Full" read "? FULL"):
  `Deck90DotText` (ui/jukebox/dot-glyphs.js) turns them into what they stand for before drawing, NFKC for the
  compatibility characters (½ → 1/2, ² → 2, ﬁ → fi, full-width → ASCII) and a small table for the rest (Ø → O,
  ß → SS, Æ → AE); characters with a glyph (…, ·, accented letters) are left alone. Used by the DM-90, the DT-90, the
  DC-90, the double DIN and the DP940 (vendor patches marked 7.10.38). New glyphs `¿` and `¡`.

## 7.10.37

### Fixed
- Signing in to Jellyfin from SETUP's SERVIDOR tab while SOURCE was PC or USB: `musicSignIn` called the source's API
  (`musicApi()`, the PC's library, which has no `signIn`), the call threw before its `.catch`, and SETUP stayed on
  "Conectando…" with CONECTAR disabled. It always goes to `window.jellyfin` now, and `jbSignInNow` catches anything
  left; Enter while it connects no longer starts a second sign-in. Test: localmusic.test.mjs signs in while on PC.

## 7.10.36

### Added
- DM-90 LISTS (`src/core/lists.js`, a seventh view key): the person's lists, each remembering where it was left
  (song, place, second). SERVER lists are Jellyfin playlists (`jellyfin.lists`: all, songs, create, add, remove,
  delete, places, place); the place goes in the user's DisplayPreferences for client `deck90` (`list:<id>`), so the
  Android app goes on from the same song and the other way round. PC and USB lists live in `deck90-lists`. + NEW LIST
  types its name on the display; Q held adds the marked item to the list in use (`listCur`); in a list Q held (or
  Delete) removes a song; in LISTS Q held twice deletes the list.
- Gapless: two players (`musicAudios`; `musicAudio` is the one sounding, `musicSpare` loads the next song as soon as
  one plays). A 5 ms watch in the last 1.5 s starts the spare 45 ms before the end and they swap; the old one finishes
  its last moment, then loads the one after. If the spare isn't ready, 'ended' starts the next as before.
- SETUP → SALIDA DE LA MÚSICA: the DM-90's output device (`musicSinkSet`, `setSinkId` on both players and on the
  equalizer's music chain), kept by id and label. The equalizer now has two chains (`eqGraphs`): the DM-90's music
  in its own, so its output can differ; `eqGraph` stays the first (radio, data CD).
- `?` opens the full key list, unit by unit (rack, stereo, DT-90, DC-90, DM-90, DE-90 and DV-90).
- Tests: LISTS against the pretend Jellyfin (now with playlists, preferences and byte ranges), gapless timing, the
  output kept by name, the key list, PC lists kept and resumed after a restart.

## 7.10.35

### Fixed
- Switching between the rack and the stereo (or the strip), and between the stereo's two fronts, showed for a moment
  the old view at the new window size: the rack squeezed into the stereo's shape, the stereo in a corner of the
  rack's. Before the window changes shape the main process now asks the page to go dark (`mini-cover`, an
  `html::after` cover) and waits for it to be on screen (`cover-ok`, at most 300 ms); the page fades it out once the
  new view is drawn at a steady size, the stereo's photo decoded (`miniUncover`). PWR or HDB held does the same in
  the page before `stereo-shape`.

## 7.10.34

### Added
- AUX on the stereo (both fronts: a hotspot over the AUX lamp's ring) switches straight to PC mode, what plays on the
  computer, through `stereoSwitch` like MODE (the source left is paused or stopped).

### Changed
- The double-DIN photo again, its buttons in the DP940's style (smooth acrylic lenses in thin dark rims, black keys
  below): registered onto the last one, every key within 1 px.

## 7.10.33

### Changed
- The double-DIN front's photo (`img/stereo/front-ddin.jpg`) redrawn: a generative render registered onto the old one
  (SIFT + RANSAC homography; median residual 0.8 px, every key within 3 px by phase correlation), same 1683 × 935, so
  `STEREO_DDIN`'s keys and display stay where they were.

## 7.10.32

### Fixed
- The DM-90's Jellyfin works with Jellyfin 12, which turns the legacy authorization off: a song's address carries
  the token as `ApiKey` (not `api_key`), and requests send only the `Authorization: MediaBrowser … Token=` header
  (no `X-Emby-Authorization`). The tests' pretend Jellyfin takes only those now.

## 7.10.31

### Changed
- HDB held also changes the stereo's front (PWR held still does), as on the Android app, where PWR held is SLEEP.
- The units' 5×7 dot letters moved out of dm90.js into `ui/jukebox/dot-glyphs.js` (`Deck90DotGlyphs`), shared by
  the DM-90, the stereo's double-DIN display (its default letters) and the Android app's face.

## 7.10.30

### Added
- **The double-DIN stereo** (PWR held, kept in the stereo's prefs as `front`): a second front,
  `img/stereo/front-ddin.jpg` (1683×935, an image model's double DIN of the DP940, its eject and the labels 9–12
  moved a few pixels onto their keys), with its keys made by stereo.js from the photo's pixels (`STEREO_DDIN`), and
  its own display, `ui/stereo/ddin-display.js` (`Deck90DoubleDin`): the DP940's calls (setRadio, setTrack, setPlayback,
  setElapsed, setLevels) and colours, so every SDM look applies, on a glass twice as tall: nine fixed 16-segment cells
  scrolling a long text a letter at a time (the DP940's font, `Deck90Display.FONT`), two 5×7 dot-matrix lines (the
  DM-90's glyphs, `Deck90Music.GLYPHS`: `setRadio({ line2 })`, `setTrack({ album })`), a 20-band spectrum analyser on
  `capture.aMain` (`setSpectrum`), the song's progress in segments, the clock and temperature always (`setClock`,
  `setTemp`), taller curved L/R meters. The window takes the front's shape (`winCtl.stereoShape`, `stereo-shape`).
- On it the radio shows the song and, under it, the station and its country; the DM-90 the artist and, under it, the
  album, its year and the place in the queue; the CD the disc's name, its tracks and length.

### Fixed
- The stereo's AUX lamp stayed dark while the DM-90's music played.

## 7.10.29

### Changed
- The car stereo's front (`img/stereo/front.jpg`) is a sharper photo at twice the size, 4002×1078: redrawn by an
  image model, then registered onto the old one (SIFT matches, a homography; 0.6 px median, 1.5 px worst at the old
  size), so the keys and the display over the LCD sit where they did. The layout stays in 2001×539 units.

## 7.10.28

### Added
- **FOLDERS on the DM-90** (PC and USB): the folders as they are on the disk, each with the songs under it
  (`localmusic.js` keeps every folder of a library, `read('folder')`; `musicFolder`, `musicFolderSongs`). ENTER opens a
  folder or plays its songs from the one marked, Q on a folder queues everything under it, BACK goes up. On SERVER the
  key says the folders are the PC's and USB's.
- **The QUEUE can be edited:** Q there moves the marked song to play next (it used to add a copy), Q held or Delete
  takes it out (`musicQueueRemove`, `musicQueueMoveNext`); the song playing stays.
- **Radio Paradise's FLAC streams name their songs:** they send no titles at all (one Ogg stream, no comments), so
  the proxy asks RP's now-playing page for the mix every 15 s. Other Ogg stations (FLAC, Vorbis, Opus) have their
  songs read from the comment header of each chained stream (`oggTitles`).

### Changed
- The DM-90's keys regrouped: REPEAT, SHUFFLE and SHUFFLE ALL beside the transport; BACK, ENTER and Q beside the
  lists and the knob; FOLDERS among the lists (six narrower keys under the transport).
- A list key pressed from inside one of its lists (an artist's album, a folder's folder) goes back to that list where
  it was; any list key starts afresh, so BACK no longer walks into an old path.
- SOURCE skips USB when no pendrive or card is plugged in (one plugged in still switches by itself).
- Radio scrobbles go the right way round: Last.fm is asked how many listeners it has for "A - B" each way
  (`lastfm.order`, track.getInfo unsigned); a station that sends "Song - Artist" (Absolute Radio) is turned, and each
  station's answers are kept (`deck90-lfm-stations`) for the songs Last.fm doesn't know. A line naming the station
  itself isn't scrobbled.

### Fixed
- The car stereo's display left a space blank: it now shows that cell's unlit segments, as every other cell
  (dp940-display.js, "blank cells").
- The DM-90's display showed '?' for ›, ─ and → (an artist's albums, a search's group titles, the letters typed to
  jump): they have glyphs now.

## 7.10.27

### Changed
- The DM-90's dotted cover has more definition: 40 × 40 dots of 2.1 (was 24 × 24 of 3.5) in the same 84 px, four
  brightnesses (was three), the picture shrunk in two steps with high-quality smoothing, a gentler contrast curve.

## 7.10.26

### Fixed
- The DM-90's dotted cover drew a solid bright triangle for some covers (a dark one, such as a black band at the top):
  its light was kept in float32 and compared with the darkest pixel's double, so that pixel came out a hair below zero,
  `Math.pow` of it was NaN, and the error diffusion carried the NaN right and down. Now doubles, clamped before the
  curve, and every dot's value bounded before it is quantised.

## 7.10.25

### Changed
- The header's cover is as tall as its display (44 px, was a 32 px thumbnail). With the mouse on it (or touched) it
  shows big under the header, 280 px, with the song, the artist, the album and year and the quality
  (`npBig`, header/nowplaying.js; moved to the body's end so no rack unit's stacking covers it).
- The DM-90 shows the album's cover in its display's own dots, left of the title: 24 × 24 dots in three brightnesses
  with error diffusion, in the display's colour (`dm.setCover`); the title, artist, quality and time bar move right of it.

## 7.10.24

### Added
- **The DM-90 plays the PC's music and a pendrive's: SOURCE SERVER → PC → USB.** `electron/localmusic.js` keeps two
  libraries, the folders added in SETUP → PC (`localmusic.json`) and the removable drives plugged in (Windows: the
  bridge reports them, `media.ps1` `{usb:{drives}}` every ~3 s; Linux: what's mounted under /media and /run/media),
  and answers `read` / `stream` / `cover` in Jellyfin's shapes, so core/music.js and the screens use one code for the
  three. Every file's tags come from its headers only (`electron/tags.js`: ID3v2/v1 with the MPEG frame and Xing/Info/
  VBRI, FLAC blocks, MP4 boxes and iTunes tags, Ogg Vorbis/Opus comments, WAV fmt/LIST/id3, ADTS), kept in
  `localmusic-index.json` by path, size and date; untagged files take their folders' names (Artist/Album/01 - Song,
  CD1/CD2 one album). Covers: the file's, the album's, or a picture in its folder. The sound streams from a server on
  127.0.0.1 with a secret in each address, ranges and CORS (the EQ takes it). The PC's folders are watched.
- The DM-90's faceplate: SOURCE between POWER and SETUP, and SERVER · PC · USB lamps on the display
  (`dm.setSource`). SETUP has a tab per source: the server's sign-in, the PC's folders (add, remove, read again, what
  was found and what can't be played) and the drives plugged in. A pendrive plugged in with the DM-90 on and quiet
  switches to USB; taken out, its songs leave the queue.
- **The queue is kept** (`deck90-music-queue`): opened again, the same song is ready and PLAY goes on from its second.

### Fixed
- The car stereo said CD under PLAY in the DM-90's mode; it says SRV, PC or USB. BAND there changed the radio's band;
  now it is the DM-90's SOURCE.

## 7.10.23

### Changed
- **LOC on the car stereo is the LOCAL band, as on Deck 90 for Android:** tapped, it goes to LOCAL, the 12 most heard
  stations of the weather's city (radio-near; found again for another city or after three days), its first playing;
  LOC again goes back to the band and memory before (`radioLocalGo`, `radioLocalBack`, core/radio.js). Held, the
  city's whole list in the search, as LOC did before. BAND from LOCAL goes back too; MEMO there keeps the station in
  the band before. The DT-90 shows LOCAL (`dt90-tuner.js`, patch 7.10.23) and the stereo's LOCAL lights.

## 7.10.22

### Changed
- **The VU's calibration comes back to AUTO once:** a fixed one saved from before (−18, −14 or −10 dBFS) pinned the
  needles with loud radios; it is read as AUTO, with a toast saying why. C fixes it again, and then it stays (the
  prefs keep `calAuto`).
- **A fixed calibration that pins the needles says so:** 8 seconds at the stop (`vuPinCheck`, loop.js) and a toast,
  once a run, tells that C goes to AUTO.
- The car stereo's display (`dp940-display.js`, patch "source") can name what plays under PLAY: `setTrack({ source })`,
  CD unless told. The PC shows CD as before; Deck 90 for Android says USB for a pendrive.

## 7.10.21

### Changed
- **LOCAL on the car stereo's display lights only for a local station:** in red while a station from LOC's list plays,
  dark (MONO's off colour) otherwise; it used to be lit always. It sits a little to the right, centred under the
  STEREO/MONO box (`dp940-display.js`, patch "local": `setRadio({ local })`). The phone's stereo shows the same.

## 7.10.20

### Added
- **LOC on the car stereo: the radios of your city.** The SCAN/LOC rocker under the display is two keys now, as
  printed: SCAN on its left half (as before), LOC on its right. LOC opens the radio search with the stations near the
  weather's place (Radio Browser within 40 km by coordinates, plus the town as a region and in the name, merged: each
  station once with its best stream, the most heard first). The search gets the same list as **CERCA**. The weather's
  place now keeps its country code, used to narrow the town searches. On the phone's stereo page SCAN keeps its half;
  the list opens on the PC.

### Fixed
- **The radio search no longer lists stations that can't play:** HLS streams (playlists of segments), video codecs and
  TV streams are left out.

## 7.10.19

### Fixed
- **The car stereo's meters no longer drop for an instant every few seconds** (on the PC and on the phone's stereo):
  the stereo calls `setPlayback(false)` before every radio update, and the display cleared its meters each time; the
  line under the dial changes every 4 s (song, station), so they fell to zero and climbed back. The display
  (`dp940-display.js`, patch "steady") now leaves them alone when it is already on the radio, and `setRadio` redraws
  only what changed: a new line only that line, a new quality or memory only the bottom row, the big digits and
  labels only for a new band, frequency, LIVE or MONO. Found on Deck 90 for Android, which shares the display.

## 7.10.18

### Added
- **Searching any station in the world from the car stereo**: SCAN held (1 s) opens the same search as the DT-90's (finder.js), titled without "DT-90", the card scrolling inside the stereo's short window; a station touched plays there (the rack's tuner isn't powered for it). A plain SCAN scans as before; the phone's SCAN held is ignored (the search is typed on the PC).

### Security
- **Last.fm's key, secret and session and Jellyfin's token are sealed** with the system's protection (Electron's `safeStorage`: DPAPI on Windows, so only this Windows user can open them; the keyring on Linux) instead of sitting in plain text in lastfm.json and jellyfin.json. A file from before is sealed the first time the program reads it; with no protection available (a Linux with no keyring) they're kept as they were, and a value sealed by another user or PC is left unopened and logged (`jsonfile.js`'s `lock`).

## 7.10.17

### Added
- **The covers of Deck 90's own sources in the header** (and on the phone): the DM-90's album cover from the Jellyfin server (`jellyfin.cover`, asked with the sign-in in a header, so no token in the page; kept for the run), and an audio CD's front cover from the Cover Art Archive for the release MusicBrainz named (`cdnames.cover`; `release` is now kept with the disc's names). The PC's players already had theirs.

### Changed
- **The clock and the weather show with every frame**: CLASSIC had none (the header's layout rules no longer need the titanium family; their colours still follow each frame).

## 7.10.16

A review of the parts not reviewed yet (the main process, the page around the units).

### Added
- **Touching the header's time changes the colour** of the clock and the rack's displays, as COLOR does (held: the colour before). It's out of the window's drag area.

### Fixed
- **A held key acts once.** F flipped full screen on and off, F1–F5 a slot's two looks, 1–8, 9, 0, J, U, W, Z, H and A a module, at key-repeat speed (and saved the prefs each time). Only T, V, K, N and C go on stepping while held.
- **TAPE ONLY (Z) ends when a module is changed by hand or a look is applied**: its button stayed lit, a look saved then kept the modules from before Z, ↻ ROTAR stayed frozen and Z threw the change away.
- **The history window** made its whole table again every second (up to 500 rows), so a title's tooltip or a selection vanished; now only the "now" line is, and the table when a song goes into the file.
- **GUARDAR COPIA** also carries the saved songs (★), the equalizer, and the CD's and the DM-90's modes.
- G says so when the song can't be saved (no room left for the settings); ACERCA DE lists J, U, W and G.
- **Last.fm**: a song ending while the queue was being sent sent the same batch again and dropped the entries after it; one send at a time now, and what was sent is taken out by itself.
- **lastfm.json, jellyfin.json and cd-names.json** are written to a .tmp and renamed (a crash mid-write left half a file, and Last.fm's key, session and waiting scrobbles, or the Jellyfin sign-in, were lost without a word); one that can't be read is kept as .bad (`electron/jsonfile.js`).
- **Windows**: a bridge that can't even start (powershell.exe blocked by an antivirus or AppLocker) is started again with the same backoff; it stayed "running" and silent, with no now playing and the CD's keys going nowhere.

### Security
- **The phone server answers only local devices**: private, link-local, carrier-grade NAT (Tailscale) and loopback addresses; a new phone key is 16 bytes (6 before; a phone already paired keeps its key).
- **CI**: the workflow's token is read-only except in the job that publishes, the test jobs' checkouts keep no token, and the dependencies are pinned by a `package-lock.json` (`npm ci`).

### Faster
- The header is told about Deck 90's own sources only when something in it changed (or every 5 s), instead of every second with the clock laid out again; the SPOTIFY readout is written only when it changes; the beat ring restarts without a layout of the page; the cassette's 7-segment digits keep their shapes instead of making them every frame; the phone server makes each frame's text once for all phones; Linux's now playing asks D-Bus every 1.5 s when paused and 2.5 s with no player (600 ms only while playing).

## 7.10.15

### Added
- **Ten more display colours** (24 in all): mint, turquoise, emerald, cobalt, indigo, purple, magenta, coral, peach and lavender, for the rack's displays and the header.
- **COLOR and DIMMER on the DV-90** (held COLOR: the colour before): they were only on the DM-90, so without Jellyfin there was no way to change them. The DV-90's 10 … 80 keys are a little narrower to make room.
- **⚙ PANTALLA → DISPLAYS and BRILLO**: every colour as a swatch lit in itself (two rows of twelve, the chosen one ringed) and the three brightness levels, in step with the keys (`unitColorSet`, `unitColorStep`, `unitDimSet` in jukebox.js, shared by the three places).

### Changed
- **The DE-90 sits above the DV-90**, as an equalizer goes between the sources and the amplifier in a rack.

## 7.10.14

### Added
- **DE-90 graphic equalizer** (`core/eq.js`, `ui/eq/`, W or VER → EQ): ten bands (31 Hz … 16 kHz, ±12 dB; a low and a high shelf at the ends, peaks between) for what Deck 90 plays itself: the radio, the DM-90 and a data CD's files. A rack unit in the DV-90's plate: the curve as ten columns on the display, EQ on/off, ◀ ▶ the band, − + (held, they repeat; the wheel) and a knob its level, a column touched or dragged sets that band, presets FLAT, ROCK, POP, JAZZ, CLASSIC, VOCAL, BASS, LOUD, and USER (any band changed by hand; kept). One Web Audio chain: half the highest boost taken off before the bands and a limiter after them, so a boost doesn't clip; off, the sound passes by the bands untouched (crossed over smoothly). A player joins the chain only the first time the equalizer is on. The main process lets media answers to the page be read by it (`Access-Control-Allow-Origin` on media responses for our window; the players ask with `crossOrigin`). The PC's players and an audio CD (Windows plays it) don't pass through Deck 90. COLOR, DIMMER and the frames reach it.

### Fixed
- **The car stereo showed 99 for a DM-90 track past 99** (SHUFFLE ALL): the display's number goes to 9999, smaller from 100 (vendor patch).
- **The CD** (a review of the DC-90 and the stereo's CD mode):
  - A quick skip still on its way (0.25 s) played after STOP, POWER off or the radio taking the sound; POWER off while the disc was seeking left it playing.
  - REPEAT and SHUFFLE at the disc's end: when the drive's "stopped" came before the program's jump, the disc just ended; now it goes on. Without them, a finished disc is back at its first song, so PLAY starts it from there (it replayed the last one).
  - Closing the tray read the disc once after a fixed 3.5 s (NO DISC on a slow drive): it's read every 2 s until the disc has spun up, up to 15 s (CLOSING… meanwhile).
  - A disc taken out with the drive's own button is noticed (the drive's `open`); PLAY then reads the drive again.
  - A read the drive doesn't answer is asked again after 9 s, then said; a key pressed while the disc is being read doesn't start another read; a second PLAY while it seeks doesn't seek again.
  - While the bridge restarts on Windows, CD commands wait for it (they got WINDOWS ONLY until POWER).
  - The bridge: the CD's C# compiled a moment after it starts (the first key waited for it); `cd-info` on a drive already open with a disc doesn't ask WMI again; a command waiting behind another goes before the "now playing" refresh (the PC's pause, then the CD's play, waited for a whole refresh); pause and stop wait for the drive; a play is followed for a few seconds even if the drive still says stopped while spinning up; the position carries its frames (REPEAT and SHUFFLE's jumps land closer to the song's end).
  - MusicBrainz waits 12 s for each try (30 s; three tries took up to 96 s before the numbers' retry).
  - The car stereo starts a disc as the DC-90 does (through `cdGo`, taking the sound from the PC and the radio), a disc read again while it plays goes on (it restarted at track 1, also with SLOT), its mode switch pauses a seeking disc too, ⏏ again closes the tray, and closing it gives the PC's player back.
  - The PC's player the DM-90 had paused is the CD's to resume when the CD takes the sound; a second data disc reads its files' quality again; re-reading the same disc keeps SHUFFLE's draw.

## 7.10.13

### Added
- **The DT-90's top right** (over L and R, empty until now; vendor patch `corner`/`cornerSub`): the clock, and under it SLEEP's minutes left, else how much EVEN LEVEL turns the station down, else the seconds the player has ahead.
- **SLEEP** (DISP held on the DT-90): the radio goes off in 15, 30, 60 or 90 minutes; held again, the next, then off.
- **DISP** goes through the station line, the song alone, the temperature and the time this station has been on the air (the clock moved to the top right); **MODE** adds "all of it" (song, place and dial, quality).

### Changed
- **The DM-90's TRACK has four digits** (SHUFFLE ALL queues thousands of songs; it stuck at 999), the total in smaller dots.

### Fixed
- **Tuning another station silenced the one before only when the new address arrived** (seconds of a Radio Browser lookup): it goes quiet at once now. An address that answered after its 12 s didn't start playing behind the display's NO SIGNAL anymore.
- **A saved station's address was erased when it failed**, even in a reconnect after a short internet cut (FM4, FM5 and HI-FI's chosen streams were lost): it's kept now; the station's other streams are looked up once, and reconnects simply try again later.
- **The radio being tuned, reconnecting or scanning kept going when the CD or the DM-90 took the sound**, and then took it back (`radioActive`); the CD also stops the car stereo's radio.
- **The car stereo's radio pause** paused the stream itself (a live stream doesn't wait; the proxy kept filling, the waiting timer re-tuned it): it stops it waiting for ▶, through the radio's source; the proxy feeds a player that stopped reading 8 MB at most.
- **The DM-90**: a song the list said nothing about that won't play as it is (ALAC, WMA…) is asked again as FLAC, and one that won't play at all is skipped (SHUFFLE ALL went quiet at the first); one read of a list at a time (SEARCH and SHUFFLE ALL together read 15,000 songs twice) and a library chosen meanwhile doesn't get the old one's index; QUEUE and SEARCH aren't covered by a slower list arriving late; Q after a queue that ended goes first instead of replacing it; Q'd songs keep their order once the first starts; a token the server rejects signs out (SETUP said "connected" while every list failed); a failed sign-in keeps the session before.
- **Radio Browser**: the host that answered last goes first and each gets 7 s (four slow ones were a minute of TUNING…); SIGNAL's stall mark doesn't carry to the next station; the PC's player comes back when the radio is stopped from the stereo or SLEEP; MEMO pressed twice quickly keeps its 6 s; the radio stays the header's source while reconnecting; Last.fm counts a song played again from the start (REPEAT one).

## 7.10.12

### Changed
- **Twelve radio memories a band**: 1–6 held are 7–12 (1 → 7 … 6 → 12, as the DP940 prints them), on the DT-90, the car stereo and the phone's stereo. Keeping a station is MEMO then the number (held for 7–12) on the DT-90, and BAND held (A.MEM, printed under it) then the number on the stereo; holding a number no longer overwrites a memory. The DT-90 shows M7…M12 with the lamp of the key held (vendor patch); the radio search keeps the station in 1–12; the deck's ◀◀ ▶▶ go through all twelve. Saved memories gain six empty ones.

## 7.10.11

### Added
- **DV-90 master volume** (`ui/volume/`, U or VER → VOLUMEN): a rack unit in the tuner's and CD's materials for the computer's volume: big digits, a 50-cell bar, MUTE, the L/R level of what plays, a VOLUME knob (dragged round, or the wheel anywhere on it), − and + (held, they repeat) and 10 … 80. It sets Windows' volume to a number through the bridge (`vol-set`, `vol-mute`, `vol-get`: Core Audio's SetMasterVolumeLevelScalar and SetMute; on Linux pactl) and follows it when it changes elsewhere (read every 3 s while it shows). COLOR, DIMMER and the frames reach it.
- **G keeps the song playing** (MEMO held on the DT-90 too), from the radio (the song the station names), the CD, the DM-90 or the PC: L → ★ GUARDADOS lists them with when and where they played, a search on YouTube and Spotify, and a CSV (`ui/app/saved.js`, deck90-saved). G passes through the DM-90's keyboard like E, P and J.
- **FM5**: Mother Earth's four channels (FLAC from vinyl and hi-res), Naim Radio and Jazz24; the DT-90 has a seventh band key (vendor patch: band keys 36 wide, memories 68).
- **SCROBBLING by SIG** in the header while Last.fm is connected: lit in Last.fm's red while the song playing goes to it, a green flash when one is scrobbled.
- **The DM-90's time switches on a touch** between the time left and the time played, as the DC-90's does; remembered.

## 7.10.10

### Added
- **Any radio station in the world**: SCAN held on the DT-90 opens a search by name and/or country (Radio Browser's `stations/search`, the 60 most heard, `radio-search` in main.js), each with where it is and its quality (HI-FI on FLAC). One touched plays as a tuned station; the 1–6 under the list keep the one playing in the band's memories (`ui/tuner/finder.js`).
- **Last.fm for the radio, the CD and the DM-90** (`electron/lastfm.js`, `ui/app/lastfm.js`): now playing after 5 s, a scrobble once a song was heard half its length or 4 minutes (a radio song, of unknown length, 90 s; only when the station names it "Artist - Song"). The person's own API key and secret (Last.fm wants an API account per application; nothing in the repo), Last.fm's desktop sign-in in the browser, the session kept in userData/lastfm.json; scrobbles that can't go wait there. What the PC's player plays isn't sent (Spotify scrobbles its own). ⚙ → EXTRAS → LAST.FM.
- **The DM-90's library**: SETUP held goes through all the server's music libraries merged, then each one; the SETUP dialog lists them. The lists, SEARCH and SHUFFLE ALL read only the one chosen (`Library` in `jf-read`), its name after the list's count; remembered. The pretend server's libraries have Jellyfin-like (hex) ids.

## 7.10.9

### Changed
- **Bigger letters on the units' keys**: the DT-90's, the DC-90's and the DM-90's keys write their names at 10.5 (POWER and the memory numbers 12), each as big as its key lets it be (`keyFont`, vendor patches), instead of 8.4–8.8.
- **The header display follows COLOR and DIMMER**: the clock's digits, the song, the date and the weather take the rack's display colour (aqua by default, as before), and DIMMER dims or lifts them with the units (`hdrApply` in clock.js, `--hdr-*` in header.css).

### Fixed
- **Accented capitals looked lower case** on the units' dot-matrix displays (BABASóNICOS, EL íDOLO): squeezed into the 5 × 7 cell with their accent. They're now the full capital with the accent in a dot above the cell (Á É Í Ó Ú Ü); the DC-90's and DM-90's title and artist lines have room for it.

## 7.10.8

### Fixed
- **Black bands round the car stereo**: its window could take any shape (up to 300 tall), so the face, which keeps its own 2001 × 539 shape, left black above and below or at the sides. The window now has the face's shape (`setAspectRatio`, and a moment after a resize that left it out of shape, as on Linux or with Windows' snapping, it goes back following the edge dragged), from 480 wide up to the widest screen; the face may be up to 2 px wider than the height gives, so a whole-pixel height crops a fraction of a pixel instead of leaving a black hairline.

## 7.10.7

### Added
- **The cassette decks' keys drive Deck 90's own sources**: while the DC-90, the DM-90 or the radio plays (or waits paused), ◀◀ ▶ ■ ▶▶ ❚❚ on the decks and on the CD-90 tape style work it instead of Spotless (on the radio ◀◀ ▶▶ go through the band's memories, ■ and ❚❚ stop it waiting for ▶). nowplaying.js keeps a list of sources (`npSource(name, info, cmd)`): the one playing gets the header, the history, the deck's keys and the media session (the keyboard's media keys, Windows' flyout). The handovers that pause the PC's player now look at the PC's own state (`npPcPlaying`), not at the header.
- **The radio and the CD in the header and the history (L)**: the song a station sends ("Artist - Song", else the station and where it is), a CD's song from MusicBrainz or a file's name. EVEN LEVEL's gain counts as the player's volume in the history's master figures.
- **HI-FI band** on the DT-90 (a sixth band key; the memories narrower, vendor patch) and on the stereo's BAND: Radio Paradise's four mixes in FLAC, Intense Radio and Hi On Line in FLAC. The proxy reads an Ogg stream's first page, so Ogg FLAC and Opus show as FLAC and OPUS.
- **EVEN LEVEL**: the radio's own volume brings loud stations down to about −16 LUFS (never up), following a station's loudness over half a minute; each station keeps its level for the next time. MODE held turns it off and on.
- **SIGNAL is the stream's health**: the seconds of sound the player has ahead, as the proxy counts them (five bars from 6 s, one under 1 s), one bar less for a minute after a stall or a break.

### Changed
- **The best stream of a station**: Radio Browser's streams of the same station go best first (FLAC, then Opus, AAC and Ogg, then MP3, each by bitrate). A station saved before is checked once and moves to a clearly better stream of itself, keeping the old one as a fallback.
- **A cushion against cuts**: the proxy holds a station's first 3 s and hands them over at once (most stations send 4 s at once, so there's no wait), so the player has them ahead; when the station's connection breaks, the proxy asks again (up to 4 times, 0.5–3 s apart) and goes on in the same answer, so MP3 and AAC stations play through without RECONNECTING. The pretend station sends its first 4 s at once, like Icecast, and can go off the air (`down(ms)`).

## 7.10.6

### Fixed
- **E didn't open the stereo** after using the DM-90 (it had the keyboard, and E was a letter to jump to) and, at times, right after the program started (a frameless window on Windows in front with its page deaf to the keys). E, P and J are now always the program's (Shift + a letter jumps with any letter), and the window coming to the front gives its page the keyboard.

### Changed
- **DIMMER dims the whole rack**: the tuner and the CD follow the DM-90's DIMMER (brightest: brighter with a glow; low: dimmer), as COLOR already did.

## 7.10.5

### Added
- **SDM ORIGINAL**: the colours of Damián's own DP940, sampled from photos of it lit: violet glass, pale yellow segments over olive unlit ones (as visible as on the real glass), olive labels, S-HDB in dark red on a red-orange lamp, white meters.
- **The real unit's ▽△ and round DISC mark** above the R meter, where the display was empty; DISC lights with a disc in (vendor patch "disc logo", `setTrack({ disc })`), every look colours them.

## 7.10.4

### Added
- **The car stereo plays the DM-90's music**: a fourth MODE, SERVER (PC → RADIO → CD → SERVER). The display shows the song like a CD's (its number in the queue, the time left, the quality); SEL plays or pauses (with nothing queued, the whole library at random), TRACK ◀ ▶ move through the queue. The stereo opens on SERVER when the DM-90 is playing, and closing it hands the music back to the rack's DM-90 (`jbKeeps`).
- **The header hears the DM-90**: its song, artist and album and the time, and the history (L) counts its songs. The page's media session says the song too, so Windows' media flyout shows it and the keyboard's media keys play, pause and skip it. What the PC's player says meanwhile is kept and shown again when the DM-90 stops (`npOverrideSet`).

### Changed
- **SEARCH shows its results in three groups**, each under its title (ARTISTS · 3, ALBUMS · 12, SONGS · 140); the first found is marked and ↑ ↓ skip the titles.
- **The DM-90 takes the keyboard on a click**, no longer when the pointer just passes over it (E, P and the rest work while the mouse is there); a faint glow round it says it has it, and Esc or a click elsewhere gives it back.

## 7.10.3

### Fixed
- **SONGS (and so SEARCH) failed on a big library**: all its songs came in one answer that took longer than the 20 s the program waits ("items failed: This operation was aborted"), and only the first of the server's music libraries was read. Lists now come from every music library, in pages of 2,000 with no images or user data, each page waiting up to 60 s; the page sorts the merged lists (accents and a leading article aside). The pretend server has a second music library.

### Added
- **SHUFFLE ALL** on the DM-90: every song of the library at random (`musicShuffleAll`; the queue holds up to 100,000).
- **COLOR on the DM-90 colours the displays of the whole rack** (the DT-90, the DC-90 and the DM-90, as one system): aqua, amber, green, blue, white, red, violet, orange, yellow, cyan, pink, lime, ice and gold; held, the one before. Set as `--vfd` / `--vfd-dim` on the three panels, saved in the prefs (`jukebox.color`).
- **DIMMER on the DM-90**: bright (the new default, a halo round the dots), brightest, low.

### Changed
- **The DM-90's display reads better**: fuller dots, the list's letters bigger (pitch 2.2), the quality line and the list's header bigger, everything brighter. The keys are narrower to make room for DIMMER and COLOR.

## 7.10.2

### Changed
- **The DM-90's scroll bar takes the pointer**: drag its thumb, or click the bar to jump there (`seek`, a fraction of the list) — through 1,400 albums in a moment. Wider, its thumb at least 14 units tall.
- **The list is brighter**: rows at .9 (were .72), the artist column .85, the time and quality .92.
- **SEARCH finds as you type**, over the whole library read once (`musicSearchReady`: artists, albums and every song, indexed without accents): any words in any order in the song, the artist or the album ("seca vivo"), names starting with what was typed first; counts on the right ("1 ARTIST · 3 ALBUMS · 24 SONGS"). ↑ ↓ move through the results while typing, ENTER opens or plays the marked one, ESC keeps the results, ◀ BACK returns to them.

## 7.10.1

### Changed
- **The units' displays speak English**, as 90s hi-fi did: the DT-90 (STANDBY · CD PLAYING, TUNING…, NO SIGNAL, RECONNECTING…, LIVE, QUALITY MP3 · 128 KBPS, places and countries in English), the DC-90 (TRAY OPEN, READING DISC…, NO DISC, NO CD DRIVE, AUDIO CD · TRACK 01, MP3 DISC · 1 OF 2), the DM-90 (its keys ARTISTS, ALBUMS, SONGS, QUEUE, SEARCH, ◀ BACK, Q · PLAY NEXT; SELECT A SONG, NO SERVER · SETUP; "FLAC LOSSLESS · 24 BIT / 96 KHZ · 4608 KBPS · STEREO") and the car stereo (READING, NO DISC, NO WEATHER, LIVE, PC AUDIO). Toasts, SETUP and the notes stay in Spanish.

### Fixed
- **The DC-90 kept "TRACK 01 /01" with the tray open** (and with no disc). It shows dashes and no count now (vendor patch 7.9.23: track 0 is no track).

## 7.10.0

### Added
- **The DM-90 Digital Music Server**, a double rack unit (1200 × 560, the DT-90 and DC-90's metal, keys, screws, glyphs and VFD) for the person's Jellyfin music (VER → MÚSICA, or J). `src/ui/jukebox/dm90.js` draws it (each list line one dot path, so a long list redraws fast; the SELECT knob turns with the wheel or a drag), `jukebox.js` runs its lists and keys, `src/core/music.js` the library, queue and player, `electron/jellyfin.js` the server.
  - **SETUP** signs in with the server's address, user and password (`/Users/AuthenticateByName`); only the access token is kept (`userData/jellyfin.json`), never the password. Music only: the first library whose CollectionType is `music`, added to every read; the page reads only through `jf-read`'s list of paths and keys.
  - **The song playing**: name, artist · album (year), the quality spelled out from its media stream ("FLAC SIN PÉRDIDA · 24 BITS / 96 KHZ · 4608 KBPS · ESTÉREO"), the time left, its place in the queue, PLAY / PAUSE / NET lamps, L/R meters, REPEAT and SHUFFLE lamps.
  - **The list**: ARTISTAS → an artist's ÁLBUMES → its songs (number, length, "FLAC 24/96" / "MP3 320"), TEMAS (every song), COLA and BUSCAR (artists, albums and songs). SELECT, the wheel, ↑ ↓ PgUp PgDn Home End, letters jump to the first name starting so (articles skipped), ENTER or a double click opens or plays from there, ◀ ATRÁS / Backspace goes back.
  - **Q** (key and keyboard) puts the marked song, album or artist right after the song playing, in the order chosen, even shuffled. REPEAT (all, one, off) and SHUFFLE, saved in `deck90-music`.
  - Plays the file as it is (`/Audio/{id}/stream?static=true`); codecs the window can't play (ALAC, WMA, APE, DSD) come as FLAC from the server. Takes turns with the radio and the CD; the PC's player waits and goes on when the unit goes off.
- Tests: `tests/music.test.mjs` with a pretend Jellyfin (`tests/lib/jellyfin.mjs`: 30 artists, 90 albums, 720 songs and a movie library that must never show).

## 7.9.22

### Fixed
- **PAUSE on an audio CD didn't light, and PLAY started the song over.** Windows' CD audio (MCI) has no paused state: after `pause` it reports `stopped` at the same place. After the program's own pause (`cdCmd` remembers it) a stopped disc is now paused: the PAUSE lamp lights and PLAY goes on with `cd-resume`. The pretend drive in the tests now answers a pause as Windows does.

### Added
- **The disc's quality on the DC-90**, under the track count, and the same on the car stereo (`cdQuality`): an audio CD "CD 16/44"; a file its format with bits and kHz from its header (FLAC 24/96, WAV 16/44) or its average kbps without the tags (MP3 320), read by the main process (`electron/audiofile.js`, `cd-file-info`). A disc of files says its format ("DISCO FLAC · 1 DE 12").
- **The DC-90's artist line scrolls** when it doesn't fit, as the title does (vendor patch 7.9.22).

## 7.9.21

### Changed
- **POWER on one unit no longer cuts the other.** The DT-90's POWER with the DC-90 playing turns the tuner on in standby (its station shown, `EN ESPERA · SUENA EL CD`); a memory, band, ◀ ▶ or SCAN tunes and pauses the CD. The DC-90's POWER with the radio playing only reads the disc (`cd-info`: names and songs on the display); PLAY or another CD key plays it. A key that wakes a unit still plays at once (`cdUnitOn(on, keyPlays)`).
- **HIELO and ZAFIRO without the readout strip** (`noRead`): the face fills the panel. New thumbnails.
- **The DT-90's display says more**: one line "STATION · ARTIST - SONG"; the stream's quality after TUNED ("MP3 128") and where the station is under the memory ("BS AS", "PARÍS", "SEATTLE", or the country from Radio Browser's code: `radioPlace`), drawn by a vendor patch, `setRadio({ quality, place })`. MODE picks what follows the station: the song, its city, country and dial, or the quality spelled out.
- **The car stereo's DISP**: BPM and LOUDNESS go; HORA Y TEMPERATURA alternates both every 4 s; TIEMPO counts down what's left of the song in the big digits ("03  -2:41", on a CD and on the PC's player when it sends the length). At the bottom, a CD shows the time left and its song's number big on the right, and the quality: the radio's stream ("MP3 128"), an audio CD "CD 16/44", a disc of files its format (FLAC, MP3, WAV). LOCAL is red. Vendor patch "info" on the DP940: `setTrack({ number, length, quality })`, `setRadio({ quality })`.

### Added
- **The volume on the stereo's display**: VOL ▲ ▼ write "VOL 24" big for two seconds, ATT "ATT". Windows' number comes from the bridge after the keys (Core Audio, `{ vol, mute }`, -1 when it can't be read; checked in the Windows job); on Linux the keys move the default sink with `pactl`.
- **Seven SDM looks**: CARBONO, NEÓN, ESMERALDA, PLASMA, and three that change the whole front (`face`): TOKIO (black front, keys lit blue, after Sony's 2000s units), ESTUDIO (matte black pro front, amber glass) and TITANIO (silver pro front, black glass). On the phone too.
- **A station whose sound drops is tuned again by itself**: an error, the end of the stream or 10 s without data while on the air tune it again (RECONECTANDO…, every 10 s for a minute); a station that can't be reached says SIN SEÑAL (`radioTrouble`), on the DT-90 and the stereo. The pretend station can drop its streams (`drop()`).

## 7.9.20

### Added
- **ANTRACITA and PLATA frames** (`fin-anthracite`, `fin-silver`): brushed metal made from the titanium texture's grain at its contrast; ANTRACITA turns the DT-90 and DC-90 black, PLATA keeps them silver, with dark engraved labels.
- **HIELO and ZAFIRO VU faces** (`PETROL`, `SAPPHIRE`): classic needle meters with a clean scale (`noBand`, `noPct`), white ink and a fine cream needle; picker thumbnails and the phone's buttons.

## 7.9.19

### Fixed
- **A CD whose names didn't come stayed without them.** A MusicBrainz answer slower than 15 s aborted the lookup, and the page never asked again for that disc. The lookup now waits 30 s and tries three times; still nothing, it tells the page (`{ error }`), which asks again a minute later and on the next read of the disc. Test: a disc whose names don't come at first gets them on the next read.

## 7.9.18

### Internal
- **Shared state in owned objects**: the Web Audio graph and `running` become `capture`, frame timing `pace` (both in core.js), what the worklets send `worklet` (audio.js); the phone's shim defines what its shared files read. The screens change the radio and the CD only through core functions (`radioScanSet`, `cdStopHere`, `cdPauseHere`). 34 `typeof` checks on names of scripts loaded earlier are gone. `scripts/globals.mjs` reports what is still set across files. CLAUDE.md gets the rules (Shared names). No change for the user.

## 7.9.17

### Internal
- **One folder per module**: `src/js/*.js` move to `src/ui/<module>/` (app, meters, tape, header, mini, stereo, tuner, cdunit) and `styles.css` is split, in its own order, into twelve stylesheets beside them (`stereo-face.css` moves to `ui/stereo/`). The phone's server maps the same URLs to the new files.
- **`scripts/shots.mjs` and `scripts/shots-compare.py`** take pictures of 17 states of the program and compare two runs; the move and the split are pixel-identical.

## 7.9.16

### Internal
- **The radio and CD engines move to `src/core/`** (`radio.js`, `cd.js`), out of `stereo.js`, with a hub (`src/core/events.js`) through which they say what changed: `radio`, `radio-on-air`, `radio-off`, `cd`, `cd-disc`, `notice`. They no longer call the car stereo, the tuner, the CD unit or the toast; those listen. No change for the user.
- **What's saved goes through `src/core/store.js`** (`store.read`, `store.write`, `store.section` of deck90-prefs): a missing or damaged setting gives the default, never an error.
- **The program's tests are in the repo** (`tests/*.test.mjs`, `npm test`) and a release waits for them.

## 7.9.15

### Changed
- **Tuner and CD both stay on; one sounds at a time.** The CD taking the sound silences the radio with `radioStop(true)` (the tuner stays powered, dimmed `.idle`, "EN ESPERA · SUENA EL CD"); the radio sounding (POWER, memory, band, ◀ ▶) pauses the CD (`cdUnitYield` pauses instead of powering off), PLAY resumes it. The silent unit's meters stay still. Each unit goes off only with its own POWER.

## 7.9.14

### Added
- **REPEAT (all / one / off) and SHUFFLE on the DC-90**: two keys beside NEXT, lamps under the meters (vendor `setModes`). The drive plays a disc straight through by itself, so near each song's end (len − 0.35 s) the program jumps only when the modes want a song other than the natural next one; shuffle deals each song once, redeals with REPEAT, stops without. NEXT/PREV follow the draw. MP3 discs too. Saved in `deck90-cdmodes`.

## 7.9.13

### Changed
- **CD and tuner level meters end in yellow and red** (segments 19–21 and 22–24), the zones faintly visible when unlit (vendor patches, also in the tuner's patch script).
- **Touching the CD's time shows the time left** (DC-90 `setTimeMode('remain')`, a minus bar left of the digits); touching again goes back to the time played. Remembered in the prefs (`cdunit.remain`).

## 7.9.12

### Changed
- **The header clock in the DC-90's digits**: time and temperature drawn with the CD unit's segment geometry (30 × 52 beveled cell), its VFD colors (#80ffe5 lit, #193e34 unlit, always visible behind) and a tight glow; the colon as the CD's two round dots. Day and weather words take the same aqua.

## 7.9.11

### Changed
- **The realistic DT-90** (Damián's revision, finished like the DC-90): the display spans the whole front (1130 × 104), frequency and text much larger, the dial below end to end, the knob at the side. The bands are keys of the tuner itself beside POWER (FM1 FM2 FM3 FM4 AM, ids band-fm1..band-am, lit for the one playing) instead of the overlay keys and the BAND key; memories 1–6 narrower beside them. Re-applied patches: internet-only stations (dashes, no needle, the name big over the digits), M-, FM4, MODE without lamp, RDS scroll with animations off. Tuner and CD panels both up to 250 px.

## 7.9.10

### Changed
- **The DC-90 with the big display** (Damián's revision 3): the display spans the whole front (1130 × 104, twice as tall), the time and the song about twice as big, the artist, lamps and meters larger; POWER moves down beside the transport, the drawer as wide as before. The unit is taller (1200 × 280) and its panel grows to 250 px. A long title still scrolls with Windows' animations off; the year after the album shows only when it fits.

## 7.9.9

### Fixed
- **A CD's long song title didn't scroll on the car stereo** (a song from the PC did). The CD redraws the display on every report from the drive, about once a second, and each redraw started the scroll over, so it never got past its first pause. The scroll starts over only for a new title now.

## 7.9.8

### Changed
- **The DC-90's display is a little larger:** its window is 58 tall instead of 49, and the time, track, song, artist, lamps and meters are about a fifth bigger, the drawer as it was.

## 7.9.7

### Fixed
- **Long titles stayed cut ("SHE'S THE O") on the car stereo, the tuner and the DC-90.** The three displays stopped scrolling when Windows asks for less motion (Windows' animation effects off), which also stopped them on the PC that has it. A title that doesn't fit always scrolls now: it waits a moment, glides to its end, waits and comes back.

## 7.9.6

### Fixed
- **The VU's PEAK lamp hardly ever lit:** it waited for a clip (a sample at 0 dBFS). It lights now when the needle is in the red (+1 VU and over) or a peak comes within 3 dB of clipping (the needle is too slow to show those), at least a quarter second; on the phone too.

## 7.9.5

### Added
- **An audio CD's names:** the DC-90 and the car stereo show each song's title and artist, and the album and year, instead of PISTA 03. An audio CD carries no names, only where each track starts: the bridge now reads that table of contents from the drive, the program turns it into the disc's MusicBrainz ID and asks MusicBrainz's free database for the release (by the exact ID, or the closest by its table of contents). Only the disc's numbers are sent; the answer is kept in the program's folder (cd-names.json), so each disc is looked up once. A disc MusicBrainz doesn't know keeps its track numbers (and is asked again a day later).

## 7.9.4

### Added
- **The car stereo on the phone:** the phone display has an ESTÉREO view (swipe sideways, or ◫): the DP940's front with its display live, drawn on the phone by the same component and showing exactly what the PC's stereo shows (the station, its song and quality, the CD's track, the song from the PC, the SDM colour and HDB brightness), its meters on the PC's sound. Its keys work the PC's stereo: VOL (held, it repeats), ATT, SEL, MODE (PC · RADIO · CD), DISP, BAND, SCAN, TUNE/TRACK, the memories 1–6 (held 1 s: keep the station there; on a CD, tracks 7–12), HDB, SDM, the CD slot and ⏏. The sound stays on the PC. Best lying down.

### Changed
- **The tuner shows STEREO on FM and MONO on AM, always.** MODE no longer switches them on the display (it did nothing to the sound): it now picks what the line under the dial says: the song and quality, the station (band, dial or INTERNET, quality) or the quality alone. A MONO left on from before goes back to STEREO.
- The stereo's face and display styles moved to their own file (stereo-face.css), shared by the program and the phone.

## 7.9.3

### Added
- **The radio shows the song it's playing and its quality**, in the tuner and the car stereo. Stations send the artist and song inside the stream, and the format and bitrate in its headers, but a page can't read either: the radio now plays through a small local proxy in the program (on 127.0.0.1, one connection as before) that passes the audio on and keeps what the station says. The tuner's line reads "LOS PERICOS - PARA XIMENA · MP3 128"; the stereo's line under the frequency shows the song, and every few seconds the station with its quality. A station that doesn't say its bitrate gets it measured from the stream (after about 12 s); one that can't come through the proxy (an HLS playlist) plays directly with what Radio Browser says about it. Memories keep the quality.

### Changed
- **CD track jumps are quicker.** Every command to the drive asked Windows which drive it was (a WMI query, a few hundred milliseconds, sometimes more) before doing anything: a jump goes straight to the drive already open now. And quick presses of |◀◀ ▶▶| in a row show each track at once but send the drive only the last one, so it seeks once.

## 7.9.2

### Added
- **A CD player in the rack: the DC-90** (VER → CD, or `0`), under the tuner: a full-width drawer, a panoramic VFD (time, track of total, the line with the disc, PLAY/PAUSE/DISC, L/R levels) and its transport. It plays the PC's CD/DVD drive, a USB one too, with the same engine as the car stereo's CD mode: POWER reads the drive and starts the disc (and pauses what the PC was playing; off brings it back), ▶ ❚❚ ■, |◀◀ ▶▶| around the disc's ends, OPEN / CLOSE opens the real tray and, again, closes it and reads the new disc. An audio CD plays from the drive (track, time and the disc's length on the display); a disc of MP3s plays its files by name. It says when there's no drive or no disc. The CD and the radio take turns: playing one turns the other off. Like the tuner, its plate follows the rack's frame and the looks never hide it. The CD-90 drawn in the big tape panel stays as it was (what plays on the PC).
- The bridge closes the drive's tray (`cd-close`).
- **FM4, a band of hi-fi stations** (internet only): FIP and FIP Jazz (Radio France, Paris, AAC 192), KEXP (Seattle), and Linn's three, Linn Jazz, Linn Classical and Linn Radio (Glasgow, 320 kbps). In the tuner (its own key, FM4, beside FM1–FM3 and AM) and in the car stereo (BAND). An existing setup gets it as it is; its memories can be changed like any other.

## 7.9.1

### Fixed
- **The dial always reads right:** checked station by station, the needle stops on each one's frequency on the printed FM or AM scale; a station with no place on the dial (internet only) shows no needle instead of leaving it on the last one.
- A band key or a memory touched with the tuner off turned on the last station first and only then went to the one asked for (and a band key could stay on the old station): it goes straight to the one asked for now.
- "EN VIVO POR INTERNET" only for a station with no frequency; one tuned with the knob whose frequency is in its name says "EN VIVO".

## 7.9.0

### Added
- **The tuner has a key for each band:** FM1, FM2, FM3 and AM under BAND (where STANDBY was printed), the one in use lit. A touch goes to that band's memory, and turns the tuner on if it was off. BAND still steps through them.
- **The knob shows a frequency.** The country's most heard stations come from Radio Browser without a dial position: the tuner takes it from the station's name when it's there ("La 100 - 99.9 FM", "Radio 10 AM 710"), on the FM or AM scale with the needle.
- **An internet-only station writes its name big** where the digits go (80s80s, the FM3 stations, a tuned station with no frequency in its name) instead of dashes.

### Fixed
- The tuning knob showed a square focus ring when clicked.

## 7.8.9

### Fixed
- **The tuner's keys did nothing on Windows.** The rack's metal frame moves the window (a drag region), and only the modules are left out of it: the tuner, a unit of its own, wasn't, so Windows took its clicks as a window drag. It is clickable now.
- A station whose stream never answers gives up after 12 s instead of waiting forever, and a saved address that fails is looked up again once on Radio Browser before saying the station doesn't respond.

## 7.8.8

### Fixed
- **The tuner's layout was lost in 7.8.7** (a later edit of the stylesheet cut it): the DT-90 kept its full height and pushed the rack past the window's bottom (its memory keys 1–6 out of reach), and `9` / VER → RADIO couldn't hide it. It shrinks with the window again and hides.
- **Deck 90 followed itself as "the PC's player":** while the radio played, Windows listed Deck 90 as a media player, the bridge took it as what plays on the PC, and the window's title (the song plus " · Deck 90") came back as the song, longer each time. Deck 90's own session is left out now, and Windows shows the station's name for it.
- What the radio does (the station playing, or why one didn't start) is written to media.log.

## 7.8.7

### Added
- **A radio tuner in the rack: the DT-90** (VER → RADIO, or `9`). A hi-fi tuner unit under the meters, with a VFD display (band, memory, the frequency in 7 segments, STEREO/MONO/TUNED, signal, L/R levels, a dot-matrix line with the station) and an analog dial with a needle that glides to the station. It is the same radio as the car stereo: the same stations, bands (FM1–FM3, AM) and memories. POWER turns it on (and pauses what the PC was playing; off brings it back), BAND changes band, ◀ ▶ and the knob step through the country's most heard stations, 1–6 are the memories (hold 1 s, or MEMO and the number, to keep what plays there), SCAN tries each for 8 s, MODE shows AUTO/MONO, DISP shows the station, the time or the temperature. An internet-only station shows dashes on the dial. The plate follows the rack's frame (silver, black, champagne). Looks and their rotation leave it as it is. Opening the stereo with the radio on carries it there, and closing the stereo with the radio on leaves it playing in the tuner.
- **SDM has 28 looks:** twelve more after AQUA: COBALTO (deep blue, blue-white letters), LIMA, ROSA, VIOLETA, FUEGO (orange letters, red meters), MATRIX (terminal green phosphor), ATARDECER (dark violet, orange letters, pink meters), NIXIE (the orange of nixie tubes), OLED (pure black, cold white, blue meters), LCD AZUL (blue-backlit LCD, white letters), LCD ÁMBAR (amber-backlit LCD, dark letters) and BICOLOR (yellow letters, cyan labels, green meters).

## 7.8.6

### Changed
- **The stereo turns the volume down quickly.** VOL ▼ (and the wheel down) is three steps of Windows' volume at once (6 %); VOL ▲ stays one step (2 %), as in a car. Holding VOL ▲ or ▼ repeats it every 0.1 s.

### Fixed
- The volume keys were slow to act: the Windows bridge took one command each 0.4 s, after reading the player. It presses them the moment they arrive now (a burst at once), and it answers any command without waiting out the 0.4 s.

## 7.8.5

### Added
- **SDM has 16 looks:** the six colours and HD as they were, then nine more whole looks, each with its own glass, letters, labels and meters: ÁMBAR (black, 80s amber), HIELO (night blue, VFD cyan), VERDE NOCHE, ROJO SPORT, BLANCO, LCD CLARO (light glass, dark letters, like a positive LCD), MIAMI (violet, pink letters, cyan meters), ORO and AQUA. Each press says which one and what it is; holding SDM a second goes back one.

## 7.8.4

### Added
- **FM2 and FM3 come full, by genre.** FM2 is Buenos Aires: Con Vos 89.9, Nacional Clásica 96.7 (classical), Blackie 89.1 (jazz), Delta 90.3 (electronic), Blue 100.7 (the 80s and 90s) and Nacional Rock 93.7. FM3 is the same genres from the world, internet only: Radio Swiss Classic, Radio Swiss Jazz, Ibiza Global Radio, Heart 80s (London), SomaFM Groove Salad (chill) and Radio Paradise. An existing setup gets them in its empty memories; a station stored there by hand stays.

## 7.8.3

### Changed
- **On a CD, the numbers are its tracks:** 1–6 play tracks 1–6, and held for a second, 7–12 (the numbers printed above the keys). On a disc of MP3s, its files. In RADIO they're still the memories.
- **AM lights MONO** on the display (STEREO goes dark), as an AM station sounds; FM, the CD and the PC keep STEREO.
- **HDB has a brighter level:** NORMAL → HIGH → MEDIUM → LOW, with the level named on the screen.
- **SDM has a seventh look, HD:** the glass goes black and the letters yellow, like a high-end display. The other six colours stay.
- **The stereo's meters are shaped like the real DP940's:** curved columns that step up from the inside out (the bottom rows long, reaching in under TRACK, the top ones short), instead of three even columns. Their last five steps go yellow, amber and red, in every colour (true in colour 1 and HD).
- **A stronger yellow on the stereo's display:** the 16-segment letters and the lit labels are a saturated yellow, a touch thicker, as on the real glass.

### Fixed
- **CD track skipping:** TRACK ▶ ▶ ▶ pressed quickly went one track only (each press counted from the track the drive still reported), and the drive was followed only while 'playing', so a jump that sat in 'seeking' left the display stuck. Now each press counts from the one asked for and shows it at once, the bridge keeps following the drive while it seeks, the ends of the disc wrap (▶ on the last track goes to the first, ◀ on the first to the last) and data tracks are skipped.
- The update test from 7.8.2 read the page before it had loaded ("ok" case on Windows).

## 7.8.2

### Changed
- **Changing the stereo's mode pauses what was playing.** Going from PC to RADIO or CD pauses the player's song (Spotless, or whatever plays); leaving RADIO turns the radio off; leaving CD pauses the disc. Coming back picks it up again: the song plays on, the CD goes on from where it was, the radio tunes the same station again (a live one). A memory (1–6) or SCAN from another mode does the same.

### Fixed
- The update check on GitHub's Windows machines sometimes failed by itself: it prepared the test version after the program had already asked the real GitHub (8 s after starting). It's ready before the program starts now.

## 7.8.1

### Changed
- **The stereo's meters move much more.** They followed the VU needles (slow, about 300 ms, and calibrated so a loud master sat near the top): now they read each ~40 ms of sound and show it around the music's own loudness of the last few seconds, with a quick rise and a short fall, so they jump with the beats and drop in the quiet moments, whatever the song's level. Only on the stereo: the rack's meters stay as they are.

## 7.8.0

### Added
- **The stereo plays CDs: CD mode** (MODE now goes PC → RADIO → CD, or touch the CD slot). On Windows, Deck 90 finds the PC's CD/DVD drive (a USB one too):
  - **An audio CD** plays from the drive itself (Windows' own CD audio), as a car stereo starts when a disc goes in. TRACK ◀ ▶ changes track (◀ in a track's first seconds goes to the one before), SEL pauses and plays, and the display shows TRACK 03, the disc's tracks and length, and the time; the meters follow its sound.
  - **A CD or DVD of MP3s** (or M4A, OGG, FLAC, WAV) plays its files here, one after the other, with each file's name on the display.
  - **⏏ opens the tray.** PWR is now the one that goes back to the rack.
  - Without a drive, without a disc or with a disc without music, the display says so (SIN LECTORA, NO DISC, SIN AUDIO).

- **DISP shows the time and the temperature**, in every mode (PC, RADIO and CD): it goes normal → time → temperature (the header's weather, with the city and today's high and low underneath) → BPM → loudness. The line under the big letters keeps saying what's playing.
- **AM on the radio:** BAND now goes FM1 → FM2 → FM3 → AM, with six Buenos Aires AM stations over the internet: Mitre 790, Radio 10 710, Continental 590, Rivadavia 630, Radio Nacional 870 and La Red 910 (24 memories in all).

### Changed
- FM1-6 is now Vorterix 92.1 (it was Los 40).

## 7.7.0

### Added
- **ESTÉREO: Deck 90 as a car stereo, with internet radio.** `E` (or the new radio button in the tools, or the tray) closes the rack and the window becomes the front of a DP940 car stereo: a photo of the whole front with the live 16-segment display over its LCD and a key over each button. It's a strip window of its own (its own size and place, always on top, like the mini strip).
  - **PC mode:** the song in 16-segment letters (scrolling when long), its artist and time, and the L/R meters on the real sound; paused or stopped, the radio screen. DISP: song, BPM, loudness or time.
  - **RADIO mode** (MODE): stations over the internet, looked up by name in Radio Browser (radio-browser.info, free; only the name looked for is sent) and played by the program, so the meters follow them. FM1 comes with Aspen 102.3, 80s80s (Hamburg, internet only: no dial, the display shows its name), Metro 95.1, Rock & Pop 95.9, La 100 99.9 and Los 40 105.5 on 1–6, and Con Vos 89.9 on FM2-1; TUNE ◀ ▶ steps through Argentina's most heard stations, SCAN plays 8 s of each, holding 1–6 for a second keeps the station playing there, BAND gives FM1, FM2 and FM3 (18 memories). The radio screen shows the frequency (or the name), the memory and the station.
  - **The other keys:** VOL ▲ ▼ (or the mouse wheel anywhere on the front) is Windows' volume, ATT mutes, SEL plays or pauses (the radio, or the player's song), TRACK ◀ ▶ skips songs in PC mode, SDM changes the display's colour (six) and HDB its brightness, PWR or ⏏ go back to the rack (and turn the radio off). The AUX lamp lights while something is heard.
  - The display is the DP940 module made for Deck 90 (`src/vendor/dp940-display.js`), with two small additions so its meters and the station's name also work on the radio screen.
- The radio memories travel in the copy of the settings.

## 7.6.1

### Fixed
- Sometimes, at start, the player's first message reached the page before it had finished loading and caused an error (the song showed up a moment later). Now it waits for the page and is shown right away.

## 7.6.0

### Added
- **Showroom mode: the looks turn by themselves.** ↻ ROTAR, beside GUARDAR in LOOKS (or the `R` key), opens a small menu: on or off, every 1, 3, 5 or 10 minutes, and which looks: the ten favourites (each slot's two), your C1–C3, or all of them. The rack goes to the next one with a short fade and says its name. Only music time counts: with the song paused, in the mini strip, with the big tape alone, the window hidden or a menu open, it holds still. A look chosen by hand gets its full turn; it's remembered with your settings (and in their copy).
- Spanish forms on GitHub for a problem or an idea.

### Changed
- A new GIF at the top of the README: the console, a VU face picked by its picture and a look changing with the fade.

## 7.5.2

### Changed
- **The ⚙ settings come out even.** The clock and its city share one row in PANTALLA (OFF · HORA · + CLIMA and the city beside them), and EXTRAS keeps the phone and the copy of the settings: the four blocks pair up three and three, two and two. Two by two up to 1650 px wide (they were four across from 1300, and the source and clock rows got cramped), four across above that, each pair the same height. The weather's hints point to ⚙ → PANTALLA → RELOJ.

## 7.5.1

### Added
- **A Windows installer** beside the zip: `Deck-90-…-setup.exe` installs Deck 90 for your user, without administrator rights, in `%LOCALAPPDATA%\Programs\Deck 90` (a folder it can update itself in, as INSTALAR does), with a Start menu entry, an optional desktop icon and an uninstaller in Settings → Apps that also takes away its "Arrancar con Windows" entry (your settings stay). Each release's installer is built and tested on Windows: installed, started and uninstalled.

## 7.5.0

### Added
- **A welcome on the first start** (three steps): where Deck 90 listens (the PC, the microphone or the DEMO), the five looks with their pictures to try on the rack behind, and two extras: the city for the weather and the phone display's QR. It shows once; ⓘ → VER LA BIENVENIDA shows it again.
- **A copy of your settings in a file**: ⚙ → EXTRAS → AJUSTES → GUARDAR COPIA writes the look on screen, your C1–C3 and the clock and city to a file; CARGAR (tap twice: it replaces what you have) reads one back, for another PC or after reinstalling. The track history exports on its own, to Excel.

### Changed
- **A tidier console.** The VU face and the spectrum style are now one button each, showing a picture of the one in use and its name; it opens every style with its picture (taken from the displays themselves) and a line about it. `V` and `T` still step through them. The top row is VU, ESPECTRO and VER; the second, LOOKS (the presets) and the tools.
- **The ⚙ settings in four blocks**: SONIDO (source, 0 VU calibration, SENS), PANTALLA (frame and screen tone), CASETERA Y CINTA, and EXTRAS (phone, clock and the city, now a field of its own). Labels in one column, the buttons of a row the same width; two blocks a row in windows under 1300 px.
- Drawn icons for the tools (settings, history, big tape only, mini mode, hide, full screen, about) instead of text symbols that looked different on each PC.
- The console's lettering is the decks' condensed type instead of Courier, larger and easier to read, and one colour code throughout: gold for what's chosen, blue for the modules shown, green for the source that's listening.
- What you touch is in Spanish: ESPECTRO and CASETERA in VER, LOOKS for the presets; each module button says its key. The weather's hints point to ⚙ → EXTRAS → CIUDAD.

## 7.4.1

### Added
- **ⓘ ACERCA DE / NOVEDADES** (the ⓘ button beside ⛶, the `I` key, or the tray's "Acerca de Deck 90 y novedades"): the version, what Deck 90 is, links to GitHub, a BUSCAR ACTUALIZACIONES button, every key, and what changed in each of the 43 versions, in Spanish, newest first (yours marked LA TUYA). It opens by itself once after an update. The notes live in `src/novedades.md`.

### Fixed
- **DÚO, LED CIAN and LED VERDE could show only the left channel** when the VU panel wasn't wide (spectrum and OSC hidden, a narrow window): the R panel is put away for them, but they drew both only on a wide panel. Now the L panel always shows both: DÚO puts one face over the other, the LEDs stand up in two columns.
- **After STOP those three faces stayed at the last level** (needles up, LEDs lit) instead of resting like the others.
- Moving the window to a screen with another scale (100 % → 150 %) without it changing size could leave the displays painted at the wrong size: everything is now sized again for the new screen.
- FL SPECTRUM and FL SPECTRUM CIAN redraw their name and PEAK HOLD lamp when the panel changes height.
- The MÁS ▾ tooltip lists FL SPECTRUM and FL SPECTRUM CIAN.

## 7.4.0

### Added
- **DÚO, a seventh VU face** (⚙ → VU → DÚO, or `V`): both meters side by side on one wide backlit cream face, like a cassette deck's level meter. A straight scale from −60 to +3 dB (0 and +3 in red) whose marks all lean toward the needles' pivot under the window, dB under each scale, LEVEL L and LEVEL R, DECK 90 in the middle, in a black brushed frame with a brass bevel. The L panel takes the whole width (the R panel is put away); on the phone each meter shows on its own.
- **LED CIAN and LED VERDE, VU faces eight and nine**: both channels as two rows of glowing square LEDs on black glass, −40 to +3 dB, turning amber from −5 and red above 0, the scale in the meter's colour underneath. Like DÚO they take the whole width (and show one meter each on the phone).
- **Each favourite preset has a second look.** Pressing 1–5 (F1–F5) while its look is on screen turns to the other one, and back: 1 Estudio / Estudio LED, 2 Hi-Fi 90s / Hi-Fi Spectrum (DÚO with FL SPECTRUM), 3 Cinta 70s / Casetera (DÚO, FL 90s and the SO-90 REEL), 4 Vidriera / Vidriera cian (LED CIAN, FL SPECTRUM CIAN and the CD-90), 5 Mastering / Mastering LED (LED VERDE and the spectrogram). The button lights with either; its tooltip names both and the message says which one it is (1/2, 2/2). Your C1–C3 stay exactly as you saved them.

### Changed
- **The DECK 90 cassette's hubs are smaller and centred in the window**, with a margin to the label above and to the window's edge below (the photo's own hubs were taken out, so only the turning ones show).

## 7.3.0

### Added
- **Two new spectrum styles, FL SPECTRUM and FL SPECTRUM CIAN** (MÁS ▾): a clean black window in a thin gold line, nineteen bars, orange peak caps, the bands named underneath (32 … 16k) and one PEAK HOLD lamp. FL SPECTRUM is green turning yellow and orange near the top; CIAN is turquoise, each bar's top segments paler whatever its height. Both follow SENS, and the phone can show them too (⚙ → COLOR FL → SPECTRUM or CIAN).

### Changed
- **With the song paused, the rack stops drawing.** Once nothing comes in and every display has settled (the needles on their stop, the bars and their peaks on the floor, the tape still), the displays are left as they are, so drawing costs nothing, until a sound comes back, something on them changes (a new song, the time on the CD-90), the window changes or you touch anything. What moves by itself keeps moving: a song title too long for its display scrolls, the spectrogram runs, FL SHOWROOM plays its shop-window demo. Each display at rest was checked against a fresh drawing of the same moment: identical.
- **True peak takes less than half the work** on the audio thread, and none at all in silence. The readings are bit for bit the same (checked sample by sample against the previous version on half a million samples, and with test tones).

### Fixed
- On phones with a very dense screen, the meters, the FL and the cassette on the phone display came out slightly larger than their frame (7.2.0) and lost their right edge.

## 7.2.0

### Changed
- **The same picture for about half the work.** What doesn't move in a display is now painted once and copied in every frame instead of being drawn again sixty times a second: the VU faces with their scales and figures, the FL glass with every unlit segment, the photos of the SO-90 and the CD-90, the deck's steel and the cassette shells, the frames, labels and captions. The glow of a lit segment is painted once per colour and size and then stamped, and the FL displays blur their glow on a quarter-size copy, only over the bars that are lit. Every display keeps its look (each one was compared with 7.1.3 pixel by pixel).
- Measured on a slow test machine without a graphics card, the work per frame of a window with the VU meters, FL SHOWROOM and the SO-90 REEL went from about 31 ms to 16 ms, and the page needs about 85 MB less memory. Alone, each display: VU meters 31–50 → 17–18 ms, SO-90 REEL 65 → 24, CD-90 48 → 16, CLEAR cassette 35 → 19, deck 31 → 16, FL SHOWROOM 44 → 34, FL AMBER 49 → 25, LED 80s 36 → 22, LCD 33 → 19.
- **In the tray or minimized nothing is drawn.** The rack keeps measuring (LUFS, LRA, BPM, the history, the phone) but doesn't paint what no one sees: in the test, the main thread went from 86 % busy to 4 %, the graphics process from 25 % to 1 %.
- At most 60 drawn frames a second, also on 120 and 144 Hz screens, and 30 after a few seconds of silence (a paused song: the needles are at rest, the tape stands still). The measurements are the same: test tones from 0 to −55 dBFS read exactly as before, EBU 3342 included.
- The readouts and the LEDs touch the page only when what they show changes, and still pictures no display has used for a while give their memory back.

## 7.1.3

### Fixed
- **The mini strip could end up as big as the normal window**, with giant LUFS and TP figures (for example when Windows moves windows between screens, or an edge was dragged far down). The strip now never grows taller than 300 px, whatever resizes it, and its small figures keep their size at any height.
- If the page loads again while the strip is on (after a graphics driver hiccup), it comes back as the strip.

## 7.1.2

### Changed
- **The temperature stays in narrower windows.** When the header display is short of room, the weather's words go first, then the date, then the weather's icon, and only then the temperature; the song gives up a little more room and the dividers come closer. In a window about 1080 px wide the clock, the song, the icon and the temperature now all fit (before, the weather went away there); down to about 950 px the temperature stays without its icon.

## 7.1.1

### Changed
- The weather shows its city beside today's high and low (QUILMES · ↑18° ↓12°), so you can see which place it is.
- The mini strip keeps the clock and the weather as far as its width allows; a narrow strip gives the engraved name's room to the display (the LED stays).

### Fixed
- The mini strip could end up cut off at the bottom: when the header changes height (the clock turning on, going into or out of mini mode), the modules under it are now sized again.
- In a very low mini strip the meters stay inside their window.
- New screenshots in the README: the header with five kinds of weather, a wide window with the CD-90, and the mini strip.

## 7.1.0

### Added
- **Clock, date and weather in the header display** (with the metal frames). The display now spans the header between the brand and the status. On its left, the time in the same 7-segment digits as the decks, the colon blinking, with the day and date beside it (MARTES / 27 OCT). The song stays centred in the middle. On its right, the weather: an FL icon (sun or moon, clouds, rain, drizzle, storm, snow, fog), the temperature in 7-segment digits, the sky in words and today's high and low. The display is taller when the window is.
- **⚙ → RELOJ**: OFF, HORA (just the clock) or + CLIMA, and a field for your city: type it and press Enter (it's looked up by name and the first match is kept; the full name shows when you rest the mouse on the weather). Clicking the weather opens that field. Until there's a city the weather's side says how to set one.
- The weather comes from Open-Meteo (free, no account) every 15 minutes, through the main process; only the city's name, once, and its coordinates are sent. Offline, it tries again every few minutes and hides numbers older than three hours.
- A narrow window keeps room for the song: the weather's words go first, then the date, then the weather. In mini mode and with the CLÁSICO frame the header stays as before.

### Fixed
- Typing in a field of the drawer no longer works the rack's keyboard shortcuts.

## 7.0.1

### Changed
- **A wider CD-90 panel when the module is wide.** With the CD-90 under the VU meters and the spectrum (a module much wider than tall), the steel panel now grows sideways too, up to 75 % wider: a longer tray, keys 1–8 wider and further apart, more steel between the LED and TIME. The lettering, the keys' numbers, eject and the rounded corners keep their shape, because the photo only stretches in plain strips. The display takes the rest of the width, as before.

## 7.0.0

### Changed
- **New engine: Electron 45** (with its Chromium and Node.js), in place of Electron 33, which stopped getting security fixes in April 2025. This version can't come in through INSTALAR: Deck 90 says it *cambia el motor del programa*, and the full Windows zip has to be downloaded once and put in place of the program's folder. Settings, presets and the track history live in `%APPDATA%\Deck 90` and stay as they are. Later versions on this engine install themselves again. The meters read the same on the new engine (tones, one channel, inverted phase, EBU Tech 3342).
- **Checked on Windows before every release.** Each push now also runs on one of GitHub's Windows machines: the now-playing bridge (it parses; it follows the right player among made-up sessions, Spotless first when it plays, then the one already followed, then Windows' current one; and it starts for real, reports, beats and quits when Deck 90 closes it), the built program starting once, and the updater through a normal install, a new version that doesn't start (the old one comes back), a damaged package (refused before anything is written) and a package that needs a new engine (offered as a full download). A release is only published when all of this passes.
- When system-audio capture can't start, `media.log` now says why (for example *NotReadableError: Could not start audio source*).

## 6.16.1

### Changed
- **Sharper lettering in the header and on the displays.** The song and artist at the top were drawn in whatever condensed font the PC had (or a plain fallback), with a wide, soft glow that blurred them. Deck 90 now brings its own: Barlow Condensed, a clean condensed face in the spirit of a '90s FL display, drawn with kerning and a tight glow so the letters stay crisp; the title is a little larger and the artist line more spaced. The same lettering is used for PLAY, TRACK, METAL, REEL and the other words on the DECK 90, SO-90 REEL and CD-90 displays, on the drawn cassette's display and on the phone.
- **Real dot-matrix song names** on the CD-90 and SO-90 REEL displays (Doto), as on the mock-ups, instead of a typewriter font.
- New screenshots in the README with the new lettering, and one of the CD-90.

## 6.16.0

### Added
- **The CD-90**, a third style for the big CINTA module (⚙ → CINTA → CD), with the metal frames. A brushed-steel CD panel from the mock-up — tray, eject, the eight track keys (the current one lit), power with its LED (green while it plays), TIME and REPEAT — beside an FL display: the song's time, the track number (it counts the songs played since Deck 90 started), PLAY / PAUSE / STOP, CD, the track calendar, the song in dot-matrix letters (scrolling when long), the song's progress and a live spectrum with falling peaks; under it the five transport keys, which drive the player. TIME switches between elapsed and remaining time; REPEAT lights its indicator; eject only says the CD-90 just plays. The panel follows the height and the display and keys take the rest of the width; a narrow display leaves out the calendar first. With CLÁSICO, or on the phone, the REEL cassette stands in.

## 6.15.0

### Added
- **AZUL INTENSO**, a sixth VU face: a deep, saturated blue lit bright from below and darker towards the corners, a thick white scale, a coral band, an amber needle that glows — and no readout under it: the meter fills its frame. In the ⚙ drawer (AZUL INT.), on V, in presets and on the phone. AZUL stays as it was.

## 6.14.0

### Changed
- **The player that's playing wins.** With Spotless open but paused, Deck 90 kept showing its song even while another player played (a YouTube video in Chrome, Spotify, Apple Music…). Now it follows whichever is playing: Spotless first if it plays, otherwise the one it was already following, otherwise Windows' current one; with nothing playing, Spotless if it's open. The deck keys control the player shown.
- **Clean song names from browsers.** A browser tab's title becomes the song: no unread count ("(5)"), no "- YouTube", no "(Official Video)", "[Official Audio]", "(Video Oficial)" and the like, and "Artist - Song" is split so the artist isn't repeated (channels named "… - Topic" or "…VEVO" give the artist's name). In the header, the decks, the phone and the history.

## 6.13.4

### Changed
- **The song in the header reads like the decks' display**: with the metal frames, the title is in glowing turquoise, condensed bold capitals and larger, with the artist and album under it in a dimmer turquoise; a long title is cut with … inside its slot; a paused song dims. The source (SISTEMA, DEMO…) is a clear green and SIG / CLIP take the engraved labels' colour, so the whole header is readable on every finish. In the CLÁSICO rack the song is larger and brighter in its gold.

## 6.13.3

### Fixed
- Low, wide needle meters (CREMA, AZUL, CINTA 70s): "VU" and the − / + signs ran into the arc and the needle. They now sit in the room left under the arc, sized to it; a tiny meter leaves "VU" out.

### Changed
- New screenshots in the README: the metal frames, the DECK 90 cassette deck, the SO-90 REEL, the VU faces with CREMA, and the spectrum styles in the new frame.

## 6.13.2

### Changed
- The SO-90 REEL's reels are a richer, brighter gold, with more contrast in the brushed metal.

## 6.13.1

### Changed
- **The SO-90 REEL is the new cassette design**: the aluminium cassette with clear windows that show the case's inside (guides, rollers, the tape's path), natural brushed-gold reels with white hubs — rebuilt about their true centres, so they turn without wobbling — over the brown tape packs that change size as the side plays, and DECK 90 in serif along the right reel's rim. The cassette keeps its own outline (rounded corners, side steps). The label: side, the song, SO-90 REEL.

## 6.13.0

### Added
- **The meters' frame.** With the metal frames every VU face sits in a meter's black frame, its edge catching the light, the face behind a polished ring with rounded corners. The needle faces (AZUL, CINTA 70s, CREMA) have the level in a black readout window of its own under the face, in mono figures; their figures, marks and red band grow with the meter, and a wide meter gets a larger, flatter arc. STUDIO and HI-FI 90s sit inside the same frame with their own read-outs. CLÁSICO keeps the old look.
- **CREMA**, a fifth VU face: the classic backlit cream meter, bright and even, black ink and needle, a bold red band, the level in amber. In the ⚙ drawer, on V and on the phone.

### Changed
- The SO-90's reels are a brighter, yellower gold, and the shade over them is lighter.

### Fixed
- The backlit VU faces (CINTA 70s, AZUL) had a grey haze in the middle: the lamp's glow faded to transparent black. It fades to its own colour now.
- Very small needle meters show only the main figures and no PEAK word, so nothing overlaps.

## 6.12.0

### Added
- **The big tape as an SO-90 REEL**, with the metal frames and the REEL cassette: built from the panel's mock-up — the brushed-aluminium cassette with the song on its label, two windows with **gold open reels** that turn about their true centres (as a real C90: see 6.11.0) with the brown tape packs changing behind their cut-outs and the strands to the guides, "DECK 90" along the right reel's rim; the FL display behind a chrome bezel with the song's time, PLAY, the song in dot-matrix letters (scrolling when long) and L/R meters with **yellow and red zones**; and five dark transport keys, PLAY lit green with its bar. It follows the panel: by its height, or by its width in a tall panel. CLEAR, CLÁSICO and a portrait panel keep the drawn tape.

## 6.11.2

### Added
- **The song on the deck's display.** In the free space right of PLAY and METAL, in the display's own lettering: the title bright, the artist under it (deck A: what's playing; deck B: the song before). Too long for the space, a line scrolls slowly with a pause at its start, fading in and out at the edges, as the displays of the time did. On a wide display it sits in the middle, before the remaining time, and the DOLBY / HX PRO / AUTO REV indicators move to the bottom row.

## 6.11.1

### Fixed
- **The DECK 90 tape's reels no longer wobble.** They turned about a point 6–7 px below their real centre, so they swung and the still hub of the picture showed around them. Each hub's centre is now found from its own six-fold shape (the point where it looks the same turned 60°), the hub picture is centred on it to a fraction of a pixel, and the light on it stays put while the hub turns, as on a real reel. Over a full turn the spindle stays within 0.06 px.

### Added
- **Yellow and red zones on the deck's level meters**, as on the decks of the time: turquoise up to −6 dB, yellow to 0 dB, red above. Unlit segments keep a hint of their zone's colour, and the scale's numbers take it too.

## 6.11.0

### Added
- **The DECK 90 cassette deck.** With the metal frames (TITANIO, NEGRO, CHAMPAGNE) the DECK module is a black brushed-aluminium deck built from the panel's mock-up: a bevelled cassette well with a DECK 90 TYPE IV tape, the FL display behind its bezel, six square transport keys under TRANSPORT, two knurled knobs (REC LEVEL follows the music), the power key with its LED and the phones jack, and four screws. It fills its panel like the old one: the well and knobs keep their size and the display and keys stretch. CLÁSICO keeps the drawn deck.
- **The song on the cassette's label**: deck A's tape has the playing song in big letters with the artist under it (long titles shrink, then are cut with …); deck B's has the song before.

### Changed
- **The cassettes turn like real ones.** Playing side A, the left reel pays the tape out and the right one winds it up, and both turn counterclockwise (they turned the other way). Each turns at the tape's speed over its own pack: 0.30 turns a second on a full pack, 0.67 on a bare hub, 0.39 each halfway — as a C90 at 4.76 cm/s. In the DECK 90 tape you see the brown packs change through the window as the side plays. Applies to every cassette (the decks, the big tape, REEL and CLEAR).
- **The FL display** of the decks: upright digits with bevelled segments and no ghost of the unlit ones, condensed bold lettering, thick meter segments with the unlit ones faintly there, the dB scale under them. A low display shows just the counter, PLAY/METAL and the meters, so nothing overlaps.

## 6.10.2

### Fixed
- **The window can be moved from the whole frame.** Only the header bar moved it: grabbing the metal edge, a screw, the gaps between modules or the engraved name above a module did nothing, which is easy to do with the window maximized (the top of the screen is the frame). Now all of these move the window (and a double-click on them maximizes or restores it, as on the header). The modules, the controls and the deck keys take clicks as before.

## 6.10.1

### Changed
- **The cassette decks fill their panel.** They kept a fixed shape (at most about 3 : 1) and stayed small in the middle of a wide panel. Now the cassette well and the knobs follow the deck's height and the display and transport keys stretch across: two decks fill the panel side by side, and one deck takes its panel's whole width.
- With one deck (SIMPLE), its panel takes more of the window's height, so that deck grows in both directions.
- A wide deck's display adds the **remaining time** (of the song on deck A, of the tape side on B) and the indicators of the decks of the time: DOLBY B, HX PRO, AUTO REV, NR, MPX FILTER.
- Small decks keep their knob labels apart.

## 6.10.0

### Added
- **MARCO: the frame of a premium '90s deck**, in three finishes, **TITANIO** (the default), **NEGRO** and **CHAMPAGNE**, or the old **CLÁSICO**. Chosen in the ⚙ drawer and remembered. Each module is a brushed-metal plate with its name engraved above it (LEVEL L, LEVEL R, BPM, GONIO…), and what it shows sits behind black glass in a polished, chamfered bevel; the spectrum's window has a thin amber bezel, the song is in a black display slot in the header, the window keys are square metal keys, and four screws hold the plate at its corners. Only the frame changes: VU meters, spectrum and decks draw as before. The metal and the screws come from mock-ups of the panel; the bevels are drawn, so the frame fits any window size and follows the modules you switch on or off.

### Fixed
- In a very short window, displays now stay inside their frames instead of running over the bottom edge.

## 6.9.2

### Changed
- The glare that drifted across the rack from the left, back and forth every 9 seconds, is gone.
- The program's edge is a faceplate frame, with the four screws inside it: they no longer sit on the corners of the title bar, and the window's edge reads against whatever is behind it.

## 6.9.1

### Changed
- **Spotless 1.2's equaliser.** On and not flat, it changes the sound by frequency, so the master's loudness can't be worked out from what's heard: the Spotify badge shows **SPOTIFY ?** (and the history leaves MASTER and Spotify empty) until it's off or flat, as with Spotless's levelling. Its preamp and bands are read from Spotless's settings like its volume.

## 6.9.0

### Fixed
- **Loudness is now exact around 1–3 kHz.** The K-weighting used the browser's own high-shelf filter, whose curve isn't BS.1770's: it read up to 0.5 dB low between 1 and 3 kHz (music about 0.1–0.3 LU low, and the Spotify badge that much too generous). Both K-weighting filters are now designed from the recommendation for the sound card's own rate; at 48 kHz they are exactly its coefficients. A 2 kHz tone at −20 dBFS reads −17.6 LUFS, as it should.
- **True peak no longer jumps up to +1 dB when measuring starts.** The oversampling filter started from silence while the music was already playing; it now waits for 12 real samples.
- **Crest** is each channel's peak against its own RMS over 400 ms, as the label says: it no longer changes with the frame rate (it read higher in the tray) nor reads 3 dB high when only one channel has sound.
- **History: a short re-measure no longer replaces a long line.** Switching to MIC or DEMO and back during a track measured it again under the same line; now each measurement has its own.
- The track before, on deck B, is right when the player disappears and comes back with another track; a track played again ("repeat one") is a new line.
- Integrated loudness keeps 6 hours (was 1) for long DJ sets and podcasts.
- After a restart on the same track, LRA and integrated wait for the loudness windows to fill again.
- The window at its smallest sizes: nothing overlaps at 760 px wide, panels give up height before anything is cut, and if it still doesn't fit the rack scrolls.
- Keys: F1–F8 do nothing behind the phone window; Esc closes a window even with GUARDAR armed; GUARDAR then F6–F8 saves; holding S, M, D or Space no longer restarts the source over and over (two quick starts could leave the microphone in use).
- Tape-only mode (Z) is remembered with the rack it came from.
- The phone's progress bar and tape counter no longer depend on the phone's clock agreeing with the PC's.

### Added
- **Spotless's volume is taken into account.** Deck 90 reads Spotless's volume and levelling from its settings: at 71 % Spotless plays 7.9 dB under the master, which made the history read about 8 dB low and the Spotify badge wrong by that much. The badge now shows what Spotify would do to the master at any volume (its tooltip says how much was added back), and the history has a **MASTER** column (also in the CSV, with the player's volume). With Spotless's levelling on, the badge shows **SPOTIFY ?**: Spotless is already evening out the volume, so the master can't be known. Lines saved before 6.9 can't be corrected and show — there.
- Tray: **Nueva clave para el celular** (with the phone display on) cuts off everyone who ever scanned the QR.

### Changed — safety
- **An update that doesn't start puts the previous version back by itself**, even when its main process fails to load (the program now starts from a small fixed file, `electron/boot.js`) or its window hasn't loaded after 2 minutes. Before writing anything, every script in an update must compile.
- Checks give GitHub 20 s to answer and 2 minutes for the download: a dead connection no longer stops the checks for days or leaves BAJANDO… on screen. **Buscar actualizaciones** in the tray always reports. A version that failed once can be installed again from there.
- Started with Windows, Deck 90 stays in the tray even when it was last closed maximized (and comes back maximized).
- Leaving mini mode on Windows brings the window back maximized if it was.
- History: if a backup program or the antivirus is holding the file, nothing is written over it (it could lose the history); it's written at most every 30 s and when the program closes.
- "Now playing" recovers by itself when Windows restarts Explorer; the bridge is restarted when it goes silent, and keeps trying instead of giving up after five failed starts.
- If the page stops (graphics driver, memory) after days in the tray, it is loaded again. The log moves to `media.1.log` past 1 MB instead of going silent or being deleted. Settings are written so a power cut can't leave them half written.
- Phone display: a port Windows reserves (Hyper-V, WSL) is skipped like a busy one; virtual-machine adapters go last in the QR.
- "Arrancar con Windows" no longer turns itself back on when disabled in the Task Manager.
- Releases: every push compiles every script, and the Linux build is started once before it's published; the build actions are pinned.

## 6.8.2

### Changed
- In the program, FUENTE (SISTEMA · MIC · DEMO · ■) moved from the main row to the ⚙ drawer: the program listens to the PC by itself, so the main row no longer looks like the old pick-a-source screen. S, M, D and Space work as before. The browser version keeps it up front, where it's needed.

## 6.8.1

### Fixed
- **No more waiting rack at start.** For a moment the program showed the rack at rest — FUENTE with nothing chosen, STANDBY, the "waiting" panels — like the old pick-a-source screen, before the system audio started. The window now appears once it's listening, with one live frame already drawn (or after 2.5 s if that takes longer, 5 s at the latest).

## 6.8.0

### Changed
- **Updates show up sooner.** Deck 90 often lives in the tray for days, where ✕ leaves it, so it only saw a new release when restarted or every 6 hours. Now it asks GitHub every hour and whenever the window comes back from the tray (if the last look is over 30 minutes old).
- The tray menu has **Buscar actualizaciones**, which says "al día" or what went wrong, and turns into **Instalar Deck 90 x.y** when there's one to install.

## 6.7.0

### Changed
- **Presets: five favourites and three of your own.** 1–5 (F1–F5) are now fixed looks — Estudio, Hi-Fi 90s, Cinta 70s, Vidriera, Mastering — and C1, C2, C3 (F6–F8) are yours: GUARDAR then C1–C3, Shift+click on one, or Shift+F6–F8 stores what's on screen there. An empty C says so when clicked. Looks saved over 1–5 with 6.6.0 move into C1–C3 by themselves.

### Added
- The window's size and place, and whether it was maximized, are remembered between sessions (only restored if that place is still on a screen). The mini strip keeps its own.

## 6.6.0

### Added
- **Five presets**, in the console (★ 1 2 3 4 5 GUARDAR) and on F1–F5. A preset keeps the whole look: VU face, spectrum style and FL sensitivity, screen tone, VU calibration, which modules show, and the deck and cassette styles. Five come ready — Estudio, Hi-Fi 90s, Cinta 70s, Vidriera, Mastering — and any of them can be replaced: GUARDAR then a number, Shift+click on a number, or Shift+F1–F5. A replaced preset is named after its VU face and spectrum; the number whose look is on screen lights up. Kept with the program's settings.

## 6.5.1

### Fixed
- The program no longer flashes the browser version's start screen for a moment when it opens.

### Docs
- New screenshots: the main view with the CINTA 70s VU and FL ÁMBAR, six spectrum styles, both new VU faces, the phone display and the track history.

## 6.5.0

### Added
- **Six new spectrum styles**, in the console's new MÁS ▾ menu and on `T`:
  - **LED 80s:** columns of rectangular LEDs, green / yellow / red, a peak LED that holds and drops.
  - **FL SHOWROOM:** the FL display in turquoise with magenta tops; after 3 s of silence it runs shop-window demo patterns until the music is back.
  - **FL ÁMBAR:** stereo, left channel up from the middle, right channel down, amber segments and band names in between.
  - **RTA 1/3:** 31 ISO third-octave bands measured as power per band, each FFT bin weighted by how much of it falls in the band (pink noise reads flat within ±0.5 dB above 40 Hz, ±1.5 dB below), scale in dBFS on both sides; the bands under 40 Hz are dimmed because the FFT has too few bins there; SENS adds 0 / 6 / 12 dB and says so.
  - **LCD:** green dot-matrix panel with the pixels' shadow on the backplate.
  - **ESPECTROGRAMA:** waterfall, 30 Hz – 20 kHz on a log scale, 60 px a second whatever the frame rate.
- **Two new VU faces:** CINTA 70s (warm backlit cream face, thin black needle, red zone, glass) and AZUL (blue backlit face, amber needle). Both use the classic −20…+3 VU scale spaced by voltage, like the real instrument, and fit wide and tall panels. `V` steps through all four.
- **Tray icon.** On Windows ✕ leaves Deck 90 in the tray, still measuring (the phone display keeps working); the first time Windows says so. Shift+✕ always quits. Its menu: show/hide, mini mode, phone display, *Arrancar con Windows* (starts hidden, straight to the tray; the entry follows the program if its folder moves), *Al cerrar, quedar en la bandeja* (off by default on Linux, where many desktops show no tray icon), and Salir. If the window never finishes its first paint it's shown anyway after 4 s.
- After an update the program comes back visible, even when it had been started hidden with Windows.
- **Phone:** a spectrogram view (swipe: todo · VU · FL · espectrograma · cinta), and the FL's colour (green, turquoise, amber, or like the PC) in ⚙; the new VU faces are there too.

### Fixed
- Resizing the window while the program was still loading could throw an error.

## 6.4.0

### Added
- **Updates itself.** A few seconds after it starts (and every 6 hours) the program asks GitHub for the latest release. If it's newer, a bar offers it: INSTALAR downloads a small package with the program's own files (about 230 KB), checks it against the SHA-256 GitHub publishes for it, keeps the current files in `resources\app-anterior`, writes the new ones and restarts. If anything fails half-way the old files are put back. A release built on a different Electron sends you to GitHub for the full zip instead. Releases now carry `Deck-90-<version>-app.bundle` for this.
  - Safety nets: each file write is retried while Windows (antivirus, indexer) holds it; if a write fails, exactly the files already written are put back. `resources\deck90-update.json` marks an install in progress: if the program starts and finds an install that was cut off, or a new version that died before its window loaded, it restores `app-anterior`, restarts into it, says so, and doesn't offer that version again.
- **Spotify badge.** Next to *Loudness*: how much Spotify's normalisation would change the track's volume (target −14 LUFS integrated; a quieter track is raised only until its peak reaches −1 dB). Also on the phone, under the integrated value.
- **Track history (`L` or ☰).** Each track heard for 30 s or more is kept with its integrated LUFS, LRA, true peak (or sample peak), BPM and the Spotify change, up to 5000 tracks, in `history.json` in the program's data folder. The window shows the track playing now as it's measured. EXPORTAR A EXCEL saves a CSV that Excel opens directly (`;`, decimal commas, UTF-8); titles can't turn into Excel formulas.
- `Esc` closes the history and phone windows instead of stopping the analysis.
- The history is saved every 45 s while a track plays, so a crash or a Windows shutdown loses little. A player that disappears for a moment (Windows drops its session now and then) doesn't split a track in two, and stopping and restarting the analysis mid-track carries on measuring the same track.
- Peaks count from 1 s into a track, and the history leaves out the last second before the next track is announced, so the next track's first hit doesn't become the previous track's peak.

### Hardened
- Every message from the page to the program is accepted only from Deck 90's own window.

### Fixed
- A new track no longer starts with the previous track's details (length, album) until its own arrive.
- Integrated loudness and LRA count one block per 100 ms of time instead of one per frame, so a slow or busy PC measures the same as a fast one.

## 6.3.1

- **Minimized window keeps measuring.** Windows stops animation frames for a minimized (or fully covered) window, and the whole analysis ran on them: the phone display fell to zero and integrated LUFS, LRA and BPM froze until the window came back. A timer now takes over at ~30 per second while no frames arrive — it measures and feeds the phone, and skips the drawing nobody can see.

## 6.3.0 — 2026-10-22

### Added (phone display)
- **FL 90s spectrum on the phone.** It has its own view and also sits in the "everything" view. The PC sends the 19 bands as measured; the phone does the fall and the peak caps.
- **The phone's own settings (⚙).** VU face, cassette style and FL sensitivity can each follow the PC or be chosen on the phone. Also: whether the FL shows in "everything", a dim night mode, and a short vibration on the cassette keys.
- **Track progress bar.** Shows the time played and the time left.
- **Swipe sideways** to change views.

### Changed
- The FL 90s display is drawn by one function, `drawFLDisplay`, shared by the rack and the phone. Its lamps and captions step aside in narrow panels.
- The HI-FI 90s VU drops its captions in panels too narrow for them.

## 6.2.0 — 2026-10-22

### Added
- **Phone display.** In the settings drawer, *CELULAR → ON* starts a small server on the home network (port 9090) and shows a QR code. A phone or tablet that opens it gets:
  - the VU meters and the big cassette, live, drawn with the rack's own code;
  - the track and its cover;
  - momentary and integrated LUFS, LRA, true peak, BPM and phase.
  - The cassette's keys control the player on the PC.
  - Three views (all, VU only, cassette only), portrait and landscape, and full screen.
  - Off by default. Every request needs the key in the address. Only the page's own files are served.
  - If port 9090 is taken it uses 9091–9095, and the QR shows the port it got.
  - A phone that stops reading never piles frames up on the PC. At most 8 screens at once.
  - The phone page tries to keep the screen on: Wake Lock where the browser allows it, otherwise a tiny muted video. Some phones still sleep; the screen timeout setting covers those.

### Fixed
- The STUDIO VU's "VU" label no longer lands on the dB readout in tall, narrow panels.

## 6.1.0 — 2026-10-21

### Added
- **Mini mode** (`P`, or the ◫ button). A small strip that stays on top of other windows: two reels that turn while music plays, L/R LED bars on the VU scale with peak hold, momentary and integrated loudness, and true peak. The track stays in the title bar. The strip remembers its size and place; double-click it or press `P` to go back.
- **Goniometer** (module 8). The stereo image as a dot cloud (mid up, side across), with auto-gain, phosphor persistence and a correlation bar.
- **True peak.** The peak card now shows dBTP: BS.1770-4 4x oversampling on the audio thread, with a 1.5 s hold and the track's maximum. Without AudioWorklet it falls back to sample peak (dBFS).
- **Loudness range (LRA).** EBU Tech 3342, per track, next to the integrated loudness.

### Changed
- The main row lays out any mix of VU, BPM and goniometer. With the VUs off, the BPM display and the goniometer share the width.

### Fixed
- The first "now playing" could arrive before the window was listening and only show up a few seconds later. The latest track is now handed over as soon as the page loads.

## 6.0.1 — 2026-10-20

### Fixed
- **Loudness read high on bass.** Web Audio takes a high-pass filter's Q in dB, so the K-weighting high-pass was resonant instead of rolling off. Bass-heavy music read up to 6 dB too loud at 30–50 Hz. LUFS now stays within ±0.3 dB of BS.1770 from 30 Hz to 5 kHz.
- **Phase meter read below +1.00 on mono.** The L/R correlation is now computed sample-aligned on the audio thread.
- **Switching to DEMO while audio was running left the meters dead** (status stuck on STANDBY). Fast repeated source changes could also leave two sources running at once.
- **Linux: SISTEMA could open the microphone instead of the monitor source.** It now uses the monitor, and says so clearly when there isn't one.
- **Esc to leave full screen also stopped the analysis.**
- The spectrum's "20k" label was cut off at the right edge.
- The big reel cassette still printed the old name.
- A drawing error could, in rare cases, hang the window while it recovered.

### Improved
- Content-Security-Policy. The window can no longer be navigated away (for example by dropping a file on it). Capture permissions are limited to the app's own page.
- Windows "now playing" bridge: survives a missing or blocked PowerShell, recovers after sleep/resume, and logs repeated errors only once.
- Linux "now playing": picks the player that is actually playing when Spotless isn't open, and shows cover art that arrives a moment after the title.
- Integrated loudness is cheaper to compute over long sessions.
- Packaging deletes a corrupted cached Electron download instead of failing every time.
- README: Linux sandbox note for Ubuntu 23.10+, and corrected measurement notes.

## 6.0.0 — 2026-10-20

First public release.
