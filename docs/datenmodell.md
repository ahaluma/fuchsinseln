# Datenmodell

Es gibt zwei Arten von Daten: den **Spielstand**, der sich beim Spielen ändert, und die **Spielwelt**, die fest im Code steht. Das Spiel hat keinen Server und keine Datenbank.

```mermaid
erDiagram
  STORE ||--|{ SLOT : "slots (genau 3)"
  SLOT ||--|{ SKILL : "skills (je Aufgabe)"
  SLOT ||--o{ HOME_ITEM : "home"
  SLOT }o--o{ OBSTACLE : "bridges"
  SLOT }o--o{ FRIEND : "friends, hearts, met, wish"
  SLOT }o--o{ CHEST : "chests"
  ISLE ||--o| REGION : "isle"
  ISLE ||--o{ LAND : "start"
  REGION ||--|{ OBSTACLE : "obstacles"
  REGION ||--o{ CHEST : "chests"
  LAND ||--|{ OBSTACLE : "path"
  ISLE ||--o{ FRIEND : "at"
```

## Spielstand

Der ganze Spielstand liegt als ein JSON-Objekt in `localStorage` unter dem Schlüssel `fuchsinseln.v1`. Er wird in `js/store.js` angelegt, geladen, geprüft und gespeichert.

### Gerät (`store`)

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `sound` | boolean | Ton an oder aus |
| `lang` | `'de'`, `'en'`, `'ne'` oder `null` | Gewählte Sprache. `null` folgt der Sprache des Geräts, sonst Englisch |
| `digits` | `'latin'`, `'deva'` oder `null` | 1 2 3 oder १ २ ३. `null` folgt der Sprache |
| `slots` | Liste mit genau 3 Einträgen | Spielstände der Kinder |

