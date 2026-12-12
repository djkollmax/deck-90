# Deck 90 — analizador de audio retro hi‑fi para Windows y Linux

**Español** · [English](README.en.md)

[![Última versión](https://img.shields.io/github/v/release/djkollmax/deck-90?label=versi%C3%B3n&color=d9bd73)](https://github.com/djkollmax/deck-90/releases/latest)
![Windows 10/11](https://img.shields.io/badge/Windows-10%20%7C%2011-2a6fdb)
![Linux](https://img.shields.io/badge/Linux-x64-444)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-3c9)](LICENSE)

**Deck 90 es un programa gratis y de código abierto que muestra lo que suena en tu computadora como un equipo de audio de los 90:** vúmetros de aguja, analizador de espectro, medidor de loudness (LUFS, true peak, LRA), BPM, goniómetro, osciloscopio y caseteras cuyas cintas giran de verdad. Funciona con Spotify, YouTube, Tidal, Apple Music o cualquier reproductor, **sin cables virtuales ni configuración**, y además muestra el tema que está sonando y maneja el reproductor desde las teclas de la casetera. Y suma unidades para escuchar: un sintonizador de radio por internet, una compactera, tu música (de Jellyfin, de la PC o de un pendrive, con listas que se comparten con el celular), volumen, ecualizador y un estéreo de auto.

![Deck 90 en funcionamiento: la consola, el vúmetro elegido por su foto y los looks que cambian solos](docs/screenshots/demo.gif)

### ⬇️ [Descargar Deck 90 (Windows o Linux)](https://github.com/djkollmax/deck-90/releases/latest)

1. **Windows:** en la página de la última versión bajá `Deck-90-…-setup.exe` y abrilo. Se instala para tu usuario (no pide permisos de administrador), con su acceso en el menú Inicio y para desinstalarlo desde Configuración → Aplicaciones. Si preferís sin instalar, está el `Deck-90-…-win32-x64.zip`: descomprimilo donde quieras y abrí `Deck 90.exe`.
2. **Linux:** bajá `Deck-90-…-linux-x64.zip`, descomprimilo y abrí `deck-90`.
3. Poné música en cualquier reproductor y listo: se pone a medir solo. La primera vez, una bienvenida de tres pasos te muestra lo principal.

A partir de ahí **se actualiza solo**: cuando sale una versión nueva aparece un aviso y con un clic en **INSTALAR** queda al día.

---

## ¿Para qué sirve?

- **Para disfrutar la música mirándola.** Agujas que se mueven con la física de un vúmetro de verdad, displays fluorescentes como los de los equipos japoneses de los 90 y cintas que giran mientras suena el tema.
- **Para saber cómo está mezclado y masterizado un tema.** Loudness integrado (LUFS) según la norma ITU‑R BS.1770 / EBU R128, picos verdaderos (dBTP), rango dinámico (LRA), factor de cresta y correlación de fase. Ideal para productores y estudios caseros que quieren comparar su master con lo que suena en las plataformas.
- **Para ver cuánto le cambia Spotify el volumen a cada tema.** Spotify reproduce todo a −14 LUFS; Deck 90 te dice cuánto sube o baja cada canción, y lo guarda en un historial que se exporta a Excel.
- **Para tener el BPM a mano.** Detecta el tempo en vivo, útil para DJs y para entrenar.
- **Para decorar el escritorio.** Con el reloj, la fecha y el clima arriba, se convierte en el centro de un setup de escritorio o de un segundo monitor.

---

## Cómo se ve

### El display de arriba: reloj, tema y clima

La hora en dígitos de 7 segmentos con el día y la fecha (con cualquier marco), el tema que suena en el medio con la tapa del disco (también la del DM-90, la de un CD y la del tema que pasa la radio) y el clima de tu ciudad con su ícono, la temperatura, el cielo y la máxima y mínima del día. Se configura en ⚙ → PANTALLA → RELOJ: + CLIMA, y al lado escribís tu ciudad.

![El encabezado con el reloj y cinco climas distintos](docs/screenshots/header-weather.jpg)

### Las caseteras DECK 90

Una o dos caseteras negras de aluminio cepillado. La cinta gira como un casete C90 de verdad (los rollos cambian de tamaño a medida que avanza el lado), el tema aparece en la etiqueta y en el display fluorescente, los medidores tienen zona amarilla y roja, y las teclas manejan el reproductor: play, pausa, stop, siguiente y anterior.

![Dos caseteras DECK 90 con las cintas girando](docs/screenshots/decks.gif)

![La casetera DECK 90 simple y doble](docs/screenshots/deck90.jpg)

### La cinta grande: SO‑90 REEL o CD‑90

El **SO‑90 REEL** es un casete de aluminio con bobinas abiertas doradas sobre los rollos de cinta. El **CD‑90** es un panel de CD de acero con un display FL que muestra el tiempo, el número de tema, la canción, el avance y un espectro en vivo. En una ventana ancha el panel del CD‑90 también se estira.

![SO-90 REEL](docs/screenshots/so90.jpg)

![CD-90](docs/screenshots/cd90.jpg)

![Ventana ancha: vúmetros azul intenso, FL 90s y el CD-90 ancho](docs/screenshots/wide.jpg)

### Nueve caras de vúmetro

Cada aguja tiene balística de resorte y amortiguación, como el instrumento real. CINTA 70s, AZUL, AZUL INTENSO y CREMA usan la escala clásica de −20 a +3 VU con la separación del instrumento; STUDIO y HI‑FI 90s suman una barra de LED. El 0 VU se calibra en AUTO, −18, −14 o −10 dBFS.

![Las seis caras de vúmetro: Studio, Hi-Fi 90s, Cinta 70s, Azul, Azul intenso y Crema](docs/screenshots/vu-faces.jpg)

Y la séptima, **DÚO**: los dos vúmetros lado a lado en una sola cara crema ancha, con escala de −60 a +3 dB, como el medidor de una casetera.

![DÚO: los dos vúmetros en una sola cara ancha](docs/screenshots/vu-duo.jpg)

Y dos de LED, **LED CIAN** y **LED VERDE**: los dos canales en dos filas de LEDs cuadrados que brillan sobre vidrio negro, de −40 a +3 dB, ámbar desde −5 y rojo arriba de 0.

![LED CIAN y LED VERDE](docs/screenshots/vu-led.jpg)

### Doce estilos de analizador de espectro

Del display fluorescente de un minicomponente al analizador de tercio de octava de un estudio. Los más nuevos, FL SPECTRUM y FL SPECTRUM CIAN: el clásico verde que se pone amarillo y naranja arriba, o turquesa con la punta de cada barra más clara, los dos con picos naranjas y su lámpara PEAK HOLD. El botón ESPECTRO los muestra todos con su foto para elegir, y la tecla `T` los recorre. Los de estilo hardware (FL, LED, LCD, RTA) responden a la sensibilidad SENS (tecla `K`).

![Los doce estilos de espectro](docs/screenshots/spectrums.jpg)

### Las unidades del rack

Debajo de los medidores se suman unidades con el mismo frente, para escuchar y no solo medir: el sintonizador DT-90, la compactera DC-90, el servidor de música DM-90, el ecualizador DE-90 y el volumen DV-90. Cada una se prende y se apaga desde VER.

![Las cinco unidades: sintonizador, compactera, servidor de música con sus listas, ecualizador y volumen](docs/screenshots/units.jpg)

### Sintonizador de radio en el rack

**VER → RADIO** (o la tecla `9`) muestra el DT-90, un sintonizador hi-fi con display VFD y dial analógico que se suma al rack. Toca la misma radio por internet que el estéreo de auto de abajo: las mismas emisoras, bandas y memorias. Tiene **POWER**, **BAND** y una tecla para cada banda (**FM1 FM2 FM3 FM4 FM5 HI-FI AM**), **◀ ▶** y la perilla, **1–6** (manteniéndolos apretados, **7–12**: doce memorias por banda), **MEMO** (y después el número, para guardar la que suena), **SCAN**, **MODE** (qué sigue a la radio en la línea: el tema, de dónde es, la calidad o todo junto; apretado, NIVEL PAREJO) y **DISP** (la línea: la radio, el tema solo, la temperatura o el tiempo al aire; apretado, **SLEEP** de 15 a 90 minutos). Arriba a la derecha, la hora y debajo SLEEP, NIVEL PAREJO o el sonido guardado. Una radio solo por internet escribe su nombre en grande donde van los números.

### Reproductor de CD en el rack

**VER → CD** (o la tecla `0`) muestra el DC-90, una unidad de CD con cajón ancho y display VFD, debajo del sintonizador. Toca la lectora de CD/DVD de la PC (también una externa por USB): **POWER** lee el disco y lo arranca, **▶ ❚❚ ■** y **|◀◀ ▶▶|**, y **OPEN / CLOSE** abre y cierra la bandeja de verdad. Un CD de audio suena desde la lectora; un disco con MP3 reproduce sus archivos. El CD y la radio se turnan.

**RIP** copia el CD de audio a FLAC (en Windows). Pregunta adónde: a la carpeta de música de tu Jellyfin (si esta PC la ve y tu usuario es administrador del servidor) o al Escritorio. Lee el disco tal cual, con el offset de la lectora corregido, y lo verifica con [AccurateRip](http://www.accuraterip.com), como EAC o dBpoweramp: un tema que no coincide se vuelve a leer más despacio. Quedan los temas en `Artista / Año - Disco / 01 - Tema.flac` con los nombres de MusicBrainz y la tapa grande adentro, más `Deck 90 - ripeo.txt` con el resultado de cada tema. Si fue a Jellyfin, el servidor vuelve a mirar la biblioteca y el disco aparece en el DM-90. Mientras copia, el display muestra el tema y el porcentaje; **RIP** de nuevo lo cancela.

### Tu música en el rack: Jellyfin, la PC y el pendrive

**VER → MÚSICA** (o la tecla `J`) muestra el DM-90, una unidad doble con el mismo frente que el sintonizador y la compactera. **SOURCE** elige de dónde sale la música, y el display muestra cuál está prendida:

- **SERVER:** tu servidor [Jellyfin](https://jellyfin.org) (solo música, no películas). **SETUP** pide la dirección del servidor, el usuario y la contraseña; Deck 90 guarda el permiso que da Jellyfin, no la contraseña.
- **PC:** las carpetas de la PC donde tenés música (F:\Música, D:\Audio…). En **SETUP → PC** tocás **+ AGREGAR CARPETA** y elegís una o varias. Deck 90 lee los datos de cada tema (artista, álbum, número, año, tapa, calidad) y arma la biblioteca igual que la de Jellyfin. La segunda vez abre al toque y, si agregás o cambiás temas, se pone al día solo. Los temas sin datos toman los nombres de sus carpetas (Artista\Álbum\01 - Tema).
- **USB:** un pendrive o una tarjeta de memoria con música. Lo enchufás y aparece solo; si el DM-90 está prendido sin sonar, pasa a USB. Cuando lo sacás, desaparece (y SOURCE lo saltea hasta que enchufás otro).

![El DM-90 con sus listas: la que suena, cuántos temas tiene cada una y + NEW LIST](docs/screenshots/dm90-lists.jpg)

Toca MP3, FLAC (hasta 24 bit / 192 kHz), AAC y M4A, OGG, Opus y WAV en su calidad original. ALAC, WMA, APE y AIFF no se pueden tocar en la PC: se cuentan en SETUP y se pueden pasar a FLAC.

- Arriba, el tema que suena: nombre, artista · álbum, la calidad completa ("FLAC LOSSLESS · 24 BIT / 96 KHZ · 4608 KBPS · STEREO"; los displays hablan en inglés, como un equipo de los 90), la cuenta regresiva y el lugar en la cola.
- Abajo, una lista larga en el display: **ARTISTS → ALBUMS → SONGS**, **SONGS** (todos los temas), **FOLDERS** (en PC y USB, las carpetas como están en el disco), **QUEUE** (la cola) y **SEARCH**. La perilla SELECT (o la rueda, o ↑ ↓) la recorre, las letras saltan al primer nombre que empieza así, **ENTER** abre o toca desde ahí y **◀ BACK** vuelve.
- **Q** (o la tecla Q · PLAY NEXT) pone lo marcado para que suene después del tema actual; un álbum, un artista o una carpeta, enteros. En QUEUE, Q pasa el tema marcado a que suene después, y Q sostenido (o Supr) lo saca de la cola. Al lado de ▶ ❚❚ ■ |◀◀ ▶▶| están **REPEAT**, **SHUFFLE** y **SHUFFLE ALL** (toda la biblioteca al azar).
- **COLOR** cambia el color de los displays de todo el rack (24 colores) y **DIMMER** su brillo; también están en el DV-90 y en ⚙ PANTALLA → DISPLAYS, y tocando la hora de arriba se pasa al color siguiente.
- El estéreo (`E`) lo toca en el modo SERVER (BAND pasa por servidor, PC y USB, y abajo del display dice SRV, PC o USB), y el encabezado muestra lo que suena con su tapa (el mouse sobre la tapa la muestra grande). El display del DM-90 también dibuja la tapa, con sus puntitos.
- La cola queda guardada: cerrás Deck 90, lo abrís y está en el mismo tema; ▶ sigue desde el segundo donde quedó.
- **LISTS:** tus listas. **+ NEW LIST** hace una (escribís el nombre), **Q sostenido** sobre un tema, un disco, un artista o una carpeta lo suma a la lista en uso, y cada lista sigue donde la dejaste. Las del servidor son las listas de Jellyfin: el celular (Deck 90 para Android) las tiene también y sigue en el mismo tema, y al revés. Las de PC y USB quedan en la PC. En una lista, Q sostenido saca el tema; en LISTS, Q sostenido dos veces borra la lista.
- Sin silencio entre temas (gapless): el tema siguiente ya está cargado y arranca justo cuando termina el anterior, así un disco en vivo o un mix siguen de corrido.
- **SETUP → SALIDA DE LA MÚSICA:** los auriculares o los parlantes, solo para la música del DM-90 (la radio, el CD y lo que suena en la PC siguen por la salida de Windows).
- **?** muestra todas las teclas del programa, unidad por unidad.
- Toca el archivo en su calidad original; del servidor, lo que la ventana no puede tocar (ALAC, por ejemplo) se lo pide a Jellyfin convertido a FLAC. Se turna con la radio y el CD.
- Si el servidor tiene varias bibliotecas de música (o la PC varias carpetas, o hay dos pendrives), **SETUP apretado un segundo** pasa por todas juntas y cada una.

### Volumen en el rack

**VER → VOLUMEN** (o la tecla `U`) muestra el DV-90, el volumen de la PC con el mismo frente que las otras unidades: una perilla grande (arrastrándola o con la ruedita), **− +**, teclas de 10 a 80, **MUTE**, y **COLOR** y **DIMMER** para los displays de todo el rack. El display muestra el número, una barra y el nivel L/R de lo que suena, y sigue al volumen cuando lo cambiás desde Windows o el teclado.

### Ecualizador

**VER → EQ** (o la tecla `W`) muestra el DE-90, un ecualizador de diez bandas (31 Hz a 16 kHz, ±12 dB) para lo que suena desde Deck 90: la radio, el DM-90 y los archivos de un CD de datos. **EQ** lo prende y lo apaga, **◀ ▶** eligen la banda y **− +**, la perilla o la ruedita le cambian el nivel; también se puede tocar o arrastrar cada columna del display. Trae FLAT, ROCK, POP, JAZZ, CLASSIC, VOCAL, BASS y LOUD, y lo que cambiás a mano queda en **USER**. Lo que suena en la PC (Spotify…) y un CD de audio no pasan por Deck 90, así que no se ecualizan.

### Temas guardados

**G** (o **MEMO** apretado en el sintonizador) guarda el tema que suena: el de la radio, el CD, el DM-90 o la PC. En el historial (**L**) → **★ GUARDADOS** está la lista con cuándo y dónde sonaba, links para buscarlo en YouTube y Spotify, y para exportarla a Excel.

### Last.fm

**⚙ → EXTRAS → LAST.FM** (arriba, al lado de SIG, dice SCROBBLING cuando está conectado) anota en tu perfil de [Last.fm](https://www.last.fm) lo que escuchás en la radio, el CD y el DM-90. Primero lo que está sonando; el tema queda anotado cuando lo escuchaste más de la mitad o 4 minutos, y en la radio un minuto y medio (si una radio manda "Tema - Artista", Deck 90 averigua en MusicBrainz cuál es el artista y lo anota al derecho). Necesita una cuenta de API propia (gratis, en last.fm/api/account/create): pegás la API key y el secret, y autorizás a Deck 90 en la página de Last.fm. Lo que suena en la PC no se manda, porque Spotify y los demás reproductores ya lo anotan solos.

### ListenBrainz

**⚙ → EXTRAS → LISTENBRAINZ** anota lo mismo, en los mismos momentos, en tu perfil de [ListenBrainz](https://listenbrainz.org) (gratis y abierto, de los mismos de MusicBrainz). No pide cuenta de API: copiás el *User token* de listenbrainz.org/settings y lo pegás. Puede estar conectado solo o junto con Last.fm; la luz de SCROBBLING anda para los dos.

### Estéreo de auto, con radio por internet

La tecla `E` (o el botón de la radio en las herramientas) cierra el rack y la ventana pasa a ser el frente de un estéreo de auto: el display DP940 en vivo y botones que andan.

- **Modo PC:** el tema que suena con letras de 16 segmentos, el artista y el tiempo; los vúmetros L/R se mueven con el audio real. DISP cambia entre la pantalla normal, la hora, la temperatura, la hora y la temperatura alternadas, y TIEMPO (lo que le queda al tema, en cuenta regresiva), en cualquier modo. Abajo, la calidad: "MP3 128" en la radio, "CD 16/44" en un CD de audio, el formato en un disco de archivos.
- **Modo RADIO** (MODE): radios argentinas por internet. FM1 viene con Aspen 102.3, 80s80s (de Hamburgo, solo por internet), Metro 95.1, Rock & Pop 95.9, La 100 99.9 y Vorterix 92.1 en 1–6, FM2 es música del mundo: clásica en la mejor calidad (ČRo D-dur de Praga en FLAC y WFMT de Chicago), country (WSM 650 de Nashville, Boot Liquor y 1.FM Classic Country) y rock (RADIO BOB!, ROKS Classic Rock y Left Coast 70s) y FM3 los mismos géneros del mundo (Radio Swiss Classic, Radio Swiss Jazz, Ibiza Global Radio, Heart 80s, Groove Salad, Radio Paradise) y FM4 radios de alta calidad (FIP, FIP Jazz, KEXP, Linn Jazz, Linn Classical, Linn Radio), FM5 FluxFM, Jazzradio (las dos de Berlín), Venice Classic Radio y FluxFM ChillHop, todas a 320 kbps, más Naim Radio y Jazz24, y HI-FI radios en calidad CD (FLAC: las cuatro mezclas de Radio Paradise, Intense Radio y Hi On Line). TUNE ◀ ▶ recorre las más escuchadas del país, SCAN las prueba de a 8 segundos, 1–6 son las memorias y manteniéndolos apretados las 7–12, BAND apretado (A.MEM) y después un número guarda la que suena, y BAND pasa por FM1, FM2, FM3, FM4, FM5, HI-FI y AM (Mitre 790, AM 750, Continental 590, Rivadavia 630, Nacional 870 y La Red 910). Las direcciones de las radios salen de [Radio Browser](https://www.radio-browser.info) (solo se envía el nombre que se busca). De cada radio se elige la mejor calidad que transmite (FLAC, después AAC u Opus, después MP3), y suenan también las que transmiten en HLS, de a pedacitos. Cuando una memoria busca su radio por nombre, solo toca esa radio: si no la encuentra, avisa en vez de poner otra. Deck 90 junta unos segundos por delante y, si la conexión se corta, la retoma sin que se note; **SIGNAL** en el DT-90 muestra cómo viene. **NIVEL PAREJO** baja las radios muy fuertes para que el volumen no salte al cambiar (MODE apretado en el DT-90 lo apaga). **SCAN apretado un segundo** busca cualquier radio del mundo por nombre o país, en el estéreo y en el DT-90. **LOC** (al lado de SCAN en el estéreo) pasa a la banda LOCAL, las radios de la ciudad del clima; mantenido, muestra la lista entera.
- **VOL ▲ ▼** (o la rueda del mouse) es el volumen de Windows, que aparece en grande en el display ("VOL 24"), **ATT** silencia, **SEL** pausa, **SDM** cambia el color del display (36 estilos: seis colores, **HD** negro con letras amarillas, ámbar, hielo, verde noche, rojo sport, blanco, LCD claro, Miami, oro, aqua, cobalto, lima, rosa, violeta, fuego, Matrix, atardecer, nixie, OLED, LCD azul, LCD ámbar, bicolor, carbono, neón, esmeralda, plasma, **ORIGINAL** (los colores del DP940 real), y tres que cambian todo el frente: **TOKIO** con teclas de luz azul, **ESTUDIO** negro mate y **TITANIO** plateado; mantenerlo vuelve al anterior) y **HDB** su brillo (normal, alto, medio, bajo). **AUX** pasa directo a lo que suena en la computadora (Spotify, el navegador…). **PWR** vuelve al rack.
- **Doble DIN** (**PWR** o **HDB** apretado un segundo): el mismo estéreo en versión doble DIN, el doble de alto, con un display más grande. Muestra la frecuencia o el tema en letras grandes; abajo, en dos líneas de puntitos, el tema y la radio (o el artista y el disco con su año y el lugar en la cola); un analizador de espectro de 20 bandas sobre el sonido; el avance del tema; la calidad; y siempre la hora y la temperatura. Todos los colores de SDM le quedan. PWR o HDB apretado otra vez vuelve al DP940, y el estéreo se acuerda de cuál dejaste.
- **Modo CD** (MODE, o tocar la ranura): la lectora de CD/DVD de la PC, en Windows. Un CD de audio suena desde la lectora con TRACK ◀ ▶, SEL y los números (1–6, y 7–12 manteniéndolos), y el display muestra TRACK 03 y su tiempo; un disco con MP3 reproduce sus archivos con el nombre de cada uno. **⏏** abre la bandeja.

![El estéreo DP940 con la radio, y abajo el doble DIN con su display grande y el espectro](docs/screenshots/stereo.jpg)

### Diez looks listos y tres tuyos

Cada look guarda todo: cara del vúmetro, estilo de espectro y sensibilidad, tono de pantalla, calibración, módulos visibles y estilo de casetera. Los cinco de fábrica están en `F1`–`F5` y cada uno tiene dos looks: tocalo otra vez y pasa al otro (Estudio / Estudio LED, Hi-Fi 90s / Hi-Fi Spectrum, Cinta 70s / Casetera, Vidriera / Vidriera cian, Mastering / Mastering LED). En C1–C3 (`F6`–`F8`) guardás los tuyos, y esos no cambian.

**Modo vidriera:** con ↻ ROTAR (o la tecla `R`) los looks van cambiando solos cada 1, 3, 5 o 10 minutos de música, con un fundido corto: los diez de fábrica, los tuyos o todos. Con la música en pausa se queda quieto.

![Los cinco looks de fábrica: Estudio, Hi-Fi 90s, Cinta 70s, Vidriera y Mastering](docs/screenshots/looks.jpg)

### Tres marcos de metal (o el rack clásico)

TITANIO, NEGRO y CHAMPAGNE: cada display detrás de un vidrio con bisel pulido y su nombre grabado arriba. O el rack oscuro CLÁSICO de las primeras versiones.

![Marcos TITANIO, NEGRO y CHAMPAGNE](docs/screenshots/finishes.jpg)

![Deck 90 con marco TITANIO, vúmetros CREMA, el indicador de Spotify, espectro FL 90s y la casetera](docs/screenshots/main.jpg)

### La consola

Todo se maneja desde una sola consola. Arriba, la cara del vúmetro y el estilo de espectro (cada botón muestra el que usás y abre todos con su foto), qué módulos se ven, los looks y las herramientas. Con ⚙ se abren los ajustes en cuatro bloques: SONIDO (fuente, calibración, sensibilidad), PANTALLA (marco, tono, y el reloj con tu ciudad), CASETERA Y CINTA, y EXTRAS (celular y copia de los ajustes). La tecla `H` esconde la consola.

![La consola con los ajustes abiertos](docs/screenshots/console.jpg)

![Elegir el estilo del espectro mirándolos](docs/screenshots/console-picker.jpg)

### En el celular

Activás CELULAR, escaneás el código QR y el celular o la tablet (en el mismo WiFi) muestra los vúmetros, el espectro, el espectrograma, la casetera y los números de loudness en vivo, vertical u horizontal. Las teclas de la casetera del celular también manejan el reproductor. La vista **ESTÉREO** (deslizando a los costados) pone en el celular el frente del estéreo de auto con su display en vivo: sus teclas manejan el estéreo de la PC (radio, memorias, bandas, MODE, CD, volumen); el sonido sigue saliendo de la PC.

![Deck 90 en el celular](docs/screenshots/phone.png)

### Deck 90 para Android: el estéreo sin la PC

Una app aparte, [Deck 90 para Android](https://github.com/djkollmax/deck-90-android), lleva el estéreo al celular, la
tablet y el auto (Android Auto) sin necesidad de la PC:

- **La radio**, con las mismas bandas y memorias, más LOCAL (las radios de donde estés) y la búsqueda de radios del
  mundo.
- **Tu música**: tu servidor Jellyfin, la música del teléfono, un pendrive (USB) y los CD de una lectora por USB. Las
  **listas** son las mismas del DM-90 y cada una sigue en el tema donde la dejaste, en la PC o en el celular.
- **AUX**: lo que suena en otra app (Spotify, YouTube Music) en el display, manejado con las teclas del estéreo.
- **El frente del estéreo**, DP940 o doble DIN, con sus teclas y looks, VU, espectro y el apagado automático.

Se instala y se actualiza con Obtainium.

![Deck 90 para Android](https://raw.githubusercontent.com/djkollmax/deck-90-android/main/docs/celular.jpg)

![Deck 90 para Android: las listas de Jellyfin, AUX con Spotify y el doble DIN](https://raw.githubusercontent.com/djkollmax/deck-90-android/main/docs/musica-aux.jpg)

### Historial de temas y modo mini

Cada tema escuchado más de 30 segundos queda registrado con su loudness, LRA, pico, BPM y cuánto lo cambiaría Spotify; se exporta a Excel. El modo mini es una tira chica que queda arriba de las demás ventanas.

![Historial de temas](docs/screenshots/history.png)

| | |
|---|---|
| ![El rack CLÁSICO](docs/screenshots/classic.jpg) | ![Modo mini: una tira siempre arriba](docs/screenshots/mini.png) |

### Novedades adentro del programa

El botón ⓘ (o la tecla `I`) abre ACERCA DE: la versión, un botón para buscar actualizaciones, todas las teclas y lo que cambió en cada versión, en español. Después de cada actualización se abre solo una vez. Las mismas novedades están en [src/novedades.md](src/novedades.md).

![Acerca de Deck 90 y novedades](docs/screenshots/about.jpg)

*Las capturas usan la señal DEMO incluida; los nombres de temas son inventados.*

---

## Todas las funciones

- **Audio del sistema sin configurar nada.** En Windows usa la captura de loopback WASAPI: sin cable virtual (VB‑Cable, Voicemeeter) y sin ventanas para elegir. En Linux usa la fuente *Monitor* de PulseAudio o PipeWire. También puede medir el micrófono.
- **Vúmetros** con balística de resorte y amortiguación, nueve caras (DÚO, LED CIAN y LED VERDE ponen los dos canales en una sola cara ancha) y calibración del 0 VU en AUTO, −18, −14 o −10 dBFS.
- **Loudness:**
  - LUFS momentáneo, de corto plazo e integrado (ITU‑R BS.1770 / EBU R128, con filtro K y compuerta).
  - El LUFS integrado y el rango de loudness (LRA, EBU Tech 3342) vuelven a cero con cada tema nuevo.
  - True peak en dBTP (BS.1770‑4, sobremuestreo ×4) con el máximo del tema, factor de cresta y correlación de fase.
  - **Indicador de Spotify:** cuánto cambiaría Spotify el volumen del tema con su normalización (todo a −14 LUFS; un tema más bajo sube solo hasta que su pico llega a −1 dB). Con Spotless descuenta el volumen del propio reproductor.
- **Historial de temas** con LUFS integrado (como sonó y el del master), LRA, pico, BPM y el cambio de Spotify. Se abre con `L` o ☰ y se exporta como CSV para Excel (separado con `;` y comas decimales).
- **BPM** por detección de golpes en un AudioWorklet y autocorrelación de los últimos 8 segundos.
- **Espectro en doce estilos:** MODERN, RETRO 97, COLUMNS, FL 90s, FL SHOWROOM (con su demo de vidriera cuando hay silencio), FL SPECTRUM (verde, amarillo y naranja con PEAK HOLD), FL SPECTRUM CIAN, FL ÁMBAR (estéreo), LED 80s, RTA 1/3 (31 bandas ISO), LCD y ESPECTROGRAMA.
- **Osciloscopio y goniómetro** (la imagen estéreo como nube de puntos, con barra de correlación).
- **Caseteras:** una o dos DECK 90 y una cinta grande SO‑90 REEL, CLEAR o el reproductor CD‑90. La cinta corre solo mientras suena música.
- **El tema que suena:** título, artista y tapa de Spotless, Spotify, una pestaña del navegador (YouTube, SoundCloud…), Apple Music o cualquier reproductor que se informe a Windows. Las teclas de la casetera hacen play/pausa, stop, siguiente y anterior. Cuando suena algo de Deck 90 (la radio, el CD o el DM-90), el encabezado muestra eso y las teclas lo manejan a él.
- **Módulos que se apagan** y el resto se agranda para ocupar el lugar.
- **Looks:** cinco de fábrica (Estudio, Hi‑Fi 90s, Cinta 70s, Vidriera, Mastering) y tres tuyos.
- **Bienvenida** la primera vez (de dónde escucha, qué look, clima y celular) y **copia de tus ajustes** en un archivo para pasarlos a otra PC (⚙ → EXTRAS → AJUSTES).
- **Reloj y clima** en el encabezado, con datos de [Open‑Meteo](https://open-meteo.com) cada 15 minutos (solo se envían el nombre de la ciudad, una vez, y sus coordenadas).
- **Marcos de metal** TITANIO, NEGRO o CHAMPAGNE, o el rack CLÁSICO; tonos de pantalla STD, ANALOG, CRT y OLED.
- **Bandeja del sistema:** en Windows la ✕ lo deja midiendo junto al reloj (Shift+✕ lo cierra), y puede arrancar con Windows directo a la bandeja.
- **Pantalla en el celular** por la red local, con clave para que nadie más lo maneje.
- **Modo mini** siempre arriba, con bobinas, barras L/R, loudness y true peak.
- **Liviano:** lo que no se mueve se pinta una sola vez; minimizado o en la bandeja no dibuja (sigue midiendo), y con el tema en pausa, una vez que todo se quedó quieto, deja de dibujar hasta que algo vuelve a moverse.
- **Se acuerda de todo:** el look, el tamaño y lugar de la ventana, el modo mini, el celular y la bandeja.
- **Se actualiza solo** desde GitHub, comprobando el SHA‑256 del paquete; si una versión nueva no arranca, vuelve sola a la anterior.

## Teclas

| Tecla | Acción |
|---|---|
| `S` / `M` / `D` | Audio del sistema / micrófono / demo |
| `Espacio` / `Esc` | Detener |
| `1`–`8` | Mostrar u ocultar módulos (VU, BPM, LUFS, espectro, osciloscopio, deck, cinta, goniómetro) |
| `P` | Modo mini (siempre arriba) / volver |
| `T` | Estilo de espectro (doce) |
| `K` | Sensibilidad del FL |
| `V` | Cara del vúmetro (nueve) |
| `C` | Calibración del vúmetro |
| `N` | Tono de pantalla (STD / ANALOG / CRT / OLED) |
| `Z` | Solo la cinta |
| `A` | Cajón de ajustes |
| `L` | Historial de temas |
| `I` | Acerca de Deck 90 y novedades de cada versión |
| `R` | Modo vidriera: los looks rotan solos |
| `E` | Estéreo de auto, con radio por internet |
| `F1`–`F5` | Looks de fábrica |
| `F6`–`F8` | Tus looks C1–C3 (`Shift` + `F6`–`F8` guarda lo que ves) |
| `H` | Esconder la consola |
| `F` | Pantalla completa |

## Pantalla en el celular

1. En Deck 90 abrí el cajón de ajustes (⚙) y tocá **CELULAR → ON**. Aparece un código QR.
2. Escanealo con la cámara del celular, que tiene que estar en el mismo WiFi que la PC.
3. Deslizá de costado (o tocá ◫) para cambiar de vista: todo, vúmetros, espectro FL 90s, espectrograma y casetera. ⛶ pone pantalla completa.
4. En el ⚙ del celular elegís su propia cara de vúmetro, casetera y sensibilidad (o que siga a la PC), un modo noche y una vibración corta en las teclas.

La primera vez Windows pregunta si Deck 90 puede usar la red: permitilo en redes **privadas**. Si el celular no se conecta, revisá que la red de la PC esté como *Privada*. Usa el puerto 9090.

## Sobre las mediciones

Los medidores se verificaron con señales de prueba generadas:

- Pico, VU y cresta son exactos.
- El LUFS sigue ITU‑R BS.1770 con los filtros K diseñados para la frecuencia de la placa de sonido. Los tonos dan dentro de 0,05 dB (997 Hz a −20 dBFS da −20,0; 2 kHz, −17,6; un solo canal, −23,0).
- El true peak encuentra los picos entre muestras: un tono de 12 kHz a −6 dBFS muestreado a 45° tiene un pico de muestra de −9,0 y da −6,0 dBTP.
- El LRA da 10,0 y 5,0 LU en los dos primeros casos de prueba de EBU Tech 3342.
- La correlación de fase se calcula muestra a muestra: mono da +1,00 e invertido −1,00.
- El BPM da exacto con golpes regulares a 97, 124 y 140. Los temas muy rápidos (más de ~160) pueden leerse a la mitad, como en casi todos los detectores.
- Se mide lo que el reproductor manda a la mezcla del sistema, así que el volumen del reproductor cambia las lecturas. Con **Spotless** el programa lee su volumen y lo descuenta; con otros reproductores, poné el volumen al 100 % y la normalización apagada.

## Preguntas frecuentes

**¿Es gratis?** Sí, gratis y de código abierto (licencia MIT).

**¿Necesito VB‑Cable, Voicemeeter o algún cable virtual?** No. En Windows Deck 90 escucha directamente la salida de audio de la PC.

**¿Funciona con Spotify, YouTube, Tidal, Deezer o Apple Music?** Sí, mide cualquier cosa que suene en la computadora. El tema que suena aparece si el reproductor se informa a Windows (Spotify, los navegadores y la mayoría lo hacen).

**¿Por qué el LUFS cambia si muevo el volumen del reproductor?** Porque mide lo que sale por la PC, después del volumen del reproductor. Para medir el master, poné el reproductor al 100 % y sin normalización (con Spotless lo descuenta solo).

**Windows dice "Windows protegió tu PC" al abrirlo.** Pasa con los programas nuevos que no compraron un certificado de firma. Tocá **Más información → Ejecutar de todas formas**. El código está entero acá, y cada versión se compila en los servidores de GitHub.

**¿Consume muchos recursos?** Desde la 7.2.0 usa más o menos la mitad que antes: lo que no se mueve se pinta una sola vez, y minimizado o en la bandeja no dibuja. Desde la 7.3.0, con el tema en pausa casi no gasta nada.

**¿Hay versión para Mac?** Por ahora no: Windows 10/11 y Linux de 64 bits.

**¿Cómo lo actualizo?** Solo: al arrancar y cada hora se fija si hay versión nueva y te ofrece instalarla con un clic.

## Compilar desde el código

Hace falta Node.js 18 o más nuevo.

```sh
npm install
npm start                  # lo abre en modo desarrollo (la primera vez baja Electron)
npm run package:win        # → dist/Deck-90-<versión>-win32-x64.zip
# el instalador, en Windows con Inno Setup 6:
# iscc /DAppVersion=<versión> installer\deck90.iss   → dist/Deck-90-<versión>-setup.exe
npm run package:linux      # → dist/Deck-90-<versión>-linux-x64.zip
node scripts/package.mjs bundle   # → dist/Deck-90-<versión>-app.bundle (el paquete de actualización)
```

`node scripts/check.mjs` compila todos los scripts. En GitHub, cada cambio se prueba en una máquina con Windows (el puente del tema que suena, el arranque del programa y el actualizador) antes de publicar una versión. Los detalles técnicos están en la [versión en inglés](README.en.md#build-from-source).

## ¿Ideas o problemas?

[Contá qué anda mal](https://github.com/djkollmax/deck-90/issues/new?template=problema.yml) o [proponé una idea](https://github.com/djkollmax/deck-90/issues/new?template=idea.yml): son dos formularios cortos en español. Si te gusta el proyecto, una ⭐ ayuda a que más gente lo encuentre.

## Créditos

- Hecho por **Damián Koll** y **[Claude](https://claude.ai)** (Anthropic). Damián tuvo la idea y el diseño, probó cada versión con música de verdad y decidió qué quedaba; Claude escribió el código.
- Pensado para y junto con [Spotless](https://github.com/nix-codes/spotless), de Nico (nix-codes).
- Corre sobre [Electron](https://www.electronjs.org/) (MIT).
- Datos del clima de [Open‑Meteo.com](https://open-meteo.com) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- Letras de los displays: [Barlow Condensed](https://github.com/jpt/barlow) de Jeremy Tribby y [Doto](https://github.com/oliverlalan/Doto) de Óliver Lalan, con [SIL Open Font License 1.1](https://openfontlicense.org/).

Los nombres de productos del proyecto son genéricos. Deck 90 no está afiliado a ningún fabricante de equipos ni de software.

## Licencia

[MIT](LICENSE) · [Novedades de cada versión](src/novedades.md) · [Changelog (English)](CHANGELOG.md)
