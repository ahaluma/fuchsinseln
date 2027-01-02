# Lernstufen

Jede Art von Aufgabe hat eine eigene Stufe. Ein Kind kann bei den Brücken weit sein und beim Spiegeln am Anfang stehen. Die Regeln stehen in `js/math.js`, die Aufgaben für Muster und Formen in `js/forms.js`, die der eigenen Inselspiele in `js/isletasks.js`, die Namen der Stufen in `js/i18n.js`.

Hier und im Elternbereich beginnen die Stufen bei 1. Im Code und im Spielstand beginnt die Zählung bei 0, Stufe 1 ist dort also `l: 0`.

## Wann es schwerer oder leichter wird

| Was passiert | Folge |
| --- | --- |
| Aufgabe ohne Fehlversuch und ohne gezeigte Lösung | Zählt für die nächste Stufe. Nötig sind 4 solche Aufgaben, ab 8 Jahren 3 |
| Ein Fehlversuch oder die Lösung wurde gezeigt | Die Stufe bleibt, der Zähler geht um eins zurück |
| Zwei oder mehr Fehlversuche | Eine Stufe leichter, der Zähler beginnt neu |
| Abbruch nach mindestens zwei Fehlversuchen | Eine Stufe leichter |
| Abbruch ohne oder nach einem Fehlversuch | Keine Folge |

Ohne Altersangabe gelten 4 Aufgaben. Die Lösung gilt als gezeigt, wenn die Hilfe länger als eine Sekunde den richtigen Handgriff vorgemacht hat.

## Wiederholen mit Abstand

Die Regeln stehen in `js/practice.js`.

- **Nichts gleich noch einmal:** Die letzten sechs Aufgaben jeder Art kommen nicht wieder. Gibt es auf einer Stufe zu wenige verschiedene, kommt die, die am längsten her ist.
- **Gelerntes kehrt zurück:** Hat ein Kind eine Stufe geschafft, kommt sie nach 2, 5 und 10 Tagen als einzelne Aufgabe wieder. Dazwischen liegen mindestens zwei gewöhnliche Aufgaben derselben Art.
- **Die eigene Stufe bleibt:** Eine Wiederholung zählt als gelöste Aufgabe und bringt einen Stern, ändert aber die Stufe nicht. Misslingt sie, beginnen die Tage neu.

## Startstufen nach Alter

Das Alter im Profil setzt die Startstufe für jede Aufgabe, die das Kind noch nicht gespielt hat. Ändern Eltern das Alter, bleiben erreichte Stufen gleich. Gelöstes und Geschenke bleiben erhalten. Die Stufen selbst stellt niemand von Hand ein, der Elternbereich zeigt sie nur an.

Diese Zuordnung ist eine Einschätzung und kein geprüfter Lehrplan.