### Kind (`slots[i]`)

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `name` | Text, höchstens 14 Zeichen | Name im Profil, darf leer sein |
| `age` | 4 bis 12 oder `null` | Alter im Profil |
| `played` | boolean | Wurde dieser Platz schon gespielt? |
| `look` | `{ scarf, hat, eyes, neck, feet }` | Kleidung je Stelle oder `null`, geprüft in `cleanLook()`. `scarf` ist die Farbe des zuletzt getragenen Schals, 0 bis 4 |
| `skills` | Objekt | Stand je Aufgabe, siehe unten |
| `practice` | `{ [Aufgabe]: { recent, learned, run } }` | Für das Wiederholen, siehe `js/practice.js`. `recent`: Kennzeichen der letzten sechs Aufgaben. `learned`: je geschaffter Stufe `[Tag, Zahl der Wiederholungen]`. `run`: Aufgaben seit der letzten Wiederholung |
| `bridges` | `{ [id]: Ergebnis }` | Gelöste Hindernisse aller Arten. Bei Brücken die Längen der Stäbe, zum Beispiel `[4, 3]`, sonst `true` |
| `made` | `{ [id]: Art }` | Mit welcher Aufgabe ein Hindernis gelöst wurde, davon hängt sein Aussehen ab. Fehlt der Eintrag, gilt `by` |
| `jobs` | `{ [id]: { k, at, n } }` | Aufgaben, die gerade warten: Art, Ort und Summe gelöster Aufgaben bei der Auswahl, siehe `js/next.js` |
| `at` | Ort oder `null` | Wo das Kind zuletzt war. Beim Wechsel wird neu ausgewählt |
| `trail` | Liste, höchstens 36 | Arten der zuletzt gelösten Aufgaben |
| `asked` | `{ ask0, ask1 }` | Summe gelöster Aufgaben, als ein Tier auf dem Spielplatz zuletzt Hilfe bekam |
| `broken` | id oder `null` | Hindernis, das gerade repariert werden muss |
| `lastBroken` | id oder `null` | Zuletzt kaputtes Hindernis, damit nicht zweimal dasselbe dran ist |
| `brokeAt` | Zahl | Summe aller gelösten Aufgaben, als zuletzt etwas kaputtging |
| `beds` | `{ d0 … d5: [Reihen, Spalten, Zahl] }` | Angelegte Beete im Blumengarten. Die Zahl der Blumen steht nur dabei, wenn die letzte Reihe kürzer sein kann |
| `chests` | `{ [id]: true }` | Geöffnete Truhen und Fässer |
| `friends` | Liste von Tiernamen | Tiere, die schon Freunde sind |
| `hearts` | `{ [Tier]: 1 bis 5 }` | Herzen im Freundebuch |
| `met` | `{ [Tier]: Zahl }` | Summe aller gelösten Aufgaben beim letzten Besuch |
| `wish` | `{ [Tier]: Zahl }` | Ab dieser Summe hat das Tier wieder einen Wunsch |
| `post` | `{ day, from, got }` | Postkarten, siehe `js/post.js`. `day`: Tag der letzten Karte, `from`: Tier, bei dem gerade Post wartet, oder `null`, `got`: Zahl der Karten je Tier, 1 bis 3 |
| `sea` | `{ seen, door, crane }` | Unterwasserstation, aufgebaut wie `space` |
| `coaster` | Zahl oder `null` | Summe gelöster Aufgaben bei der letzten Reparatur der Achterbahn, `null` vor der ersten |
| `space` | `{ seen, panel, tower }` | Raumstation: `seen` ist 1 nach dem ersten Besuch, `panel` und `tower` merken sich die Summe gelöster Aufgaben bei der letzten Reparatur |
| `mars` | `{ seen, rover, dome, dish }` | Mars, gleich aufgebaut wie `space` |
| `castle` | `{ seen, spring, lamp, chime }` | Früheres Steinschloss. Wird nicht mehr benutzt, bleibt aber in alten Spielständen erhalten |
| `pad` | wahr oder falsch | Wahr, sobald die Rakete einmal auf der Heimatinsel aufgestellt wurde. `bag.rocket` hat jedes Kind von Anfang an |
| `bag` | `{ [Sache]: 1 }` | Alle erhaltenen Geschenke, auch die aufgestellten. Jede Sache gibt es nur einmal |
| `home` | Liste aus `{ k, x, y }` | Aufgestellte Sachen, jede höchstens einmal, Abstand zur Mitte der Heimatinsel |
| `gifts` | Zahl | Wie oft ein Geschenk nach einer Aufgabe ausgesucht wurde, siehe `pick()` in `js/gifts.js` |
| `grown` | `{ [Sache]: 2 bis 10 }` | Wie oft ein Gegenstand verdient wurde. Fehlt der Eintrag, ist es einmal |
| `grew` | `true` oder `false` | Ob zuletzt ein Gegenstand gewachsen ist. Danach kommt etwas Neues |
| `since` | 0 bis 5 | Geschenke seit dem letzten goldenen Paket |
| `boats` | 1 bis 16 | Wie viele Fahrzeuge das Kind schon hat, das erste Boot mitgezählt |
| `boat` | 0 bis 15 | Fahrzeug, mit dem der Fuchs fährt, Platz in `BOATS` in `js/stars.js` |
| `house` | 0 bis 5 | Höchste Stufe des Hauses, die das Kind schon gesehen hat |
| `hut` | Zahl unter `house` oder `null` | Ausgesuchtes kleineres Haus. `null` bedeutet das größte |
| `pos` | `{ x, y }` oder `null` | Letzter Standort. `null` bedeutet vor dem Haus |
| `map` | 12 | Fassung der Weltkarte |
| `steps` | 4 | Fassung der Stufen |
| `guests` | Objekt | Altes Feld aus der ersten Version, wird nicht mehr benutzt |

### Gast

Spielen Eltern selbst, legt `guest()` in `js/store.js` einen Stand nach dem Alter im gewählten Profil an. Er steht nicht in `slots`, wird also nie gespeichert und ist nach dem Verlassen weg.

### Stand je Aufgabe (`skills[kind]`)

`kind` ist `bridge`, `garden`, `animals`, `steps`, `gate`, `lift`, `magic`, `wings`, `drum`, `stairs`, `pattern`, `shapes`, `market`, `water`, `dive`, `clock`, `chart` oder `luck`. Dazu kommen die eigenen Inselspiele aus `ISLE` in `js/math.js`:

| Insel | `kind` |
| --- | --- |
| Waldinsel | `sort`, `glance`, `birds`, `knock`, `more` |
| Igelinsel | `feed`, `check`, `memory`, `pairs` |
| Strandinsel | `plan`, `order`, `rank` |
| Eisinsel | `route`, `scoop` |
| Spiegelinsel | `turn`, `corners`, `fold` |
| Bauinsel | `cubes`, `views` |
| Kisteninsel | `cargo`, `place`, `column` |
| Bahninsel | `track`, `loop` |
| Krakeninsel | `nim`, `dice` |
| Wasserinsel | `jug`, `weigh`, `pour` |

Eigene Inselspiele stehen nie in `jobs`, `made` oder `trail`, weil sie immer warten und nicht beeinflussen, was anderswo dran ist.

