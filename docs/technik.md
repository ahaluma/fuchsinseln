# Technik

Fuchsinseln ist eine statische Web-App ohne Abhängigkeiten und ohne Build-Schritt. Der Browser lädt die Dateien so, wie sie im Repo liegen.

## Überblick

```mermaid
flowchart LR
  main[main.js<br>Start, Eingabe, Bildschleife] --> world[world.js<br>Inselwelt]
  main --> parents[parents.js<br>Elternbereich]
  world --> book[book.js<br>Freundebuch]
  world --> space[space.js<br>Flug und Raumstation]
  space --> mars[mars.js<br>Mars]
  world --> atlas[atlas.js<br>Landkarte]
  world --> album[album.js<br>Postkarten]
  album --> post[post.js<br>Post der Freunde]
  world --> park[park.js, coaster.js<br>Spielplatz und Achterbahn]
  world --> sea[sea.js<br>Tauchfahrt und Unterwasserstation]
  space --> station[station.js<br>Schweben, Reparieren, Freund]
  sea --> station
  station --> tasks
  world --> tasks[tasks.js mit<br>puzzles, obstacles,<br>machines, jungle,<br>stairs, shapes, market, water, dive, clock, chart, luck]
  tasks --> isles[Eigene Inselspiele:<br>grove, hedge, shore, ice, mirror,<br>build, pier, rail, reef, lake]
  isles --> isletasks[isletasks.js<br>Aufgaben und Prüfer]
  world --> lands[lands.js<br>Inseln und Landschaften]
  world --> friends[friends.js<br>Tierfreunde]
  world --> next[next.js<br>Was ist als Nächstes dran?]
  station --> next
  world --> sites[sites.js<br>Beete, Teiche, Brunnen, Türme]
  station --> sites
  next --> math
  next --> practice
  tasks --> math[math.js, forms.js<br>Aufgaben und Stufen]
  tasks --> practice[practice.js<br>Wiederholen]
  tasks --> core[core.js<br>Szenen, Knöpfe, Geschenke]
  world --> core
  core --> art[art.js<br>Bilder]
  core --> audio[audio.js<br>Töne]
  core --> store[store.js<br>Spielstand]
  parents --> store
  parents --> i18n[i18n.js<br>Sprachen]
```

Das Bild zeigt die wichtigsten Verbindungen, nicht jeden Import. Was in welcher Datei steht, sagt die Tabelle im [README](../README.md).

## Grundbausteine

- **Zeichnen:** Alles im Spiel wird auf eine Zeichenfläche (Canvas 2D) gemalt. Bilder stehen als SVG im Code und werden beim Start einmal in Pixel umgerechnet. Nur der Elternbereich besteht aus HTML.
- **Schneller Start:** `index.html` nennt alle Dateien aus `js/` als `modulepreload`, damit der Browser sie gleichzeitig holt. Vor dem Startbild entstehen nur dessen Bilder (`loadTitle()` in `js/art.js`), alle anderen danach. Die Inselwelt öffnet sich erst, wenn sie fertig sind.
- **Szene:** Jeder Bildschirm ist eine Klasse, die von `Scene` in `js/core.js` erbt. `G.scene` ist die aktive Szene, `go()` wechselt sie mit einer runden Blende.
- **Spielzeit:** `scene.wait(ms)` wartet in Spielzeit. Nach einem Szenenwechsel läuft wartender Code nicht weiter.
- **Aufgabe:** Jede Aufgabe erbt von `Puzzle` in `js/puzzles.js`, Hindernisse von `Obstacle` in `js/obstacles.js`. `miss()` zählt einen Fehlversuch, `finish()` passt die Stufe an, speichert und zeigt das Geschenk.
- **Eigene Inselspiele:** Die meisten erben von `Stage` in `js/grove.js`: Fuchs links, Gastgeber rechts, dazwischen die Bühne. Darauf bauen `Pick` (drei Karten zur Auswahl) und `Dock` in `js/pier.js` (Tasten unten, Schild oben) auf. `cubes` und `track` erben direkt von `Obstacle`.
- **Eingabe sperren:** Mit `busy` nimmt eine Aufgabe keine Berührung an. Stimmt die Lösung, muss `busy` sofort gesetzt sein, noch vor dem ersten `wait()`.
- **Reine Logik:** `js/math.js`, `js/forms.js` und `js/isletasks.js` kennen weder Bild noch Ton. Der Zufall kommt als Parameter hinein, damit Tests ihn steuern können.
- **Wege:** Die Welt ist ein Netz aus Bereichen, verbunden durch gelöste Hindernisse. `travel()` in `js/world.js` sucht den kürzesten Weg und hält vor dem ersten offenen Hindernis. Auch die Brücken zwischen den Inseln gehören dazu, mit Rundwegen.
- **Töne:** Alle Töne entstehen mit WebAudio. Sie starten erst nach der ersten Berührung, weil Browser das verlangen.

