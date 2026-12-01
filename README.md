# Bottwartaler Advent 2026
Inoffizielle installierbare Web-App für die Adventskalender-Tombola des Lions Club Bottwartal. Keine Verbindung zum Veranstalter.

Unter **Settings → Pages → Build and deployment → Source** einmal **GitHub Actions** wählen. Dann unter **Actions → Advent aktualisieren und veröffentlichen → Run workflow** den ersten Lauf starten. Die geplanten Abfragen laufen im Dezember bis einschließlich 24.12. dreimal pro Stunde (UTC). Zeitpläne und Veröffentlichungen können sich verzögern.

Losnummern werden im Browser gespeichert und sind nicht Bestandteil des öffentlichen Repositories. Eine einmalige Voreinstellung ist über `#lose=1234,2345` möglich; der Fragmentteil wird nach dem Einlesen aus der Adresszeile entfernt. Das Ergebnis-JSON enthält nur die öffentlich beim Lions Club gefundenen Gewinnlose von 2026. Maßgeblich ist die Originalquelle: https://bottwartal.lions.de/gewinnzahlen