| Feld | Bedeutung |
| --- | --- |
| `l` | Stufe, beginnt bei 0 |
| `streak` | Aufgaben ohne Fehlversuch seit der letzten Stufe |
| `solved` | Alle gelösten Aufgaben |
| `clean` | Davon ohne Fehlversuch und ohne gezeigte Lösung |
| `quit` | Abbrüche nach mindestens zwei Fehlversuchen. In alten Spielständen steht hier auch mindestens 1, wenn Eltern eine Stufe von Hand gewählt haben |

### Beispiel

```json
{
  "sound": true, "lang": null, "digits": null,
  "slots": [{
    "name": "Mia", "age": 6, "played": true,
    "look": { "scarf": 0, "hat": "party", "eyes": null, "neck": "scarf0", "feet": null },
    "skills": { "bridge": { "l": 2, "streak": 1, "solved": 5, "clean": 4, "quit": 0 } },
    "bridges": { "b1": [3], "n0": true }, "broken": null,
    "friends": ["penguin"], "hearts": { "penguin": 1 },
    "bag": { "snowpine": 1, "sunflower": 1, "party": 1 },
    "home": [{ "k": "sunflower", "x": 120, "y": 80 }]
  }]
}
```

Das Beispiel ist gekürzt. Fehlende Felder ergänzt das Spiel beim Laden.

### Laden und Umstellen

`apply()` nimmt nur ein Objekt mit einer Liste `slots` an. `clean()` prüft danach jeden Platz: Fehlende oder falsche Felder bekommen den Anfangswert, unbekannte fallen weg.

| Erkennung | Was passiert |
| --- | --- |
| Eine Aufgabe fehlt in `skills` | Sie beginnt auf der Stufe, die zum Alter passt, ohne Alter auf 0 |
| `map` ist nicht 12 | `pos` wird geleert, weil Inseln oder Felswände anders liegen. War `map` auch nicht 7 bis 11, wird dazu `broken` geleert |
| `steps` ist nicht 2, 3 oder 4 | Die alte Brückenstufe wird umgerechnet. Bis 6 Jahre beginnt sie neu nach Alter |
| `steps` ist nicht 3 oder 4 | Die Stufen von Waage und Zaubermaschine werden auf die Zählung mit den neuen Stufen umgerechnet |
| `steps` ist nicht 4 | Die Stufe des Gartens wird mit `olderGarden()` umgerechnet. Wer bei gleichen Reihen war, beginnt etwas früher. Ein noch nicht gespielter Garten beginnt nach Alter |
| Kamel, Drache, Einhorn oder Dino in `bag`, `home` oder `grown` | `noPets()` setzt Wunderlampe, Kaugummiautomat, Kristalle oder Vulkan an dieselbe Stelle, denn Tiere sind keine Geschenke |

**Regeln für Änderungen**

- Der Schlüssel `fuchsinseln.v1` und bestehende ids bleiben, sonst verlieren Kinder ihren Fortschritt.
- Ein neues Feld kommt mit Anfangswert in `fresh()`. Alte Spielstände bekommen es dann von selbst.
- Verschieben sich Inseln, wird die Zahl bei `map` in `fresh()` und `clean()` erhöht.
- Doppelte Gegenstände aus Ständen vor Version 17 tauscht `unique()` in `js/gifts.js` beim Laden gegen Sachen, die noch fehlen. Aufgestellte Sachen behalten ihren Platz. Fehlt nichts mehr, fällt das Doppelte weg.
- Sterne werden nicht gespeichert, sie sind die Summe aller `solved`. Alte Stände haben dadurch sofort Sterne. Fahrzeuge und Hausstufen holt das Spiel am Steg und zu Hause nach.
- Zu jeder Umstellung gehört ein Test in `test/store.test.js`.

### Sicherungscode

Eltern können alle drei Plätze übertragen. Der Code ist der Spielstand als JSON, in UTF-8 und Base64. Er ist nicht verschlüsselt und enthält Name und Alter.

## Spielwelt

### Inseln (`BASE` in `js/lands.js`)

| Feld | Bedeutung |
| --- | --- |
| `id` | Fester Name der Insel |
| `x`, `y`, `rx`, `ry` | Mitte und Halbmesser. Die Welt ist 8700 × 4400 groß |
| `top`, `rim`, `wall` | Farben von Boden, Rand und Seite |
| `trees`, `small`, `n` | Pflanzen und ihre Zahl |

### Große Landschaften (`REGIONS` in `js/lands.js`)

