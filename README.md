# Bottwartaler Advent 2026

**App:** https://basecore.github.io/bottwartal-advent-2026/

Inoffizielle installierbare Web-App für die Adventskalender-Tombola des Lions Club Bottwartal. Keine Verbindung zum Veranstalter. Maßgeblich ist die Originalquelle: https://bottwartal.lions.de/gewinnzahlen

## Einrichtung
Unter **Settings → Pages → Build and deployment → Source** einmal **GitHub Actions** wählen. Danach unter **Actions → Advent aktualisieren und veröffentlichen → Run workflow** den ersten Lauf starten. Geplante Abfragen laufen im Dezember bis 24.12. dreimal pro Stunde (UTC) und können sich verzögern.

## Funktionen
- Lose mit Namen verknüpfen (vorbelegt: 4231, 4233, 4238), Eingabe im Browser gespeichert und nicht im Repository.
- Täglicher Status pro Los: gewonnen / nicht gewonnen / noch nicht veröffentlicht.
- Alle Gewinne des gewählten Tages.
- Eigenes Hintergrundfoto: Bild als `app/bg.jpg` ins Repository legen (idealerweise unter 300 KB, Querformat oder Hochformat zugeschnitten).
- Voreinstellung per Link: `…/#lose=1234,2345`.