## Offline-Betrieb

`sw.js` speichert beim ersten Besuch alle Dateien aus der Liste `FILES`. Danach kommen sie zuerst aus dem Speicher des Geräts.

- Ist eine neue Fassung geladen, startet das Spiel auf dem Startbild oder beim Zurückkehren von selbst neu (`js/main.js`). Mitten im Spiel oder im Elternbereich geschieht das nicht.
- Bei jeder Änderung an ausgelieferten Dateien muss `VERSION` in `sw.js` steigen. Sonst sehen Geräte die neue Version nie.
- Neue Dateien müssen in `FILES` stehen, sonst fehlen sie ohne Internet. Neue Dateien in `js/` brauchen außerdem eine Zeile `modulepreload` in `index.html`.
- Ein Gerät holt eine neue Version beim Öffnen im Hintergrund und zeigt sie erst beim nächsten Start.
- Der Offline-Betrieb braucht `https://` oder `localhost`.
- Safari kann Daten von Webseiten nach [7 Tagen ohne Nutzung](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) löschen. Auf dem iPhone und iPad gehört das Spiel deshalb auf den Home-Bildschirm.

## Entwickeln und testen

```sh
npm start   # http://localhost:8080
npm test    # Tests mit dem eingebauten Testlauf von Node
```

| Test | Prüft |
| --- | --- |
| `test/math.test.js` | Jede Aufgabe ist lösbar, die Treppe hat keine Sackgasse, Zahlenräume wachsen langsam, Stufen steigen und fallen richtig |
| `test/forms.test.js` | Muster und Formen haben genau eine Lösung, auch wenn man bei Mustern längere Regeln mitdenkt, Teile füllen das Loch genau |
| `test/market.test.js` | Jeder Einkauf geht auf, keine Münze führt in eine Sackgasse, Beträge haben das Komma der Sprache |
| `test/water.test.js` | Jeder Bruch lässt sich im Rohr genau füllen, bei Karten und Fässern ist genau eine Wahl richtig |
| `test/dive.test.js` | Jedes Ziel liegt auf einem Strich, Minus und Komma werden richtig geschrieben, Kommastufen rechnen ganzzahlig |
| `test/clock.test.js` | Jede Zeit lässt sich mit den Zeigern einstellen, Zeiten und Dauern werden richtig geschrieben |
| `test/chart.test.js` | Jedes Säulenbild lässt sich bauen, Unterschied, Gesamtzahl und Mittelwert stimmen |
| `test/isletasks.test.js` | Eigene Inselspiele: jede Aufgabe ist lösbar, genau eine Karte stimmt, kein Turm ist verdeckt |
| `test/post.test.js` | Höchstens eine Postkarte am Tag, Post wartet beliebig lange, auf der Landkarte überdeckt sich nichts |
| `test/luck.test.js` | Genau ein Beutel und eine Karte sind richtig, jeder Beutel lässt sich passend füllen |
| `test/space.test.js` | Rakete für jedes Kind, Reparaturen der Station, Spielstand vom Mars |
| `test/lands.test.js` | Inseln überdecken sich nicht, jeder Bereich, jedes Tier und jede Truhe ist erreichbar, kein Grundriss gleicht einem anderen |
| `test/next.test.js` | Jede Stelle stellt nur passende Aufgaben, und auf jeder Lieblingsinsel kommen trotzdem alle vor |
| `test/sites.test.js` | Bauwerke stehen ganz auf ihrer Insel und verdecken nichts |
| `test/park.test.js` | Geräte auf dem Spielplatz und Schienen der Achterbahn |
| `test/sea.test.js` | Unterwasserstation und ihr Spielstand |
| `test/friends.test.js` | Heimat, Andenken, Herzen und Besucher auf dem Spielplatz |
| `test/practice.test.js` | Aufgaben wiederholen sich nicht gleich, gelernte Stufen kehren nach 2, 5 und 10 Tagen zurück |
| `test/gifts.test.js` | Kein Geschenk kommt doppelt, Reihenfolge von Neuem, Wachsen und Seltenem, Kleidung |
| `test/stars.test.js` | Sternbilder haben zehn Sterne, Boote und Haus kommen zur richtigen Zeit |
| `test/store.test.js` | Alte Spielstände behalten ihren Fortschritt |
| `test/page.test.js` | Alle Dateien aus `js/` stehen in `index.html` und in `sw.js` |
| `test/way.test.js` | Zwischen allen Inseln gibt es einen Wasserweg ohne großen Umweg, höchstens 32 Inseln |
| `test/wild.test.js` | Freie Tiere bleiben in ihrem Bereich und laufen nicht über Schluchten |
| `test/clash.test.js` | Kein Zustand heißt wie eine Funktion für Eingabe oder Szene, aufgestellte Gegenstände stehen still |
| `test/audio.test.js` | Jeder Ton geht mit jeder Zahl, und ein Fehler beim Ton hält keine Aufgabe an |
| `test/i18n.test.js` | Alle Sprachen haben dieselben Texte, jede Stufe einen Namen und jede Aufgabe einen Ort |