| Feld | Bedeutung |
| --- | --- |
| `id` | Kürzel, Anfang der Namen im Spielstand: `w` Wüste, `n` Schnee, `r` Regenwald, `j` Dinosaurierinsel, `a` Australien, `s` Savanne, `h` Nepal |
| `isle` | Insel aus `BASE` |
| `look` | Aussehen aus `LOOKS` |
| `landing` | Seite, an der das Boot anlegt, `west` oder `east` |
| `rivers` | Einschnitte: `path`, eine Linie aus Punkten, oder `ring` `[x, y, rx, ry]`, ein Graben rundherum |
| `walls` | Felswände: waagerecht durch den Punkt `[x, y]`, bis zum nächsten Einschnitt oder Ufer |
| `obstacles` | `{ id, by, river, y, near }` in einem Einschnitt oder `{ id, by, wall, x }` an einer Wand. `near` wählt die Stelle, wenn der Einschnitt die Höhe mehrmals kreuzt |
| `chests` | Truhen mit `id`, `x`, `y` und auf Wunsch festem `gift` |

Die Bereiche einer Insel berechnet `region()` aus dem, was Einschnitte und Wände trennen. Sie stehen nicht im Spielstand und dürfen sich ändern, die `id` eines Hindernisses nicht. `x` zählt vom Anleger ins Landesinnere, alle Maße gehen von der Inselmitte aus.

`by` ist die Art der Aufgabe, die dort zu Hause ist. Welche wirklich wartet, wählt `kindAt()` in `js/next.js` aus der Gruppe der Stelle (`GROUPS`): `river` für Einschnitte, `wall` für Felswände. Möglich sind `bridge`, `steps`, `gate`, `lift`, `magic`, `wings`, `drum`, `stairs`, `pattern` oder `shapes`. `gate`, `stairs` und `shapes` stehen an einer Wand, die anderen in einem Einschnitt. Eine andere Aufgabe übernimmt ihr eigenes Aussehen nur, wenn sie zur selben Gruppe gehört. Zwischen den Inseln der Brückenketten (`span`) kommen nur `bridge` und `lift` vor.

### Brückenketten (`LANDS` in `js/lands.js`)

| Feld | Bedeutung |
| --- | --- |
| `id`, `first` | Zusammen der Name der ersten Brücke, zum Beispiel `b1` |
| `start` | Insel, von der die Kette ausgeht |
| `look` | Aussehen aus `LOOKS` |
| `path` | Inseln der Reihe nach, als Abstand zur Startinsel, auf Wunsch mit Größe, Farben und Pflanzen wie in `BASE`. Jede heißt wie ihre Brücke mit `p-` davor, zum Beispiel `p-b1` |
| `reward` | Geschenk für die letzte Brücke |
| `more` | Zusätzliche Brücken zwischen diesen Inseln, je `[Name, Anfang, Ende]` |

Die Inseln der beiden Insellandschaften:

| Landschaft | Inseln | Zusätzliche Brücken |
| --- | --- | --- |
| Vorschule, `start: 'wood'` | `wood` Waldinsel, `p-b1` Igelinsel, `p-b2` Strandinsel, `p-b3` Eisinsel, `p-b4` Spiegelinsel | `b10` Igel und Spiegel, `b11` Strand und Spiegel, `b12` Wald und Spiegel |
| Grundschule, `start: 'lern'` | `lern` Bauinsel, `p-b6` Kisteninsel, `p-b7` Bahninsel, `p-b8` Krakeninsel, `p-b9` Wasserinsel | `b13` Kisten und Kraken, `b14` Bahn und Wasser |

### Tierfreunde (`FRIENDS` in `js/friends.js`)

| Feld | Bedeutung |
| --- | --- |
| `k` | Name des Tieres, Bild in `PETS` in `js/art.js`. `FOLK` sind alle Tiere und der Roboter |
| `at`, `x`, `y` | Insel und Abstand zu ihrer Mitte |
| `place` | Ort in Navigation und Freundebuch. Der Roboter hat `space`, der Krake `sea`, beide haben keine Insel in `at` |
| `by` | Art der Aufgabe, die bei diesem Tier zu Hause ist, aus der Gruppe `pal` |
| `gift` | Andenken für die erste Hilfe |
| `always` | Hat schon nach drei weiteren Aufgaben wieder einen Wunsch, gilt für die drei Tiere der Tierbucht |

Nach einem erfüllten Wunsch hat ein Freund nach vier weiteren gelösten Aufgaben wieder einen.

