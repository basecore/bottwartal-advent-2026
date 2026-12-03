<div align="center">

<img src="https://basecore.github.io/bottwartal-advent-2026/icon-512.png" alt="App-Icon: Adventskalender mit offenem Türchen" width="160">

# 🎄 Bottwartaler Advent 2026 🎄

**Dein persönlicher Adventskalender für die Lions-Tombola Bottwartal – mit Gewinn-Check, Schnee und Weihnachtsmusik.**

[![Deploy](https://github.com/basecore/bottwartal-advent-2026/actions/workflows/pages.yml/badge.svg)](https://github.com/basecore/bottwartal-advent-2026/actions/workflows/pages.yml)
[![Last commit](https://img.shields.io/github/last-commit/basecore/bottwartal-advent-2026?color=2e7d4f&logo=github)](https://github.com/basecore/bottwartal-advent-2026/commits/main)
![PWA](https://img.shields.io/badge/PWA-installierbar-5A0FC8?logo=pwa&logoColor=white)
![Android](https://img.shields.io/badge/Android-Chrome-3DDC84?logo=android&logoColor=white)
![iPhone](https://img.shields.io/badge/iPhone-Home--Bildschirm-000000?logo=apple&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Hosting](https://img.shields.io/badge/Hosting-GitHub%20Pages-222222?logo=github)
![Advent](https://img.shields.io/badge/Advent%202026-24%20T%C3%BCrchen-C0392B)
![KI](https://img.shields.io/badge/Erstellt%20mit-KI-8A2BE2)

### [🎁 Zur App: basecore.github.io/bottwartal-advent-2026](https://basecore.github.io/bottwartal-advent-2026/)

</div>

---

> ⚠️ **Inoffiziell:** Dieses Projekt hat keine Verbindung zum Lions Club Bottwartal. Maßgeblich sind immer die [offiziellen Gewinnzahlen](https://bottwartal.lions.de/gewinnzahlen). Alle Angaben ohne Gewähr.

## ✨ Worum geht's?

Bei der Adventskalender-Tombola des Lions Club Bottwartal wird jeden Tag im Dezember eine Reihe von Gewinnzahlen gezogen. Diese App prüft automatisch, ob eines deiner Lose dabei ist, und verpackt das Ganze in einen **digitalen Adventskalender**: Du tippst auf das Türchen des Tages, die Klappe schwingt auf, und du erfährst, ob du (oder jemand aus der Familie) gewonnen hast. 🎅

## 🎁 Funktionen

| | Funktion |
|---|---|
| 🎟️ | **Mehrere Lose** mit Namen, alles nur auf deinem Gerät gespeichert. Mit einem Tipp wählst du „Dein Los“ (leuchtender Rahmen). |
| 🚪 | **24 Türchen** auf dem Foto des Original-Kalenders. Das heutige Türchen ist golden umrandet, die Klappe schwingt beim Öffnen auf. |
| 🙈 | **Spoiler-Schutz:** Ob jemand gewonnen hat, wird erst nach dem Öffnen des Türchens verraten. |
| 🎉 | **Konfetti und Abholhinweis** bei einem Gewinn, mit Routen-Links (Google Maps und Apple Karten). |
| 📋 | **Alle Tagesgewinne** auf einen Blick, eigene Treffer sind hervorgehoben. |
| ❄️ | **Schnee, Vollbild im Querformat** und leise, synthetisch erzeugte **Weihnachtsmelodien** (abschaltbar). |
| 📲 | **Installierbar** wie eine echte App, mit eigenem Icon. |
| 🔔 | **Optionale Abend-Benachrichtigung** (siehe unten, mit Einschränkungen). |
| 🏷️ | **Versionsanzeige** unten mit Build-Datum und Hinweis, wenn eine neuere Version bereitsteht. |

## 🔔 Abend-Benachrichtigung (optional)

Standardmäßig aus. Wenn du sie einschaltest, fragt die App erst dann nach der Erlaubnis. Du wählst die Lose und ob du nur bei Gewinn oder jeden Abend benachrichtigt wirst. Meldungen gibt es frühestens ab 18 Uhr.

- **Ohne Server:** Die Prüfung läuft auf deinem Gerät.
- **Android (installierte App):** Der Browser versucht sie im Hintergrund (Periodic Background Sync, etwa alle 12–24 Stunden). Die genaue Uhrzeit ist **nicht garantiert**.
- **iPhone:** Hier gibt es keine Hintergrundprüfung. Die Meldung erscheint, wenn du die App am Abend öffnest.

## 📲 Installation

**Android (Chrome):** Auf „📲 App installieren“ tippen oder im Menü ⋮ „App installieren“ wählen.

**iPhone (Safari, iOS 16.4 oder neuer):** Teilen-Symbol antippen → „Zum Home-Bildschirm“ → „Hinzufügen“. Safari bietet keinen Installationsdialog per Knopf an, deshalb zeigt die App eine kurze Anleitung.

## 🛠️ So funktioniert's

```mermaid
flowchart LR
  L["Lions-Seite<br>Gewinnzahlen"] -->|"ca. alle 20 Min"| A["GitHub Actions<br>sync.py"]
  A --> R["results.json"]
  A --> P["GitHub Pages"]
  R --> P
  P --> H["📱 Deine App"]
```

1. **GitHub Actions** ruft im Dezember dreimal pro Stunde die Gewinnzahlen-Seite ab (`sync.py`) und schreibt `results.json`.
2. Der Workflow erzeugt Icons, übernimmt das Hintergrundbild und schreibt eine Versionsdatei.
3. **GitHub Pages** veröffentlicht alles als statische Seite, ganz ohne eigenen Server.
4. Die App lädt `results.json` und vergleicht sie lokal mit deinen Losen.

Wenn die Quelle nicht erreichbar oder die Tabelle unerwartet aufgebaut ist, behält die App den letzten bekannten Stand und weist darauf hin.

## 🚀 Selbst einrichten

1. Repository forken oder klonen.
2. **Settings → Pages → Build and deployment → Source:** „GitHub Actions“ wählen.
3. **Actions → „Advent aktualisieren und veröffentlichen“ → Run workflow** für den ersten Lauf.
4. Eigene Lose und Namen in `app/identity.js` und `app/app.js` anpassen.
5. Eigenes Kalenderfoto: als `image.jpg` im Hauptverzeichnis ablegen, der Workflow kopiert es beim Bauen als Hintergrund. Die Türchen-Positionen in `app/app.js` (`POS`) sind auf einen Ausschnitt von 966×702 Pixeln abgestimmt.

Lokal testen: `python sync.py` (benötigt `beautifulsoup4` und `Pillow`) und dann `python -m http.server -d app`.

**Voreinstellung per Link:** `…/#lose=1234,2345` fügt Lose beim Öffnen hinzu.

## 🗂️ Projektstruktur

```text
.
├── app/                  Die Web-App (HTML, CSS, JavaScript, Service Worker)
├── sync.py               Holt und prüft die Gewinnzahlen
├── make_icons.py         Zeichnet die App-Icons beim Build
├── image.jpg             Kalender-Hintergrund
├── .github/workflows/    Build und Veröffentlichung (pages.yml)
└── worker/, push.py,     Experimentell, derzeit nicht aktiv
    push.yml              (Variante mit Server für echte Push-Nachrichten)
```

## 🔒 Datenschutz

- Lose, Namen, Auswahl und geöffnete Türchen bleiben **lokal im Browser** (localStorage) und werden nicht an einen Server gesendet.
- Es gibt keine Werbung, kein Tracking und keine Analyse-Dienste.
- Die App lädt nur `results.json` von GitHub Pages. Die Abholadresse und Routen-Links öffnen erst auf Tipp Google Maps oder Apple Karten.

## 🧭 Grenzen

- Fristen: Auf dem Original-Kalender steht Abholung bis 30.01.2027, die Lions-Seite nennt den 31.01. des Folgejahres. Bitte vorher prüfen.
- Geplante GitHub-Läufe können sich verzögern.
- Die Querformat-Sperre hängt von Browser und Gerät ab (auf dem iPhone nicht garantiert).

## 🤖 Entstehung

Dieses Projekt wurde mit KI-Unterstützung erstellt: **ChatGPT 6.1 Sol**, Erweiterungen mit **Perplexity**. Ideen, Tests und Freigaben kamen vom Projektinhaber.

---

<div align="center">

🎅 Frohe Weihnachten und viel Glück bei der Ziehung! ⭐

Gemacht mit ❤️ für das Bottwartal · [Zur App](https://basecore.github.io/bottwartal-advent-2026/) · [Offizielle Gewinnzahlen](https://bottwartal.lions.de/gewinnzahlen)

</div>
