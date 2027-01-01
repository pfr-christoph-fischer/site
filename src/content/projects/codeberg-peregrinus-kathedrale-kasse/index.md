---
title: "kathedrale-kasse"
summary: "Portable Windows Anwendung für frei konfigurierbare Gruppenkonten mit Gold , Metall und Getreide für das Geländespiel \"Die Kathedrale des Kapf\" auf dem KonfiCamp des EJW Herrenberg."
date: 2026-07-11
updated: 2026-07-11
repository_owner: "peregrinus"
repository_owner_url: "https://codeberg.org/peregrinus"
repository_url: "https://codeberg.org/peregrinus/kathedrale-kasse"
repository_platform: "Codeberg"
homepage_url: ""
license: "GPL 3.0+"
license_url: "https://www.gnu.org/licenses/gpl-3.0.txt"
repository_language: "C#"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "codeberg"
  - "user"
  - "c"
technologies:
  - "C#"
---

# kathedrale-kasse

Portable Windows-Anwendung für frei konfigurierbare Gruppenkonten mit **Gold**, **Metall** und **Getreide** für das Geländespiel "Die Kathedrale des Kapf" auf dem KonfiCamp des EJW Herrenberg.

## Funktionen

- Gruppenanzahl im Fenster einstellbar
- Intervall in Sekunden einstellbar
- Gold-Zins in Prozent frei einstellbar
- automatische Erhöhung für Metall und Getreide frei einstellbar
- Metall und Getreide besitzen je Gruppe eine eigene Aktivierungs-Checkbox
- automatische Erhöhung von Metall/Getreide nur bei aktivierter Checkbox
- Ein- und Auszahlungen über Schaltflächen
- interne Berechnung mit Dezimalzahlen
- Anzeige der Kontostände ausschließlich als ganze, stets abgerundete Zahlen
- Start/Pause und manuelle sofortige Erhöhung
- automatische Speicherung

## Dateien neben der EXE

- `gruppenkonten.config.json`: Intervall, Zinssätze/Erhöhungen und Gruppenanzahl
- `gruppenkonten.daten.json`: Kontostände und Aktivierungs-Checkboxen

Beide Dateien werden automatisch angelegt. Zum Mitnehmen der gespeicherten Daten sollten sie zusammen mit der EXE kopiert werden.

## Portable EXE erstellen

Auf einem Windows-PC mit installiertem **.NET 8 SDK** `Veröffentlichen.bat` per Doppelklick starten.

Die einzelne, selbständige EXE liegt anschließend unter:

`bin\Release\net8.0-windows\win-x64\publish\Gruppenkonten.exe`

Sie läuft auf 64-Bit-Windows-Rechnern ohne separate .NET-Installation.


<!-- managed-by: import-open-source-repos -->