### Bauwerke (`SITES` in `js/sites.js`)

| Feld | Bedeutung |
| --- | --- |
| `place`, `at` | Ort in der Navigation und Insel |
| `set` | `bed`, `pond`, `well`, `tower` oder ein eigenes Inselspiel (`ISLE` in `js/math.js`): Aussehen und Gruppe der Aufgaben aus `GROUPS` in `js/next.js` |
| `x`, `y` | Abstand zur Inselmitte |
| `id` | Insel und Bauwerk, zum Beispiel `bay-well`. Steht nur unter `jobs` im Spielstand, solange dort eine Aufgabe wartet |

`live()` in `js/next.js` entscheidet, welche Bauwerke gerade rufen. Die Stationen nennen ihre Bauwerke in `sites`.

### Namen im Spielstand

| Muster | Gehört zu |
| --- | --- |
| `b0` | Die einzelne Brücke an der Heimatinsel |
| `b1` bis `b4` | Brücken ab der Waldinsel |
| `b6` bis `b9` | Brücken ab der Bauinsel. `b5` verband früher beide Teile und bleibt frei |
| `b10` bis `b12` | Zusätzliche Brücken ab der Waldinsel, für Rundwege |
| `b13`, `b14` | Zusätzliche Brücken ab der Bauinsel, für Rundwege |
| `w0` bis `w6` | Hindernisse in der Wüste |
| `n0` bis `n7` | Hindernisse im Schnee |
| `r0` bis `r7` | Hindernisse im Regenwald |
| `j0` bis `j7` | Hindernisse auf der Dinosaurierinsel |
| `a0` bis `a6` | Hindernisse in Australien |
| `s0` bis `s7` | Hindernisse in der Savanne |
| `h0` bis `h7` | Hindernisse in Nepal |
| `d0` bis `d5` | Beete |
| `c0` bis `c4`, `f0` bis `f4` | Truhen auf kleinen Inseln, Fässer im Meer |
| `w-c0`, `n-c0`, `n-c1`, `r-c0`, `r-c1` | Truhen in den großen Landschaften |

Von den Truhen und Fässern gibt es nur noch fünf, `NO_GIFT` in `js/world.js` und die Einträge `chests` legen fest, welche. Die übrigen Namen stehen noch in alten Spielständen.

Neue Namen dürfen keinen dieser Namen wiederverwenden. Der Anfang `s` ist doppelt belegt: So hießen die Brücken der früheren Schneeinseln, heute gehört er zur Savanne. In sehr alten Spielständen können dort deshalb einzelne Hindernisse schon gelöst sein.

### Raumstation (`js/space.js`)

| Name | Bedeutung |
| --- | --- |
| `PARTS` | Teile der Station und ihre Aufgabe: `panel` mit `shapes`, `tower` mit `stairs`, je mit ihrer Gruppe aus `js/next.js` |
| `AGAIN` | Nach so vielen gelösten Aufgaben braucht ein Teil wieder Hilfe, derzeit 6. Steht in `js/station.js` und gilt für alle drei Stationen |
| `canFly()` | Fliegen geht nur mit `rocket` in `bag` |

### Mars (`js/mars.js`)

| Name | Bedeutung |
| --- | --- |
| `PARTS` | Teile und ihre Aufgabe: `rover` mit `steps`, `dome` mit `garden`, `dish` mit `wings`, je mit ihrer Gruppe aus `js/next.js` |

### Unterwasserstation (`js/sea.js`)

| Name | Bedeutung |
| --- | --- |
| `PARTS` | Teile der Station und ihre Aufgabe: `door` mit `gate`, `crane` mit `lift`, je mit ihrer Gruppe aus `js/next.js` |

### Spielplatz (`js/park.js`)

| Name | Bedeutung |
| --- | --- |
| `RIDES` | Geräte mit Platz, Tippfläche, Dauer und Zeichnung |
| `AGAIN` | Nach so vielen gelösten Aufgaben fehlt der Achterbahn wieder ein Stück Schiene, derzeit 8 |
| `GREEN` | Bäume und Blumen auf der Insel |

## Datenschutz

- Name, Alter und Fortschritt bleiben auf dem Gerät. Das Spiel schickt sie nirgendwohin.
- Es gibt kein Konto, keine Werbung, keine Statistik und keine fremden Skripte oder Schriften.
- Beim Laden des Spiels sieht der Webserver wie bei jeder Webseite die Anfrage, hier Cloudflare.
- Eltern können jeden Platz einzeln löschen.