| Aufgabe / Alter | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Brücken | 1 | 1 | 3 | 7 | 11 | 13 | 14 | 15 | 15 |
| Hüpfsteine | 1 | 1 | 3 | 5 | 7 | 9 | 10 | 11 | 12 |
| Waage | 1 | 1 | 3 | 5 | 8 | 10 | 12 | 14 | 16 |
| Zugbrücke | 1 | 1 | 3 | 5 | 7 | 9 | 10 | 11 | 12 |
| Zaubermaschine | 1 | 1 | 3 | 4 | 6 | 10 | 11 | 13 | 17 |
| Schmetterling | 1 | 1 | 2 | 4 | 5 | 6 | 7 | 9 | 10 |
| Trommel | 1 | 1 | 2 | 4 | 5 | 7 | 8 | 9 | 10 |
| Treppe | 1 | 1 | 3 | 6 | 7 | 9 | 10 | 11 | 12 |
| Muster | 1 | 1 | 2 | 4 | 5 | 6 | 7 | 8 | 8 |
| Formen | 1 | 1 | 2 | 3 | 5 | 6 | 7 | 8 | 8 |
| Garten | 1 | 1 | 3 | 5 | 8 | 9 | 11 | 12 | 12 |
| Tiere | 1 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 7 |
| Marktstand | – | – | 1 | 3 | 5 | 7 | 8 | 9 | 9 |
| Wasserwerk | – | – | – | 1 | 2 | 3 | 5 | 7 | 9 |
| Ballon und Taucher | – | – | – | 2 | 3 | 5 | 6 | 7 | 9 |
| Uhrenturm | – | – | 1 | 2 | 4 | 6 | 7 | 8 | 8 |
| Fischfang | – | – | 1 | 2 | 3 | 5 | 6 | 7 | 7 |
| Glücksbeutel | – | – | – | – | 1 | 2 | 4 | 5 | 6 |
| Sortieren | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Glühwürmchen | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Vogelbaum | 1 | 2 | 3 | 3 | 4 | 5 | 5 | 5 | 5 |
| Specht | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Mehr oder weniger | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Würfelhaus | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 4 | 5 |
| Ansichten | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 4 | 5 |
| Kaninchen füttern | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Stimmt das? | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Kartenpaare | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Gleiches Bild | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Kistenschiff | 1 | 1 | 1 | 2 | 3 | 5 | 5 | 5 | 5 |
| Große Zahlen | 1 | 1 | 1 | 1 | 2 | 3 | 4 | 5 | 5 |
| Schriftlich rechnen | 1 | 1 | 1 | 1 | 1 | 2 | 4 | 5 | 5 |
| Strandplan | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Brettertreppe | 1 | 2 | 3 | 4 | 5 | 5 | 5 | 5 | 5 |
| Der wievielte Frosch? | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Gleise nach Maß | 1 | 1 | 1 | 1 | 2 | 4 | 5 | 5 | 5 |
| Rundkurs | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 5 | 5 |
| Weg zum Eisladen | 1 | 2 | 3 | 3 | 4 | 5 | 5 | 5 | 5 |
| Eisbecher | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Perlen nehmen | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 5 | 5 |
| Zwei Würfel | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 5 | 5 |
| Dinge verwandeln | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 5 | 5 |
| Formen fangen | 1 | 2 | 3 | 3 | 4 | 5 | 5 | 5 | 5 |
| Falten | 1 | 1 | 2 | 3 | 3 | 4 | 5 | 5 | 5 |
| Krug | 1 | 1 | 1 | 1 | 2 | 3 | 4 | 5 | 5 |
| Gewichte | 1 | 1 | 1 | 1 | 2 | 3 | 4 | 5 | 5 |
| Umfüllen | 1 | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 5 |

Ohne Altersangabe beginnt eine neue Aufgabe etwas leichter als das, was das Kind bei anderen Aufgaben schon kann.

Brücke, Waage, Zugbrücke und Zaubermaschine enden mit Kommastufen. Kein Alter beginnt dort, sie sind Spielraum nach oben. Gerechnet wird in ganzen Zehnteln oder Hundertsteln (`unit`), damit nichts gerundet wird.

## Alle Stufen

