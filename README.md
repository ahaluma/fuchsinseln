# Fuchsinseln

Ein Mathe-Abenteuer für Kinder von etwa 5 bis 12 Jahren. Ein Fuchs erkundet eine offene Inselwelt. Das Kind baut Brücken, legt Blumenbeete an und verteilt Kirschen gerecht. Im Spiel gibt es keinen Text, keine Werbung, kein Konto und keine Uhr.

Das Spiel läuft im Browser auf Android, iPhone und iPad. Nach dem ersten Laden braucht es kein Internet. Der Spielstand bleibt auf dem Gerät.

## Starten

Das Spiel hat keine Abhängigkeiten und keinen Build-Schritt. Es braucht nur einen Webserver, der diesen Ordner ausliefert:

    npm start      # http://localhost:8080
    npm test       # prüft, dass jede Aufgabe lösbar ist

Der Offline-Betrieb funktioniert nur über `https://` oder `localhost`.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/math.js` | Aufgaben, Stufen und Anpassung der Schwierigkeit |
| `js/puzzles.js` | Brücke, Garten, Tiere |
| `js/world.js` | Inselwelt, Wege, Schmücken |
| `js/i18n.js` | Deutsch, Englisch, Nepali und die Ziffern १ २ ३ |
| `js/art.js`, `js/audio.js` | Bilder und Töne, alle im Code erzeugt |
| `js/parents.js` | Elternbereich mit Profilen, Name und Alter (Zahnrad auf dem Startbild 2 Sekunden drücken) |
| `sw.js` | Offline-Speicher. Bei jeder Änderung `VERSION` erhöhen |