Für Tests im Browser gibt es `fuchs` in der Konsole: `fuchs.step(2)` spielt zwei Sekunden vor und hält an, `fuchs.live()` lässt weiterlaufen, `fuchs.store` ist der Spielstand.

Die Tests im Repo prüfen Logik und Daten, nicht das Aussehen und nicht die Bedienung. Beides muss man im Browser und auf echten Geräten ansehen.

## Veröffentlichen

Adresse: <https://fuchsinseln.ahaluma.org>. `.github/workflows/deploy.yml` testet jeden Pull Request. Nach jeder Änderung an `main` stellt es das Spiel auf Cloudflare Workers (`wrangler.jsonc`), wenn die Tests bestehen. Was auf `main` landet, ist also kurz darauf im Live-Spiel.

- Unter Settings > Secrets and variables > Actions müssen `CLOUDFLARE_API_TOKEN` (Vorlage „Edit Cloudflare Workers“) und `CLOUDFLARE_ACCOUNT_ID` stehen.
- Die Adresse wird einmal in Cloudflare eingetragen: Worker `fuchsinseln` > Settings > Domains & Routes. Unter Settings > Build darf kein Repository verbunden sein.
- Eine neue Datei, die Besucher nicht sehen sollen, kommt in `.assetsignore`.
- Impressum und Datenschutzerklärung stehen auf ahaluma.org, einmal für alle Spiele. Das Vorschaubild für geteilte Links liegt im Repo `website`.
- `robots.txt`: Suche und KI-Antworten ja, Training von KI-Modellen nein.
- Die alte Adresse <https://ahaluma.github.io/fuchsinseln/> läuft weiter, bis GitHub Pages in den Einstellungen des Repos abgeschaltet ist. Spielstände gehören zur Adresse. Mit dem Sicherungscode im Elternbereich lassen sie sich zur neuen mitnehmen.

Vor dem Zusammenführen:

1. `npm test` läuft ohne Fehler.
2. `VERSION` in `sw.js` ist erhöht, neue Dateien stehen in `FILES`.
3. Ein alter Spielstand lädt noch.
4. Neue Texte gibt es in allen drei Sprachen.

