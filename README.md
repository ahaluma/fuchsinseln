# Fuchsinseln: Mathe entdecken

Ein Mathe-Abenteuer für Kinder von etwa 4 bis 12 Jahren. Ein Fuchs erkundet eine offene Inselwelt. Das Kind baut Brücken, legt Blumenbeete an und verteilt Kirschen gerecht. Zwei Landschaften aus je fünf Inseln haben eigene Spiele: eine für Vorschulkinder ab der Waldinsel, eine für Grundschulkinder ab der Bauinsel. Im Spiel gibt es keinen erklärenden Text, keine Werbung, kein Konto und keine Uhr.

Im Internet: <https://fuchsinseln.ahaluma.org>

Das Spiel läuft im Browser auf Android, iPhone und iPad. Nach dem ersten Laden braucht es kein Internet. Der Spielstand bleibt auf dem Gerät.

## Starten

Das Spiel hat keine Abhängigkeiten und keinen Build-Schritt. Es braucht nur einen Webserver, der diesen Ordner ausliefert:

    npm start      # http://localhost:8080
    npm test       # prüft, dass jede Aufgabe lösbar ist

Der Offline-Betrieb funktioniert nur über `https://` oder `localhost`.

## Dokumentation

Konzept, Lernstufen, Datenmodell, UI- und UX-Leitfaden und Technik stehen in [docs](docs/README.md).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/main.js` | Start, Startbild, Eingabe und Bildschleife |
| `js/core.js` | Szenen, Knöpfe, Blende und der Ablauf nach einer gelösten Aufgabe |
| `js/store.js` | Spielstand laden, prüfen und speichern |
| `js/math.js` | Aufgaben, Stufen und Anpassung der Schwierigkeit |
| `js/practice.js` | Aufgaben nicht gleich wiederholen, gelernte Stufen nach einigen Tagen zurückholen |
| `js/next.js` | Wählt für jede Stelle aus den passenden Aufgaben die, die nach dem Lernstand als Nächstes dran ist |
| `js/sites.js` | Bauwerke an jedem Ort: Beete, Teiche mit Brücke, Brunnen und Türme, dazu die Plätze der eigenen Inselspiele |
| `js/isletasks.js` | Aufgaben und Prüfer der eigenen Spiele auf Wald-, Igel-, Strand-, Eis-, Spiegel-, Bau-, Kisten-, Bahn-, Kraken- und Wasserinsel |
| `js/grove.js` | Waldinsel: Sortieren, Glühwürmchen, Vogelbaum, Specht, Mehr oder weniger |
| `js/build.js` | Bauinsel: Würfelhaus und Ansichten |
| `js/hedge.js` | Igelinsel: Kaninchen füttern, Stimmt das?, Kartenpaare, Gleiches Bild |
| `js/pier.js` | Kisteninsel: Kistenschiff, Große Zahlen, Schriftlich rechnen |
| `js/shore.js` | Strandinsel: Strandplan, Brettertreppe, Der wievielte Frosch? |
| `js/rail.js` | Bahninsel: Gleise nach Maß, Rundkurs |
| `js/ice.js` | Eisinsel: Weg zum Eisladen, Eisbecher |
| `js/reef.js` | Krakeninsel: Perlen nehmen, Zwei Würfel |
| `js/mirror.js` | Spiegelinsel: Dinge verwandeln, Formen fangen, Falten |
| `js/lake.js` | Wasserinsel: Krug, Gewichte, Umfüllen |
| `js/blocks.js`, `js/pen.js` | Würfel im Schrägbild und kleine Zeichenhelfer |
| `js/tasks.js` | Startet jede Art von Aufgabe in der Kulisse eines Ortes |
| `js/puzzles.js` | Brücke, Garten, Tiere |
| `js/world.js` | Inselwelt, Wege, Schmücken |
| `js/obstacles.js` | Hüpfsteine (Zahlenreihen) und Felsentor mit Waage, dazu die Wippe auf dem Spielplatz |
| `js/machines.js` | Schnee: Zaubermaschine (verändert die Zahl eines Steins) und Zugbrücke (Höhen angleichen) |
| `js/jungle.js` | Regenwald: Schmetterlingsbrücke (spiegeln) und Trommel (Schläge zählen, Gruppen) |
| `js/stairs.js` | Treppe aus Blöcken, deren Länge genau zur Zahl passt |
| `js/market.js` | Marktstand: mit Talern bezahlen und Rückgeld geben |
| `js/water.js` | Wasserwerk: Brüche füllen, vergleichen und rechnen |
| `js/dive.js` | Ballon und Taucher: Zahlenstrahl mit negativen Zahlen und Zehnteln |
| `js/clock.js` | Uhrenturm: Zeiger stellen, später und Dauer |
| `js/chart.js` | Fischfang: Säulenbilder bauen, lesen und ausgleichen |
| `js/luck.js` | Glücksbeutel: Chancen vergleichen, Beutel füllen, Paare finden |
| `js/forms.js`, `js/shapes.js` | Aufgaben ohne Zahlen: Muster auf Hüpfsteinen und Formen, die ein Loch im Weg füllen |
| `js/friends.js` | Tierfreunde: Heimat, Wunsch, Andenken, Herzen und die Besucher auf dem Spielplatz |
| `js/gifts.js` | Reihenfolge der Geschenke, Wachsen, Seltenes und Kleidung |
| `js/lux.js` | Schönere und seltene Gegenstände als Zeichnung |
| `js/stars.js`, `js/sky.js` | Sterne, Sternbilder, Fahrzeuge und Hausstufen, dazu der Nachthimmel |
| `js/fleet.js`, `js/harbor.js` | Zeichnungen der Fahrzeuge, der Hafen und die Häuser zum Aussuchen |
| `js/station.js` | Gemeinsame Grundlage der beiden Stationen |
| `js/space.js` | Raketenflug und Raumstation |
| `js/mars.js` | Flug zum Mars und Mars |
| `js/way.js` | Wasserwege: Das Boot fährt um Inseln herum |
| `js/wild.js`, `js/wildart.js` | Wilde Tiere, die frei über ihre Insel laufen, und ihre Zeichnungen |
| `js/atlas.js` | Landkarte mit allen Orten |
| `js/post.js` | Welcher Freund an einem neuen Tag Post hat |
| `js/album.js` | Postkarten groß und im Album |
| `js/far.js` | Zeichnungen der fernen Länder |
| `js/sea.js` | Tauchfahrt und Unterwasserstation |
| `js/park.js` | Geräte auf dem Spielplatz |
| `js/track.js`, `js/coaster.js` | Schienen und Fahrt der Achterbahn mit den Ballons zum Zählen |
| `js/closet.js` | Kleiderschrank |
| `js/book.js` | Freundebuch |
| `js/lands.js` | Inseln, große Landschaften und Brückenketten als einstellbare Bausteine |
| `js/i18n.js` | Deutsch, Englisch, Nepali und die Ziffern १ २ ३ |
| `js/art.js`, `js/audio.js` | Bilder und Töne, alle im Code erzeugt |
| `js/parents.js` | Elternbereich mit Name und Alter je Kind, Lernstand und „Selbst spielen“ (Eltern-Symbol auf dem Startbild antippen, Malaufgabe lösen) |
| `sw.js` | Offline-Speicher. Bei jeder Änderung `VERSION` erhöhen |

## Neuer Tierfreund

Ein Tier ist ein Eintrag in `FRIENDS` in `js/friends.js` und ein Bild in `PETS` in `js/art.js`. Es bleibt auf seiner Insel, erscheint von selbst im Freundebuch und ab und zu auf dem Spielplatz.

## Neue große Landschaft

Eine Landschaft wie die Wüste ist eine Insel in `BASE` und ein Eintrag in `REGIONS` in `js/lands.js`. Schluchten (`rivers`) und Felswände (`walls`) teilen die Insel in Bereiche. Dazwischen liegen Hindernisse: `bridge`, `steps` (Hüpfsteine), `pattern` (Hüpfsteine mit Mustern), `gate` (Felsentor mit Waage), `lift` (Zugbrücke), `magic` (Zaubermaschine), `wings` (Schmetterling), `drum` (Trommel), `stairs` (Treppe) oder `shapes` (Loch im Weg). Felsentor, Treppe und Loch im Weg stehen an einer Felswand, alle anderen in einer Schlucht. Aussehen und Kulisse stehen in `LOOKS`. `npm test` prüft, dass jeder Bereich und jede Kiste erreichbar ist.

## Neue Brückenkette

Eine Brückenkette aus kleinen Inseln ist ein Eintrag in `LANDS` in `js/lands.js`. Sie kann von jeder Insel ausgehen, die das Boot erreicht:

    { id: 'k', start: 'i3', look: 'schnee', reward: 'tent', path: [{ x: 400, y: 80 }, { x: 800, y: -40 }] }

`x` und `y` sind Abstände zur Startinsel. Verschiebt sich die Startinsel, wandert die ganze Landschaft mit. Mit `more` kommen Brücken für Rundwege dazu, zum Beispiel `more: [['k2', 'i3', 'p-k1']]`. Die Brückeninseln heißen wie ihre Brücke mit `p-` davor. Die `id` darf noch nicht vergeben sein, siehe [Namen im Spielstand](docs/datenmodell.md#namen-im-spielstand). Ein neues Aussehen kommt in `LOOKS`. `npm test` prüft, dass sich nichts überdeckt und jede Brücke eine brauchbare Länge hat.

## Neues Inselspiel

Die Spiele der zehn Inseln stehen in `ISLE` in `js/math.js`, ihre Aufgaben und Prüfer in `js/isletasks.js`. Welche Dateien ein neues Spiel braucht, steht unter [Erweitern](docs/technik.md#erweitern).
