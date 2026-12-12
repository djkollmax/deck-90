# Deck 90 — retro hi‑fi audio analyzer for Windows and Linux

[Español](README.md) · **English**

[![Latest release](https://img.shields.io/github/v/release/djkollmax/deck-90?label=release&color=d9bd73)](https://github.com/djkollmax/deck-90/releases/latest)
![Windows 10/11](https://img.shields.io/badge/Windows-10%20%7C%2011-2a6fdb)
![Linux](https://img.shields.io/badge/Linux-x64-444)
[![MIT license](https://img.shields.io/badge/license-MIT-3c9)](LICENSE)

**Deck 90 is a free, open-source desktop audio analyzer with a '90s hi‑fi look.** It listens to whatever your computer is playing and shows it on needle VU meters, a spectrum analyzer, a loudness meter (LUFS, true peak, LRA), BPM, a goniometer, an oscilloscope and cassette decks whose tape actually turns. It works with Spotify, YouTube, Tidal, Apple Music or any player, **with no virtual cable and no setup**; it also shows the track that's playing and drives the player from the deck's keys. And it adds units to listen with: an internet radio tuner, a CD player, your music (from Jellyfin, the PC or a pendrive, with lists shared with the phone), volume, an equalizer and a car stereo. It pairs well with [Spotless](https://github.com/nix-codes/spotless).

![Deck 90 running: the console, a VU face picked by its picture and the looks changing by themselves](docs/screenshots/demo.gif)

### ⬇️ [Download Deck 90 (Windows or Linux)](https://github.com/djkollmax/deck-90/releases/latest)

1. **Windows:** on the latest release, grab `Deck-90-…-setup.exe` and open it. It installs for your user (no administrator rights), with a Start menu entry and an uninstaller in Settings → Apps. Or take `Deck-90-…-win32-x64.zip`, unzip it anywhere and run `Deck 90.exe`.
2. **Linux:** grab `Deck-90-…-linux-x64.zip`, unzip it and run `deck-90`.
3. Play music in any player and it starts measuring. On the first start, a three-step welcome shows the main things.

From then on it **updates itself**: when a new release is out it says so, and one click on **INSTALAR** brings it up to date.

---

**Clock and weather in the header:** the time in 7-segment digits with the day and date, the song in the middle, and the weather where you are, with its icon, the temperature, the sky, the city and today's high and low.

![The header with the clock and five kinds of weather](docs/screenshots/header-weather.jpg)

**The DECK 90 cassette deck:** the tape's reels turn as a real C90's, the song is on the label and on the display, the level meters have yellow and red zones, and the keys drive the player. One deck or two.

![Two DECK 90 decks with their tapes turning](docs/screenshots/decks.gif)

![DECK 90 cassette deck, single and double](docs/screenshots/deck90.jpg)

**The big tape, SO-90 REEL:** gold open reels over the tape packs that change as the side plays. Or the **CD-90**: a steel CD panel and an FL display with the time, the track, the song, its progress and a live spectrum. In a wide window the CD-90's panel grows sideways too.

![SO-90 REEL](docs/screenshots/so90.jpg)

![CD-90](docs/screenshots/cd90.jpg)

![A wide window: AZUL INTENSO VU meters, FL 90s and the wide CD-90](docs/screenshots/wide.jpg)

**Nine VU faces:** STUDIO, HI-FI 90s, CINTA 70s, AZUL, AZUL INTENSO and CREMA; DÚO, both meters side by side on one wide cream face scaled −60 to +3 dB, like a cassette deck's level meter; and LED CIAN and LED VERDE, two rows of glowing square LEDs on black glass.

![The six VU faces](docs/screenshots/vu-faces.jpg)

![DÚO: both meters on one wide face](docs/screenshots/vu-duo.jpg)

![LED CIAN and LED VERDE](docs/screenshots/vu-led.jpg)

**Twelve spectrum styles,** from a mini system's fluorescent display to a studio's third-octave analyzer; the newest, FL SPECTRUM and FL SPECTRUM CIAN, are the classic green turning yellow and orange at the top, or turquoise with each bar's tip paler, both with orange peaks and a PEAK HOLD lamp.

![The twelve spectrum styles](docs/screenshots/spectrums.jpg)

**Five ready-made looks and three of your own** (`F1`–`F8`): Estudio, Hi-Fi 90s, Cinta 70s, Vidriera and Mastering.

![The five factory looks](docs/screenshots/looks.jpg)

**Three metal frames:** TITANIO, NEGRO and CHAMPAGNE (or the CLÁSICO dark rack). Every display sits behind glass in a polished bevel, its name engraved above it.

![TITANIO, NEGRO and CHAMPAGNE frames](docs/screenshots/finishes.jpg)

![Deck 90 — TITANIO frame, CREMA VU meters, the Spotify badge, FL 90s spectrum and the DECK 90 cassette deck](docs/screenshots/main.jpg)

**The rack's units:** below the meters, units with the same face for listening, not only measuring: the DT-90 tuner, the DC-90 CD player, the DM-90 music server, the DE-90 equalizer and the DV-90 volume. Each is switched on and off in VER.

![The five units: tuner, CD player, music server with its lists, equalizer and volume](docs/screenshots/units.jpg)

![The DM-90 with its lists: the one playing, how many songs each holds and + NEW LIST](docs/screenshots/dm90-lists.jpg)

**One console** for everything: the VU face and spectrum style are picked from pictures, and ⚙ opens the finer settings in four blocks (SONIDO, PANTALLA, CASETERA Y CINTA, EXTRAS).

![The console with its settings drawer open](docs/screenshots/console.jpg)

**Phone display:** everything, the VU meters, FL 90s, the spectrogram and the cassette, live from the PC.

![Phone display](docs/screenshots/phone.png)

**Deck 90 for Android:** a separate app, [deck-90-android](https://github.com/djkollmax/deck-90-android), takes the
car stereo to the phone, the tablet and the car (Android Auto) with no PC: the radio with the same bands and
memories, plus LOCAL (the stations where you are) and the world station search; your music from your Jellyfin server,
the phone, a pendrive (USB) or CDs in a USB drive, with the DM-90's lists going on from the same song on either side;
AUX, another app's music (Spotify, YouTube Music) on the display and under the stereo's keys; and the stereo's face,
DP940 or double DIN, with its keys and looks, VU meters, a spectrum and a sleep timer. It installs and updates with
Obtainium.

![Deck 90 for Android: Jellyfin's lists, AUX with Spotify and the double DIN](https://raw.githubusercontent.com/djkollmax/deck-90-android/main/docs/musica-aux.jpg)

**Track history** with the Spotify change for each track, exported to Excel.

![Track history](docs/screenshots/history.png)

**About and what's new** (ⓘ or `I`): the version, an update check, every key and the notes of each version, in Spanish ([src/novedades.md](src/novedades.md)); it opens by itself once after an update.

| | |
|---|---|
| ![The CLÁSICO frame: the dark rack of the first versions](docs/screenshots/classic.jpg) | ![Mini mode: a strip that stays on top](docs/screenshots/mini.png) |

*Screenshots use the built-in DEMO signal; track names are made up.*

## Features

- **System audio with no setup.** On Windows it uses WASAPI loopback, so there's no virtual cable (VB-Cable, Voicemeeter) and no picker dialog. On Linux it uses the PulseAudio/PipeWire *Monitor* source. Microphone input is also available.
- **VU meters.** Each needle has spring-damper ballistics. Six faces: STUDIO and HI-FI 90s (with an LED bar), CINTA 70s (warm backlit cream face, black needle), AZUL and AZUL INTENSO (blue backlit faces, amber needle) and CREMA; the last four use the classic −20…+3 VU scale spaced like the real instrument. The reference level can be AUTO, −18, −14 or −10 dBFS.
- **Loudness.**
  - Momentary, short-term and integrated LUFS (ITU-R BS.1770 / EBU R128 K-weighting and gating).
  - Integrated LUFS and loudness range (LRA, EBU Tech 3342) restart on every new track.
  - True peak in dBTP (BS.1770-4, 4x oversampling) with the track's maximum, plus crest factor and phase correlation.
  - **Spotify badge:** how much Spotify's loudness normalisation would change the track's volume (everything is played at −14 LUFS; a quieter track is raised only until its peak reaches −1 dB). With Spotless it allows for Spotless's own volume.
- **Track history.** Every track heard for at least 30 s is logged with its integrated LUFS (as heard and the master's, without Spotless's volume), LRA, peak, BPM and the Spotify change. Open it with `L` or ☰ and export it as a CSV that Excel opens (`;` between fields, decimal commas).
- **BPM.** Onset detection runs in an AudioWorklet. Tempo is found by autocorrelation over the last 8 s.
- **Spectrum** in twelve styles (the ESPECTRO button shows them all with a picture of each; `T` steps through them):
  - MODERN: smooth curve with peaks.
  - RETRO 97: LED columns.
  - COLUMNS: classic bars.
  - FL 90s: wide segmented fluorescent bars.
  - FL SHOWROOM: the turquoise shop-window display; after a few seconds of silence it plays its demo patterns.
  - FL SPECTRUM: a clean black window in a gold line, green bars turning yellow and orange at the top, orange peak caps and a PEAK HOLD lamp. FL SPECTRUM CIAN is the same window in turquoise, each bar's top segments paler whatever its height.
  - FL ÁMBAR: stereo, the left channel rising from the middle and the right one hanging down, in warm amber.
  - LED 80s: columns of rectangular LEDs, green, yellow and red, with a falling peak LED.
  - RTA 1/3: 31 ISO third-octave bands with the power of each band, like a studio real-time analyzer.
  - LCD: a green dot-matrix panel.
  - ESPECTROGRAMA: the track as a waterfall, time to the left, frequency upwards, colour for level.
  - The hardware-style ones (FL, LED, LCD, RTA) follow the SENS setting (`K`).
- **Oscilloscope.**
- **Goniometer.** The stereo image as a cloud of dots: mono stands upright, wide stereo spreads out, out-of-phase content lies down. A correlation bar sits underneath.
- **Cassette decks.** One DECK 90 or two, and a big tape: SO-90 REEL, CLEAR or the CD-90 player. The tape runs only while music is actually playing.
- **Now playing.**
  - Shows the title, artist and cover from the system's media session: Spotless, Spotify, a browser tab (YouTube, SoundCloud…), Apple Music or any player that reports to Windows. The one that's playing wins (Spotless first if several play). Browser tab titles are cleaned up into the song and the artist.
  - The deck keys control the player: play/pause, stop, next and previous. While Deck 90's own radio, CD or DM-90 plays, the header shows it and the keys drive it.
- **Modules.** Every module can be switched off, and the rest grow to fill the space.
- **Presets: five favourites and three of your own.** Each keeps a whole look: VU face, spectrum style and sensitivity, screen tone, VU calibration, the modules shown, and the deck and cassette styles. 1–5 (F1–F5) are fixed, two looks each (press again for the other): Estudio / Estudio LED, Hi-Fi 90s / Hi-Fi Spectrum, Cinta 70s / Casetera, Vidriera / Vidriera cian, Mastering / Mastering LED. C1–C3 (F6–F8) are yours: GUARDAR then C1–C3 (or Shift+click, Shift+F6–F8) stores what's on screen there. The one matching the screen lights up.
- **A radio tuner in the rack** (VER → RADIO, or `9`): the DT-90, a hi-fi tuner with a VFD display and an analog dial, playing the same internet radio, bands and memories as the car stereo below (POWER, a key for each band FM1 FM2 FM3 FM4 FM5 HI-FI AM, ◀ ▶ and the knob, 1–6 and held 7–12 (twelve memories a band), MEMO then a number to keep a station, SCAN, MODE: what follows the station, DISP: the line, held SLEEP 15–90 min; the clock top right). SIGNAL shows how the stream is doing; EVEN LEVEL (MODE held) turns loud stations down so the volume doesn't jump between them. SCAN held searches any station in the world by name or country (on the car stereo too). On the car stereo, LOC (next to SCAN) goes to the LOCAL band, the stations of the weather's city; held, it lists them all.
- **A CD player in the rack** (VER → CD, or `0`): the DC-90, a wide-drawer CD unit with a VFD, playing the PC's CD/DVD drive (a USB one too): POWER reads and starts the disc, ▶ ❚❚ ■ and |◀◀ ▶▶|, OPEN / CLOSE opens and closes the real tray; an audio CD plays from the drive, a disc of MP3s its files. The CD and the radio take turns. RIP (Windows) copies an audio CD to FLAC, asking where to: your Jellyfin's music folder (when this PC can see it and your user is the server's administrator) or the Desktop. The disc is read as it is, the drive's offset corrected, and checked with [AccurateRip](http://www.accuraterip.com) as EAC or dBpoweramp do (a track that doesn't match is read again, slower); the tracks land in `Artist / Year - Album / 01 - Title.flac` with MusicBrainz's names and the big cover inside, plus `Deck 90 - ripeo.txt` with each track's result. Sent to Jellyfin, the server looks over its library again and the disc shows up in the DM-90. RIP again cancels.
- **Your music in the rack: Jellyfin, the PC and a pendrive** (VER → MÚSICA, or `J`): the DM-90, a double unit with the tuner's and CD player's face. SOURCE picks SERVER (your [Jellyfin](https://jellyfin.org) server, music only), PC (the folders you add in SETUP → PC: every file's tags are read, artist, album, number, year, cover and quality, into the same library as Jellyfin's; it opens at once the next time and keeps itself up to date; untagged files take their folders' names) or USB (a pendrive or memory card: plug it in and it shows up, and a quiet DM-90 switches to it). It plays MP3, FLAC, AAC/M4A, OGG, Opus and WAV at their own quality; ALAC, WMA, APE and AIFF are counted in SETUP, not played. The queue is kept when Deck 90 closes. SETUP asks for the server, user and password; Deck 90 keeps the access token Jellyfin gives, not the password. The display shows the song playing (name, artist · album, its full quality, the time left, its place in the queue) and a long list: ARTISTS → ALBUMS → SONGS, every song, FOLDERS (the PC's and the pendrive's, as they are on the disk), the queue and a search; the SELECT knob (or the wheel, or ↑ ↓) moves through it, letters jump, ENTER opens or plays from there. Q puts what's marked next in the queue (a whole album, artist or folder too); in the queue, Q moves the marked song next and Q held (or Delete) takes it out; REPEAT, SHUFFLE, SHUFFLE ALL. LISTS keeps your own lists: + NEW LIST makes one, Q held adds what's marked to the list in use, and each list goes on from where you left it; the server's are Jellyfin's playlists, so the phone (Deck 90 for Android) has them too and goes on from the same song, and the other way round (the PC's and USB's stay in the PC). Songs follow each other with no gap (gapless). SETUP → SALIDA DE LA MÚSICA sends the DM-90's music alone to headphones or other speakers. `?` lists every key of the program. Files play at their own quality; what the window can't play (ALAC) Jellyfin sends as FLAC. With several music libraries on the server, SETUP held goes through all of them merged and each one.
- **A volume unit in the rack** (VER → VOLUMEN, or `U`): the DV-90, the computer's volume with a big knob (dragged, or the wheel), − +, keys for 10 … 80, MUTE, and COLOR and DIMMER for every display in the rack (24 colours; also in ⚙ PANTALLA → DISPLAYS, or touch the time in the header); it follows the volume changed in Windows or with the keyboard.
- **A graphic equalizer in the rack** (VER → EQ, or `W`): the DE-90, ten bands (31 Hz … 16 kHz, ±12 dB) for what Deck 90 plays itself: the radio, the DM-90 and a data CD's files. EQ turns it on and off, ◀ ▶ choose a band and − +, the knob or the wheel its level; a column on the display can be touched or dragged. Presets FLAT, ROCK, POP, JAZZ, CLASSIC, VOCAL, BASS, LOUD, and USER for your own curve. What the PC plays (Spotify…) and an audio CD don't pass through Deck 90, so they aren't equalized.
- **Saved songs**: G (or MEMO held on the tuner) keeps the song playing, from the radio, the CD, the DM-90 or the PC; the history (L) → ★ GUARDADOS lists them with YouTube and Spotify searches and a CSV.
- **Last.fm** (⚙ → EXTRAS → LAST.FM; SCROBBLING by SIG while connected): the radio's, the CD's and the DM-90's songs scrobbled to your profile (now playing, then the scrobble after half the song or 4 minutes; 90 s on the radio; a station that sends "Song - Artist" is turned round, MusicBrainz saying which is the artist). It uses your own free API account (last.fm/api/account/create): paste its key and secret and allow Deck 90 on Last.fm's page. What the PC plays isn't sent: Spotify and other players scrobble their own.
- **ListenBrainz** (⚙ → EXTRAS → LISTENBRAINZ): the same songs at the same moments on your [ListenBrainz](https://listenbrainz.org) profile (free and open, by MusicBrainz's people). No API account: paste the *User token* from listenbrainz.org/settings. Alone or beside Last.fm; SCROBBLING lights for both.
- **A car stereo, with internet radio** (`E`, or the radio button in the tools): the rack closes and the window becomes a car stereo's front, the DP940 display live and its keys working. PC mode shows the song in 16-segment letters with the L/R meters on the real sound (DISP, in any mode: normal, time, temperature, time and temperature taking turns, and TIEMPO, what's left of the song counting down; at the bottom the quality: "MP3 128" on the radio, "CD 16/44" on an audio CD, the format on a disc of files); RADIO mode (MODE) plays Argentine stations over the internet: FM1 comes with Aspen 102.3, 80s80s (Hamburg, internet only), Metro 95.1, Rock & Pop 95.9, La 100 99.9 and Vorterix 92.1, FM2 is the world's music: classical at its best (Prague's ČRo D-dur in FLAC, Chicago's WFMT), country (Nashville's WSM 650, Boot Liquor, 1.FM Classic Country) and rock (RADIO BOB!, ROKS Classic Rock, Left Coast 70s) and FM3 the same genres from the world (Radio Swiss Classic, Radio Swiss Jazz, Ibiza Global Radio, Heart 80s, Groove Salad, Radio Paradise) FM4 hi-fi stations (FIP, FIP Jazz, KEXP, Linn Jazz, Linn Classical, Linn Radio) and FM5 FluxFM, Jazzradio (both from Berlin), Venice Classic Radio and FluxFM ChillHop, all at 320 kbps, plus Naim Radio and Jazz24, and HI-FI lossless ones (FLAC: Radio Paradise's four mixes, Intense Radio, Hi On Line), TUNE steps through the country's most heard, SCAN tries each for 8 s, 1–6 are the memories and held 7–12, BAND held (A.MEM) then a number keeps the station there, and BAND gives FM1–FM5, HI-FI and AM (Mitre 790, AM 750, Continental 590, Rivadavia 630, Nacional 870, La Red 910). Stream addresses come from [Radio Browser](https://www.radio-browser.info) (only the name looked for is sent). Each station plays its best stream (FLAC, then AAC or Opus, then MP3), HLS streams (in short pieces) included, and a memory looked up by name plays only that station (if it isn't found, it says so instead of playing another); a few seconds are kept ahead and a broken connection is picked up again without a gap. VOL (or the mouse wheel) is Windows' volume, shown big on the display ("VOL 24"), ATT mutes, SDM sets the display's colour (36 looks: six colours, HD black with yellow letters, amber, ice, night green, red sport, white, light LCD, Miami, gold, aqua, cobalt, lime, rose, violet, fire, Matrix, sunset, nixie, OLED, blue LCD, amber LCD, two-tone, carbon, neon, emerald, plasma, ORIGINAL (the real DP940's colours), and three that change the whole front: TOKIO with blue-lit keys, ESTUDIO matte black and TITANIO silver; held, the one before) and HDB its brightness (normal, high, medium, low), AUX goes straight to what plays on the computer (Spotify, the browser…), PWR goes back to the rack; PWR or HDB held turns it into the double DIN, twice as tall with a bigger display: the frequency or the song big, two dot-matrix lines (the song and the station, or the artist and the album with its year and the place in the queue), a 20-band spectrum analyser, the song's progress, the quality, and the clock and temperature always (every SDM colour on it; held again, the DP940). CD mode (MODE, or the slot) plays the PC's CD/DVD drive on Windows: an audio CD from the drive (TRACK, SEL, the numbers 1–6 and held 7–12, TRACK 03 and its time on the display), or a disc of MP3s from its files; ⏏ opens the tray.

![The DP940 car stereo on the radio, and below it the double DIN with its big display and spectrum](docs/screenshots/stereo.jpg)

- **Showroom mode** (↻ ROTAR in LOOKS, or `R`): the looks change by themselves every 1, 3, 5 or 10 minutes of music, with a short fade: the ten favourites, your C1–C3 or all of them. It holds still while the music is paused.
- **A welcome on the first start** (where it listens, which look, the weather and the phone) and **a copy of your settings** in a file to take to another PC (⚙ → EXTRAS → AJUSTES).
- **Clock and weather in the header.** With any frame, the display at the top spans the header: the time in the decks' 7-segment digits with the day and date on its left, the song in the middle with its cover (the DM-90's, an audio CD's and the radio song's too), and on its right the weather where you are: an FL icon, the temperature, the sky, the city and today's high and low. Turn it on in ⚙ → PANTALLA → RELOJ (+ CLIMA) and type your city beside it. The weather comes from [Open-Meteo](https://open-meteo.com) every 15 minutes: only the city's name (once, to find it) and its coordinates are sent there. RELOJ also turns it into just the clock, or off.
- **The frame of a premium '90s deck.** MARCO in the ⚙ drawer: brushed TITANIO, NEGRO or CHAMPAGNE plates with every display behind glass in a polished bevel and its name engraved above it, or the CLÁSICO dark rack.
- **Light on the machine.** What doesn't move in a display is painted once and copied each frame; minimized or in the tray nothing is drawn (measuring goes on); at most 60 frames a second; and with a song paused, once everything has settled, nothing is drawn until something moves again.
- **It remembers.** The look, the window's size and place (or maximized), the mini strip's place, the phone display and the tray choices all come back as you left them.
- **Tray.** Deck 90 sits by the clock: on Windows ✕ leaves it measuring there (the phone display keeps working; Shift+✕ quits), and its menu shows the window, switches mini mode and the phone display, starts it with Windows (hidden, straight to the tray) and quits.
- **Phone display.** Turn on *CELULAR* in the settings drawer and scan the QR code: a phone or tablet on the same network shows the VU meters, the spectrum, the spectrogram, the big cassette, the track and the loudness numbers live, in portrait or landscape, and its cassette keys control the player. It's off until you turn it on, and the address carries a key so nobody else on the network can drive it (*Nueva clave para el celular* in the tray menu changes it, cutting off every phone that scanned the old one).
- **Mini mode.** A small strip that stays on top of other windows: reels, L/R bars, loudness and true peak, with the track in the title bar. It remembers its size and place.
- **Frameless window.** All controls sit in one console. Display modes: STD, ANALOG, CRT and OLED.
- **Updates itself.** It asks GitHub at start, every hour and when it comes back from the tray (or from the tray menu: *Buscar actualizaciones*). When a newer release is out, the program offers it; INSTALAR downloads a small package with the program's own files, checks its SHA-256 against the one GitHub publishes, keeps the previous version in `resources\app-anterior` and restarts. If the new version doesn't start (or its window hasn't loaded after 2 minutes), Deck 90 puts the previous one back by itself and doesn't offer that version again. A release that changes Electron itself asks you to download the full zip instead.

## Download & run

From **[Releases](https://github.com/djkollmax/deck-90/releases/latest)**:

- **Windows 10/11 (x64):** `Deck-90-…-setup.exe` installs it for your user (no administrator rights), with a Start menu entry and an uninstaller in Settings → Apps. Or take the `…-win32-x64.zip`, unzip it anywhere and run `Deck 90.exe`, nothing installed.
- **Linux (x64):** the `…-linux-x64.zip`; run `deck-90`.

Either way it updates itself (INSTALAR). If Windows SmartScreen says "Windows protected your PC" (it does for new programs without a paid signing certificate), click **More info → Run anyway**; every release is built on GitHub's servers from the code here.

Settings, the track history (`history.json`) and the log (`media.log`) are kept in your user folder:

- Windows: `%APPDATA%\Deck 90`
- Linux: `~/.config/Deck 90`

## Platform support

| | Windows 10/11 | Linux |
|---|---|---|
| System audio | WASAPI loopback ✅ | PulseAudio / PipeWire monitor source (implemented, field-testing welcome) |
| Now playing + transport keys | System Media Transport Controls ✅ | MPRIS over D-Bus via `gdbus` ✅ |
| Window, modules, all displays | ✅ | ✅ |

On Linux the app needs a *Monitor* source (PulseAudio and PipeWire create one per output); without it, use the microphone input. `gdbus` ships with GLib and is present on practically every desktop.

If the Linux build closes right away with a message about the *SUID sandbox helper* (Ubuntu 23.10+ and others that restrict user namespaces), give Electron's sandbox helper the permissions it expects, once:

```sh
cd "Deck 90-linux-x64"
sudo chown root:root chrome-sandbox && sudo chmod 4755 chrome-sandbox
```

`src/index.html` also opens in a browser, but browsers capture system audio poorly: on Chrome for Windows you must tick "share system audio", and Linux browsers can't capture it at all. The microphone input and DEMO work everywhere.

## Phone display

1. In Deck 90 open the settings drawer (⚙) and press **CELULAR → ON**. A QR code appears.
2. Scan it with the phone's camera. The phone must be on the same Wi-Fi as the PC.
3. Swipe sideways (or tap ◫) to switch views: everything, VU meters, FL 90s spectrum, spectrogram, cassette. Tap ⛶ for full screen.
4. ⚙ holds the phone's own settings:
   - VU face, cassette and FL sensitivity: follow the PC or pick your own.
   - Whether the FL 90s shows in the "everything" view.
   - A dim night mode.
   - A short vibration on the cassette keys.

A bar under the title shows the track's progress, with the time played and the time left.

The first time, Windows asks whether Deck 90 may use the network: allow it on **private** networks. If the phone can't connect, check that the PC's network is set to *Private*. Port 9090 is used. Browsers keep phones awake only on secure pages, so for a permanent display set the phone's screen timeout, or use Android's *Stay awake while charging*.

## Keys

| Key | Action |
|---|---|
| `S` / `M` / `D` | System audio / microphone / demo |
| `Space` / `Esc` | Stop analysis |
| `1`–`8` | Toggle modules (VU, BPM, LUFS, spectrum, oscilloscope, deck, cassette, goniometer) |
| `P` | Mini mode (always on top) / back |
| `T` | Spectrum style (twelve) |
| `K` | FL sensitivity |
| `V` | VU face (nine) |
| `C` | VU calibration |
| `N` | Display mode (STD / ANALOG / CRT / OLED) |
| `Z` | Cassette only |
| `A` | Settings drawer |
| `L` | Track history |
| `I` | About Deck 90 and what's new in each version |
| `R` | Showroom mode: the looks turn by themselves |
| `E` | Car stereo, with internet radio |
| `F1`–`F5` | Favourite looks 1–5 |
| `F6`–`F8` | Your looks C1–C3 (`Shift` + `F6`–`F8` saves the current look there) |
| `H` | Hide the console |
| `F` | Fullscreen |

The deck keys (◀◀ ▶ ■ ▶▶ ❚❚) control the player that is playing.

## About the numbers

The meters were checked against generated test signals:

- Peak, VU and crest are exact (crest is each channel's peak against its own RMS over 400 ms).
- LUFS (momentary, short-term, integrated) follows ITU-R BS.1770: the K-weighting filters are designed for the sound card's rate and are the recommendation's own at 48 kHz. Tones read within 0.05 dB (997 Hz at −20 dBFS reads −20.0; 2 kHz −17.6; one channel alone −23.0).
- True peak finds the peaks between samples: a 12 kHz tone at −6 dBFS sampled at 45° shows a sample peak of −9.0 and reads −6.0 dBTP. Near 20 kHz it can read about 0.2 dB high, within what BS.1770's filter allows.
- LRA reads 10.0 and 5.0 LU on EBU Tech 3342's first two test cases.
- Phase correlation is computed sample-aligned on the audio thread: mono reads +1.00, inverted −1.00.
- BPM: steady beats at 97, 124 and 140 read exactly. Fast tracks (above ~160) may read at half tempo, as with most beat trackers.
- What you measure is what the player sends to the system mix, so the player's own volume slider changes the readings. With **Spotless** the program reads its volume and levelling from Spotless's settings and takes the volume back out: the Spotify badge and the history's MASTER column are the master's own figures at any volume (Spotless's knob is a cubic curve over 60 dB: 71 % is −7.9 dB, 90 % −2.5 dB). With its *Volume levelling* on, Spotless already normalises the sound, and with its equaliser on (and not flat) it changes the sound by frequency, so in both cases the badge shows **SPOTIFY ?** until they're off. With other players, play at 100 % with their levelling off.

## Build from source

Requires Node.js 18+.

```sh
npm install
npm start                  # run in development (the first run downloads Electron)
npm run package:win        # → dist/Deck-90-<version>-win32-x64.zip
npm run package:linux      # → dist/Deck-90-<version>-linux-x64.zip
node scripts/package.mjs bundle   # → dist/Deck-90-<version>-app.bundle (the update package)
```

The packager downloads the official Electron release, checks it against Electron's published SHA-256 sums and puts the app inside it. Packaging uses `unzip`/`zip` on Linux and the built-in `tar` on Windows.

### Checks

`node scripts/check.mjs` compiles every script. On GitHub, every push also runs on a Windows machine: `scripts/test-media.ps1` checks the now-playing bridge (it parses, picks the right player among made-up sessions, starts, reports and quits), the built program is started once, and `scripts/test-update.mjs` runs the updater through a normal install, a new version that doesn't start, a damaged package and one that needs a new engine. A release is published only when all of it passes.

### Layout

```
electron/   main process: window, loopback capture, now-playing bridges (media.ps1 for Windows, mpris.js for Linux)
src/        the UI: index.html, styles.css, js/ (audio graph, meters, drawing, decks, controls)
assets/     icon
scripts/    packaging and checks
```

## Ideas or problems?

[Report a problem](https://github.com/djkollmax/deck-90/issues/new?template=problema.yml) or [suggest an idea](https://github.com/djkollmax/deck-90/issues/new?template=idea.yml) (the forms are in Spanish; English answers are welcome). If you like the project, a ⭐ helps other people find it.

## Credits

- Made by **Damián Koll** and **[Claude](https://claude.ai)** (Anthropic).
  - Damián came up with the idea and the look, tested every version on real music and decided what stayed.
  - Claude wrote the code: the audio engine, the meters and their calibration, the drawing, the cassette decks, the Windows/Linux now-playing bridges and the packaging.
- Built for and alongside [Spotless](https://github.com/nix-codes/spotless) by Nico (nix-codes).
- Runs on [Electron](https://www.electronjs.org/) (MIT). Release builds include Electron's and Chromium's license files (`LICENSE`, `LICENSES.chromium.html`).
- Weather data by [Open-Meteo.com](https://open-meteo.com) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- Display lettering: [Barlow Condensed](https://github.com/jpt/barlow) by Jeremy Tribby and [Doto](https://github.com/oliverlalan/Doto) by Óliver Lalan, both under the [SIL Open Font License 1.1](https://openfontlicense.org/) (licence texts in `src/fonts/`). Bundled as Latin subsets.

All product names in this project are generic. Deck 90 is not affiliated with any hardware or software maker.

## License

[MIT](LICENSE) · [What's new in each version](CHANGELOG.md) · [en español](src/novedades.md)