Änderungen nur an `docs/`, `README.md` oder `test/` brauchen keine neue `VERSION`, weil Geräte diese Dateien nicht speichern.

## Erweitern

| Vorhaben | Wo |
| --- | --- |
| Neues Bauwerk | Eintrag in `AT` in `js/sites.js`, für eine neue Art auch `KIND`, `HIGH` und `DRAW` dort und eine Gruppe in `GROUPS` in `js/next.js` |
| Neues eigenes Inselspiel | Art in `ISLE`, `MAX` und `START` in `js/math.js`, Erzeuger und Prüfer in `js/isletasks.js`, Szene in `js/grove.js`, `js/build.js`, `js/hedge.js`, `js/pier.js`, `js/shore.js`, `js/rail.js`, `js/ice.js`, `js/reef.js`, `js/mirror.js` oder `js/lake.js`, Eintrag in `TASKS` in `js/tasks.js` und in `skills` in `js/store.js`, Platz in `js/sites.js`, Zeichen in `sign()` in `js/world.js`, Texte in `js/i18n.js` |
| Neuer Tierfreund | `FRIENDS` in `js/friends.js`, Bild in `PETS` und seine Zeichnung in `js/art.js` |
| Neues Fahrzeug, neue Hausstufe oder neues Sternbild | `BOATS`, `HOUSES` und `SHAPES` in `js/stars.js`, Fahrzeuge immer ans Ende, Zeichnungen in `FLEET` in `js/fleet.js` und `HOUSE` in `js/art.js`, Platzbedarf des Hauses in `ROOM` in `js/world.js`, Grenzen in `clean()` in `js/store.js` |
| Neue Kleidung | Stelle in `WEAR` und Platz in `GIFTS` in `js/gifts.js`, Zeichnung in `HAT` oder `ACC` in `js/art.js` |
| Eigene Prachtfassung | Zeichnung in `LUX` in `js/lux.js`. Ohne Eintrag steht der Gegenstand auf einer goldenen Bühne mit Lichterkette |
| Neues seltenes Geschenk | Name in `RARE` in `js/gifts.js`, Zeichnung in `RARE_ART` in `js/lux.js` |
| Neues Geschenk | Zeichnung in `DECO` und Platz in der Reihe `GIFTS` in `js/gifts.js`. Die Zeichnungen stehen in `js/art.js` |
| Neue wilde Tiere | Zeichnung in `WILD` in `js/wildart.js`, Herde in `HERDS` in `js/wild.js` |
| Neue Landschaft | Insel in `BASE`, Eintrag in `REGIONS`, Aussehen in `LOOKS`, alles in `js/lands.js`. Dazu ein Ort in `PLACES` in `js/world.js`, ein Symbol in `js/art.js` und eine Seite in `PAGE` in `js/book.js` |
| Neue Art von Aufgabe | Aufgabe mit `MAX` und `START` in `js/math.js`, Klasse nach dem Muster von `Obstacle`, Eintrag in `TASKS` in `js/tasks.js`, auf Wunsch eine Bedingung in `LATER` in `js/math.js`, Aussehen in `DRAW` und Zeichen in `sign()` in `js/world.js`, Anfangswert in `fresh()` in `js/store.js`, Texte in `js/i18n.js`, Test in `test/math.test.js` |
| Neues Teil einer Station | `PARTS` und Zeichnung in `js/space.js` oder `js/sea.js`, Feld in `clean()` in `js/store.js` |
| Neues Gerät auf dem Spielplatz | Eintrag in `RIDES` in `js/park.js` mit Platz, Dauer und Zeichnung |
| Neuer Hinweis für Eltern | `guideText` in `js/i18n.js`, in allen drei Sprachen |
| Neue Sprache | `LANGS` und Texte in `js/i18n.js`, die erlaubten Sprachen in `js/store.js` und ein eigenes Manifest |

Die Felder der Einträge stehen im [Datenmodell](datenmodell.md).