Zuerst kommen die 18 Arten, die überall vorkommen. Ab [Sortieren](#sortieren-sort) folgen die 29 eigenen Spiele der Inseln. Jedes davon hat fünf Stufen, steigt und fällt nach denselben Regeln und wartet immer auf seiner Insel.

Die Wippe auf dem Spielplatz nutzt die Stufe der Waage.

### Brücken (`bridge`)

1. Längen bis 3 erkennen
2. Den passenden Stab bis 5 finden
3. Zwei Stäbe bis 5 zusammensetzen
4. Ergänzen bis 5
5. Den passenden Stab bis 10 finden
6. Zwei Stäbe bis 10 zusammensetzen
7. Ergänzen bis 10
8. Zehn und Einer bis 20
9. Ergänzen bis 20
10. Mit Zehnern bis 50
11. Mit Zehnern bis 100
12. Zehner und Einer bis 100
13. Ergänzen bis 100
14. Mit Fünfzigern bis 1000
15. Ergänzen bis 1000
16. Zehntel bis 1
17. Mit Zehnteln bis 10 ergänzen

### Hüpfsteine (`steps`)

1. Bis 5 weiterzählen
2. Fehlende Zahl bis 5
3. Fehlende Zahl bis 10
4. Rückwärts zählen bis 10
5. In Zweierschritten bis 10
6. Zwei fehlende Zahlen bis 20
7. In Zweierschritten bis 20
8. In Dreier- und Viererschritten bis 20
9. In Zehnerschritten bis 100
10. In Fünferschritten bis 100
11. Einmaleins-Schritte vor und zurück bis 100
12. Große Schritte bis 1000

### Waage (`gate`)

1. Gleich schwer bis 3
2. Gleich schwer bis 5
3. Zwei Gewichte zusammenzählen bis 5
4. Fehlendes Gewicht bis 5
5. Zwei Gewichte zusammenzählen bis 10
6. Fehlendes Gewicht bis 10
7. Beide Seiten ausgleichen bis 10
8. Zwei Gewichte zusammenzählen bis 20
9. Beide Seiten ausgleichen bis 20
10. Geheimnis-Kiste bis 20
11. Mit Zehnern ausgleichen bis 100
12. Zwei Gewichte zusammenzählen bis 100
13. Beide Seiten ausgleichen bis 100
14. Geheimnis-Kiste bis 100
15. Zwei gleiche Geheimnis-Kisten bis 100
16. Beide Seiten ausgleichen bis 1000
17. Gewichte mit Zehnteln
18. Geheimnis-Kiste mit Zehnteln

### Zugbrücke (`lift`)

1. Eins mehr bis 5
2. Eins mehr oder weniger bis 5
3. Zwei mehr oder weniger bis 5
4. Eins mehr oder weniger bis 10
5. Zwei oder drei mehr oder weniger bis 10
6. Unterschiede bis 10
7. Kleine Unterschiede bis 20
8. Große Unterschiede bis 20
9. Unterschiede mit Zehnern bis 100
10. Einer mehr oder weniger bis 100
11. Unterschiede bis 100
12. Unterschiede bis 1000
13. Unterschiede mit Zehnteln

### Zaubermaschine (`magic`)

Sie kommt erst, wenn das Kind mindestens 6 ist oder bei den Hüpfsteinen Stufe 5 erreicht hat, also sicher bis 10 vor und zurück zählt (`LATER` und `ready()` in `js/math.js`). Vorher wählt das Spiel überall eine andere Aufgabe.

1. Plus 1 bis 5
2. Minus 1 bis 5
3. Plus und minus 1 bis 10
4. Plus und minus 2 bis 10
5. Plus 10 bis 20
6. Plus und minus 3 bis 5, Zahlen bis 20
7. Verdoppeln bis 20
8. Halbieren bis 20
9. Plus und minus Zehner bis 100
10. Verdoppeln bis 100
11. Halbieren bis 100
12. Vierteln: zweimal halbieren bis 100
13. Regel erraten: plus, minus, verdoppeln, halbieren
14. Zwei Maschinen: plus 10, dann plus oder minus
15. Zwei Maschinen: verdoppeln, dann plus oder minus
16. Regel erraten: mal und geteilt bis 100
17. Zwei Maschinen: mal 10, dann plus oder minus bis 1000
18. Mal und geteilt durch 10 und 100, auch mit Komma

### Schmetterling (`wings`)

1. Zwei Farben spiegeln
2. Zwei Reihen spiegeln
3. Eine Ecke spiegeln
4. Zwei Reihen mit Ecken spiegeln
5. Drei Reihen spiegeln
6. Drei Reihen mit Ecken spiegeln
7. Großes Muster spiegeln
8. Von oben nach unten spiegeln
9. Zwei Spiegelachsen
10. Großes Muster mit zwei Spiegelachsen

### Trommel (`drum`)

1. Bis 3 Schläge zählen
2. Bis 5 Schläge zählen
3. Bis 5 ungleichmäßige Schläge zählen
4. Bis 8 Schläge zählen
5. Bis 10 ungleichmäßige Schläge zählen
6. Gleiche Gruppen nachtrommeln bis 9
7. Gleiche Gruppen: wie viele bis 16
8. Gleiche Gruppen: wie viele bis 25
9. Gleiche Gruppen: wie viele bis 36
10. Gleiche Gruppen: wie viele bis 56

### Treppe (`stairs`)

1. Eine Stufe bis 3
2. Eine Stufe bis 5
3. Zwei Stufen bis 5
4. Drei Stufen bis 5
5. Eine Stufe aus zwei Blöcken bis 5
6. Zwei Stufen bis 10
7. Eine Stufe aus zwei Blöcken bis 10
8. Treppen in Zweier- bis Viererschritten bis 20
9. Eine Stufe aus zwei Blöcken bis 20
10. Einmaleins-Treppen bis 45
11. Eine Stufe aus zwei Zehnerblöcken bis 100
12. Eine Stufe aus zwei Blöcken bis 100

Jeder Block, den das Spiel annimmt, lässt die Treppe lösbar. Aufgaben mit einer Sackgasse kommen nicht vor.

### Muster (`pattern`)

1. Zwei Bilder im Wechsel fortsetzen
2. Lücke in einem Wechsel füllen
3. Drei Bilder im Wechsel fortsetzen
4. Muster mit doppelten Bildern
5. Längere Muster aus zwei oder drei Bildern
6. Zwei Lücken im Muster
7. Muster aus vier Steinen mit zwei Lücken
8. Form und Farbe wechseln getrennt

Es gibt immer genau eine Lösung. Passt auch ein längeres Muster zu den sichtbaren Steinen und führt es zu einer anderen Antwort, kommt die Aufgabe nicht vor. Bis Stufe 7 gehören Form und Farbe fest zusammen, damit niemand nur nach der Farbe gehen muss.

### Formen (`shapes`)

1. Eine von zwei Formen erkennen
2. Eine von drei Formen erkennen
3. Ähnliche Formen unterscheiden
4. Gedrehte Formen erkennen
5. Eine Form aus zwei Teilen
6. Eine Form aus zwei Teilen mit Schrägen
7. Eine Form aus drei Teilen
8. Eine Form aus drei Teilen mit Schrägen

Loch und Steine haben denselben Maßstab. Auf Stufe 4 dreht sich der richtige Stein beim Einlegen von selbst.

### Garten (`garden`)

1. Bis 3 zählen
2. Bis 5 zählen
3. Bis 10 zählen, erst fünf, dann weiter
4. Bis 20 zählen in Fünferreihen
5. Verdoppeln bis 10: zwei gleiche Reihen
6. Gleiche Reihen bis 12
7. Gleiche Reihen bis 16
8. Einmaleins bis 25
9. Einmaleins bis 48
10. Einmaleins bis 90
11. Teilen: eine Seite ist vorgegeben
12. Rechtecke bis 144

Die ersten vier Stufen sind reines Zählen: Blume für Blume in Reihen zu fünf, die letzte Reihe darf kürzer sein. So ist 7 einfach 5 und 2. Rechtecke kommen erst ab Stufe 5, die Zahlen für Reihen und Spalten erst mit dem Einmaleins ab Stufe 8.

Auf kleinen Bildschirmen ist das Beet kleiner, damit jedes Feld gut zu treffen ist.

### Tiere (`animals`)

1. An 2 Tiere verteilen
2. An 2 oder 3 Tiere verteilen
3. An 3 oder 4 Tiere verteilen
4. Teilen bis 25
5. Teilen bis 90
6. Teilen mit Rest
7. Teilen großer Zahlen mit Rest

Ab Stufe 4 verteilt das Kind Runde für Runde eine Handvoll mit 1, 2, 5 oder 10 Kirschen an jedes Tier. Braucht es dafür sehr viele kleine Runden, zählt die Aufgabe nicht für den Aufstieg.

### Marktstand (`market`)

Er kommt erst, wenn das Kind mindestens 6 ist oder bei der Waage Stufe 5 erreicht hat (`LATER` in `js/math.js`).

1. Bis 10 bezahlen
2. Bis 20 bezahlen
3. Zwei Waren zusammen bis 20
4. Bis 100 bezahlen
5. Rückgeld bis 20
6. Rückgeld bis 100
7. Kleine Münzen bis zu einem Taler
8. Preise mit Komma
9. Zwei Kommapreise und Rückgeld
10. Preis mal Menge mit Komma

Jede Münze darf beliebig oft auf den Teller, höchstens zwölf passen darauf. Die kleinste Münze geht immer auf, deshalb gibt es keine Sackgasse. Wer mehr als drei Münzen mehr braucht als nötig, bekommt den Stern, die Aufgabe zählt aber nicht für den Aufstieg. Mit 12 Jahren beginnt das Kind auf Stufe 9 und hat noch eine Stufe vor sich.

### Wasserwerk (`water`)

Es kommt erst, wenn das Kind mindestens 7 ist oder im Garten Stufe 5 erreicht hat (`LATER` in `js/math.js`).

1. Die Hälfte füllen
2. Viertel füllen
3. Achtel füllen
4. Drittel, Fünftel und Sechstel füllen
5. Gleich viel in anderen Teilen, zum Beispiel 1/2 in einem Rohr aus acht Teilen
6. Drei Brüche vergleichen
7. Bis zum Ganzen auffüllen
8. Plus und minus mit gleichem Nenner
9. Plus und minus mit Halben, Vierteln und Achteln
10. Bruchteil einer Menge, zum Beispiel 3/4 von 20

Auf den ersten beiden Stufen steht neben dem Bruch ein Kreisbild. Auf Stufe 6 sind die beiden vollsten Fässer mindestens 8 Hundertstel auseinander, damit der Unterschied zu sehen ist. Ergebnisse über einem Ganzen kommen nicht vor. Mit 12 Jahren beginnt das Kind auf Stufe 9 und hat noch eine Stufe vor sich.

### Ballon und Taucher (`dive`)

Diese Aufgabe kommt erst, wenn das Kind mindestens 7 ist oder bei den Hüpfsteinen Stufe 7 erreicht hat (`LATER` in `js/math.js`).

1. Zahlen bis 10 finden
2. Zahlen bis 20 finden
3. Zahlen bis 100 finden, in Fünferschritten
4. Zahlen bis 1000 finden, in Fünfzigerschritten
5. Unter null: von −5 bis 5
6. Von −10 bis 10 steigen und sinken, zum Beispiel 3 − 7
7. Unterschied zwischen Höhe und Tiefe
8. In Zehnern von −100 bis 100
9. Zehntel zwischen 0 und 2
10. Zehntel von −2 bis 1

Der Zahlenstrahl hat höchstens 20 Schritte und nur wenige Beschriftungen. Das Ziel liegt nie auf einer beschrifteten Zahl, außer das Kind muss es erst ausrechnen. Auf Stufe 10 ist immer ein Ausschnitt mit zwei Ganzen zu sehen. Mit 12 Jahren beginnt das Kind auf Stufe 9 und hat noch eine Stufe vor sich.

### Uhrenturm (`clock`)

Er kommt erst, wenn das Kind mindestens 6 ist oder bei den Hüpfsteinen Stufe 6 erreicht hat (`LATER` in `js/math.js`).

1. Volle Stunden
2. Halbe Stunden
3. Viertelstunden
4. Fünf-Minuten-Schritte
5. Uhrzeiten bis 24 Uhr auf die Zeigeruhr übertragen
6. Ganze und halbe Stunden später
7. Minuten später in derselben Stunde
8. Minuten später über die volle Stunde hinaus
9. Dauer zwischen zwei Zeiten

Die Zeiger rasten auf jeder Stufe nur dort ein, wo ein Ziel liegen kann: zuerst auf vollen Stunden, dann auf halben, Vierteln und fünf Minuten. Beim Weiterdrehen über die Zwölf läuft der Stundenzeiger mit wie bei einer echten Uhr. Mit 12 Jahren beginnt das Kind auf Stufe 8 und hat noch eine Stufe vor sich.

### Fischfang (`chart`)

Er kommt erst, wenn das Kind mindestens 6 ist oder bei der Trommel Stufe 4 erreicht hat (`LATER` in `js/math.js`).

1. Zählen und Säulen bis 5 bauen
2. Zählen und Säulen bis 10 bauen
3. Unterschied zwischen zwei Säulen
4. Ein Kästchen für zwei Fische
5. Ein Kästchen für fünf oder zehn Fische
6. Fehlende Säule aus der Gesamtzahl
7. Säulen ausgleichen
8. Mittelwert mit fehlender Säule

Die Skala am Rand steht immer da, wenn ein Kästchen ein Fisch ist. Sonst erscheint sie nach einem Fehlversuch. Mit 12 Jahren beginnt das Kind auf Stufe 7 und hat noch eine Stufe vor sich.

### Glücksbeutel (`luck`)

Er kommt erst, wenn das Kind mindestens 8 ist oder im Wasserwerk Stufe 3 erreicht hat (`LATER` in `js/math.js`).

1. Sicher, möglich und unmöglich
2. Bessere Chance bei gleich vielen Kugeln
3. Bessere Chance bei verschieden vielen Kugeln
4. Einen fairen Beutel füllen
5. Alle Möglichkeiten finden
6. Chance als Bruch
7. Beutel passend zum Bruch füllen

Auf Stufe 3 liegen die meisten gesuchten Kugeln nie im besten Beutel, Zählen allein reicht also nicht. Auf den Stufen 4 und 7 ist jeder Beutel richtig, dessen Verhältnis stimmt. Mit 12 Jahren beginnt das Kind auf Stufe 6 und hat noch eine Stufe vor sich.

### Sortieren (`sort`)

Nur auf der Waldinsel. Ein Ding passt immer in genau einen Korb.

1. Nach Art, zwei Körbe
2. Nach Farbe, drei Körbe
3. Nach Form, die Farbe ist egal
4. Nach Größe
5. Nach Form und Farbe zugleich

### Glühwürmchen (`glance`)

Nur auf der Waldinsel. Die Glühwürmchen sind nur kurz zu sehen. Ein Tipp auf die Höhle zeigt sie noch einmal.

1. Bis 3 sehen, ohne zu zählen
2. Bis 5, anders angeordnet
3. Würfelbilder bis 6
4. Fünf und noch einige
5. Zehn und noch einige

### Vogelbaum (`birds`)

Nur auf der Waldinsel. Ein Tipp auf den Baum erzählt alles noch einmal.

1. Einer kommt dazu
2. Einer mehr oder weniger
3. Bis 9, hinter Blättern
4. Verdoppeln
5. Zwei Schritte bis 15

### Specht (`knock`)

Nur auf der Waldinsel. Ein Tipp auf den Specht lässt ihn noch einmal klopfen.

1. Bis 3 hören
2. Bis 5 hören
3. Bis 7 hören, mit Ziffern
4. Bis 10 hören
5. Zwei Gruppen zusammenzählen

### Mehr oder weniger (`more`)

Nur auf der Waldinsel. Auf Stufe 4 liegt eine Seite weiter auseinander, obwohl die Zahl gleich sein kann.

1. Deutlich mehr oder weniger
2. Nur einer Unterschied
3. Bis 9
4. Die Menge bleibt gleich, auch wenn sie anders liegt
5. Summen vergleichen

### Würfelhaus (`cubes`)

Nur auf der Bauinsel. Das Bild zeigt jedes Stockwerk in einer eigenen Farbe, sie zählt mit. Beim Zahlenplan ist die Farbe egal. Kein Turm ist im Bild verdeckt.

1. Kleines Haus nach Bild
2. Zwei Stockwerke nach Bild
3. Größeres Haus nach Bild
4. Nach Zahlenplan von oben
5. Größeres Haus nach Zahlenplan

### Ansichten (`views`)

Nur auf der Bauinsel. Der Fuchs steht dort, von wo das Haus zu sehen ist.

1. Kleines Haus von vorne
2. Größeres Haus, zwei Blickrichtungen
3. Haus auf neun Feldern
4. Einfarbig, auf neun Feldern
5. Einfarbig, mit ähnlichen Umrissen

### Kaninchen füttern (`feed`)

Nur auf der Igelinsel. Ab Stufe 4 sind die Kaninchen erst nach dem Haken zu sehen, vorher zählt die Zahl auf dem Schild.

1. Jedem Kaninchen eine Möhre, bis 3
2. Bis 6 zählen
3. Die Anzahl im Kopf behalten
4. Nach Ziffern von 4 bis 9
5. Ergänzen bis 10

### Stimmt das? (`check`)

Nur auf der Igelinsel. Der Igel hat schon Möhren geholt. Stimmt die Zahl, genügt der Haken, sonst ändert das Kind sie.

1. Prüfen bis 3, alles zu sehen
2. Prüfen bis 6, alles zu sehen
3. Die Anzahl im Kopf behalten
4. Mit einer Zahl auf dem Schild
5. Mit einer Rechnung auf dem Schild

### Kartenpaare (`memory`)

Nur auf der Igelinsel. Kind und Igel decken abwechselnd auf. Der Igel vergisst mit Absicht vieles. Leichter wird es, wenn das Kind oft nicht mehr weiß, wo eine schon gesehene Karte lag. Hat der Igel mehr Paare, zählt die Aufgabe nicht für die nächste Stufe.

1. Drei Bildpaare
2. Vier Bildpaare
3. Sechs Bildpaare
4. Zahlen und Punkte bis 6
5. Zahlen und Punkte bis 10

### Gleiches Bild (`pairs`)

Nur auf der Igelinsel. Drei Runden. Auf beiden Scheiben ist immer genau ein Bild gleich.

1. Drei Bilder je Scheibe
2. Vier Bilder je Scheibe
3. Fünf Bilder, gedreht
4. Sechs Bilder, gedreht
5. Sieben Bilder, gedreht

### Kistenschiff (`cargo`)

Nur auf der Kisteninsel. Zehn lose Kisten werden von selbst zu einer Palette. Ein Tipp auf die Ladung nimmt etwas zurück oder gibt es heraus.

1. Zehn Kisten bündeln, bis 16
2. Paletten und Kisten laden, bis 67
3. Zwei Ladungen ohne Übertrag
4. Zwei Ladungen mit Übertrag
5. Herausgeben und eine Palette öffnen

### Große Zahlen (`place`)

Nur auf der Kisteninsel. Beim Runden zeigt der Zahlenstrahl nach einem Fehlversuch die Nachbarn und die Stelle der Zahl.

1. Zehner und Einer
2. Bis 1 000, auch durcheinander
3. Bis 10 000, auch durcheinander
4. Bis zu einer Million
5. Auf Zehner, Hunderter und Tausender runden

### Schriftlich rechnen (`column`)

Nur auf der Kisteninsel. Das Kind tippt die Ziffern von den Einern an. Nach einem Fehlversuch bleiben die richtigen stehen. Kleine rote Ziffern merken sich den Übertrag.

1. Plus ohne Übertrag
2. Plus mit Übertrag
3. Minus mit Übertrag
4. Mal mit einer Ziffer
5. Plus und Minus bis zu einer Million

### Strandplan (`plan`)

Nur auf der Strandinsel. Das Kind zieht jedes Ding auf sein Feld oder tippt erst das Ding und dann das Feld an. Auf der letzten Stufe ist der Plan nur kurz zu sehen, ein Tipp darauf zeigt ihn noch einmal.

1. In einer Reihe
2. Vier Felder
3. Sechs Felder
4. Neun Felder
5. Neun Felder aus dem Kopf

### Brettertreppe (`order`)

Nur auf der Strandinsel. Das Kind tippt die Bretter der Reihe nach an. Gestrichelt ist zu sehen, ob die Treppe hinauf oder hinunter führt.

1. Drei Bretter
2. Vier Bretter
3. Fünf Bretter, auch von groß nach klein
4. Fünf ähnliche Bretter
5. Zahlen bis 20 ordnen

### Der wievielte Frosch? (`rank`)

Nur auf der Strandinsel. Gezählt wird ab der Fahne. Nach einem Fehlversuch zählt das Spiel vor, auf welchem Platz der angetippte Frosch sitzt. Im Hochformat sitzt eine lange Reihe schräg am Hang.

1. Bis zum Dritten, mit Bild
2. Bis zum Fünften, mit Bild
3. Mit Zahl, von links und rechts
4. Vom Vierten bis zum Achten
5. Bis zum Neunten in langer Reihe

### Gleise nach Maß (`track`)

Nur auf der Bahninsel. Am Maßband passt genau ein Stück. Ab Stufe 3 gibt es jedes Stück beliebig oft, und jede Zusammenstellung mit der richtigen Länge zählt. Ein Tipp auf die Strecke nimmt das letzte Stück zurück.

1. Am Maßband ablesen
2. Ablesen, wenn das Maßband nicht bei 0 beginnt
3. Meter und Zentimeter
4. Dezimeter und Kilometer umrechnen
5. Längen mit Komma

### Rundkurs (`loop`)

Nur auf der Bahninsel. Das Kind zieht ein Rechteck auf. Die Zahl der Schienen ist der Umfang, die gelben Felder sind die Fläche. Jedes passende Rechteck zählt. Ab Stufe 3 sieht das Kind seine eigenen Zahlen erst nach einem Fehlversuch.

1. Umfang 8 oder 10
2. Umfang 12 oder 14
3. Umfang und Fläche bis 9
4. Umfang und Fläche bis 16
5. Die größte Fläche bei gleichem Umfang

### Weg zum Eisladen (`route`)

Nur auf der Eisinsel. Auf den Stufen 1 und 2 ist jeder Pfeil gleich ein Schritt. Ab Stufe 3 legt das Kind erst alle Pfeile und tippt dann auf den Haken. Nach einem Fehler bleiben die richtigen Pfeile davor stehen. Jeder passende Weg zählt, auf Stufe 5 nur einer, der nicht länger als der kürzeste ist.

1. Schritt für Schritt auf kleinem Feld
2. Schritt für Schritt auf größerem Feld
3. Den ganzen Weg vorher planen, mit Löchern
4. Unterwegs eine Kugel einsammeln
5. Der kürzeste Weg mit zwei Kugeln

### Eisbecher (`scoop`)

Nur auf der Eisinsel. Gefüllt wird von unten nach oben. Auf Stufe 4 ist die Karte nur kurz zu sehen, ein Tipp darauf zeigt sie noch einmal. Auf Stufe 5 zählt nur, wie viele Kugeln es sind und wie viele von einer Sorte.

1. Zwei Kugeln nach Karte
2. Drei Kugeln nach Karte
3. Vier Kugeln nach Karte
4. Aus dem Kopf
5. Ein Teil und das Ganze in Zahlen

### Perlen nehmen (`nim`)

Nur auf der Krakeninsel. Kind und Krake nehmen abwechselnd Perlen, das Kind beginnt. Wer die letzte nimmt, gewinnt. Das Kind kann immer gewinnen. Nach einer verlorenen Runde liegen die Perlen in Gruppen, an denen sich der Trick entdecken lässt: dem Kraken immer volle Gruppen übrig lassen.

1. Eine oder zwei Perlen, der Krake spielt zufällig
2. Eine oder zwei Perlen, der Krake passt auf
3. Bis zu drei Perlen
4. Bis zu drei Perlen, lange Reihe
5. Bis zu vier Perlen, lange Reihe

### Zwei Würfel (`dice`)

Nur auf der Krakeninsel. Ein Tipp auf einen Würfel zeigt das nächste Auge. Leere Felder zeigen, wie viele Möglichkeiten noch fehlen. Rot 1 und Blau 3 ist etwas anderes als Rot 3 und Blau 1.

1. Alle Würfe mit Summe 3 oder 4
2. Alle Würfe mit Summe 5 oder 9
3. Alle Würfe mit Summe 6 oder 8
4. Alle Würfe mit Summe 7
5. Malaufgaben mit zwei Würfeln

### Dinge verwandeln (`turn`)

Nur auf der Spiegelinsel. Jede Maschine ändert Farbe, Form oder Größe. Das Kind sagt voraus, was herauskommt, ab Stufe 4 sucht es die fehlende Maschine.

1. Die Farbe ändert sich
2. Form oder Größe ändert sich
3. Zwei Maschinen hintereinander
4. Welche Maschine war es?
5. Zwei Maschinen, eine ist unbekannt

### Formen fangen (`corners`)

Nur auf der Spiegelinsel. Das Kind tippt alle passenden Formen an. Punkte zeigen, wie viele noch fehlen. An einer falsch getippten Form leuchten die Ecken auf.

1. Dieselbe Form finden
2. Gedrehte Formen finden
3. Formen mit 3 oder 4 Ecken
4. Formen mit 3 bis 6 Ecken
5. Formen mit rechtem Winkel

### Falten (`fold`)

Nur auf der Spiegelinsel. Das Kind tippt eine Linie an, und die Figur klappt dort um. Passen beide Hälften aufeinander, bleibt die Linie golden. Gesucht sind alle.

1. Die eine Faltlinie finden
2. Zwei Faltlinien finden
3. Drei Faltlinien im Dreieck
4. Vier Faltlinien im Quadrat
5. Fünf oder sechs Faltlinien

### Krug (`jug`)

Nur auf der Wasserinsel. Das Kind gießt Becher dazu, bis das Wasser genau am Strich steht. Ist es zu viel, kommt der letzte Becher zurück. Höchstens zwölf Becher passen hinein, die Rücktaste nimmt einen weg.

1. Ganze Liter
2. Ganze und halbe Liter
3. Liter und Milliliter
4. Viertel, halbe und drei viertel Liter
5. Liter mit Komma

### Gewichte (`weigh`)

Nur auf der Wasserinsel. Das Kind legt Gewichte auf, bis die Waage gerade steht. Sonst gilt dasselbe wie beim Krug.

1. Kilogramm bis 8
2. Zwei Säcke zusammen wiegen
3. Gramm
4. Kilogramm und Gramm
5. Kilogramm und Tonnen mit Komma

### Umfüllen (`pour`)

Nur auf der Wasserinsel. Zwei Krüge ohne Striche lassen sich füllen, leeren und umgießen, bis in einem genau die gesuchte Menge ist. Die Stufe nennt den kürzesten Weg, aber jeder Weg zählt. Wer sehr lange probiert, bekommt Hilfe.

1. Zwei Handgriffe
2. Vier Handgriffe
3. Sechs Handgriffe
4. Acht Handgriffe
5. Zehn Handgriffe
