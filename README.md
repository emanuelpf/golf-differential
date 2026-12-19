# golf-differential

Berechnet das Score Differential einer Golfrunde nach dem World Handicap System.

**App:** https://emanuelpf.github.io/golf-differential/

- 18 Loch: `113 / Slope × (GBE − CR − PCC)`
- 9 Loch: Differential der gespielten Löcher (mit halber PCC) plus erwarteter Wert für die
  übrigen neun, `(Handicap-Index × 1,04 + 2,4) / 2`

GBE ist das gewertete Bruttoergebnis: Jedes Loch zählt höchstens Netto-Doppelbogey.
Alternativ lassen sich Stableford-Nettopunkte eingeben, daraus wird das GBE zurückgerechnet.

„Vor der Runde“ zeigt die Vorgabeschläge und den höchsten Score, mit dem man das eigene
Handicap oder ein anderes Ziel-Differential noch erreicht.

Course Rating und Slope sind für diese Plätze hinterlegt:

- GC Velderhof ([Quelle](https://velderhof.de/die-27-loch-anlage/), Stand August 2024)
- GC Landgut Dreihof ([Quelle](https://www.golf-absolute.de/landau-essingen/anlage/golfplatz/), Stand 2024)

Für andere Plätze lassen sich die Werte selbst eingeben. Neue Plätze kommen in
[`courses.js`](courses.js).

Die Auswahl und der Handicap-Index werden nur lokal im Browser gespeichert. Ohne Gewähr.

Tests: [`tests.html`](tests.html) im Browser öffnen.
