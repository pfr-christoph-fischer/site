---
title: "kathedrale-kasse-linux"
summary: "Portable Linux Anwendung (python3, qt6, AppImage) für frei konfigurierbare Gruppenkonten mit Gold, Metall und Getreide für das Geländespiel \"Die Kathedrale des Kapf\" auf dem KonfiCamp des EJW Herrenberg."
date: 2026-07-11
updated: 2026-07-11
repository_owner: "peregrinus"
repository_owner_url: "https://codeberg.org/peregrinus"
repository_url: "https://codeberg.org/peregrinus/kathedrale-kasse-linux"
repository_platform: "Codeberg"
homepage_url: ""
license: "GPL 3.0+"
license_url: "https://www.gnu.org/licenses/gpl-3.0.txt"
repository_language: "Python"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "codeberg"
  - "user"
  - "python"
technologies:
  - "Python"
---

# kathedrale-kasse-linux

Portable Linux-Anwendung (python3, qt6, AppImage) für frei konfigurierbare Gruppenkonten mit Gold, Metall und Getreide für das Geländespiel "Die Kathedrale des Kapf" auf dem KonfiCamp des EJW Herrenberg.

## Funktionen

- konfigurierbare Anzahl von Gruppen
- Konten für Gold, Metall und Getreide
- Ein- und Auszahlungen per Schaltfläche
- intern exakte Dezimalwerte; Anzeige immer mathematisch abgerundet
- pro Gruppe getrennte Aktivierung von Metall und Getreide
- konfigurierbare Gold-Verzinsung sowie Metall-/Getreide-Erhöhung
- einstellbares Timerintervall in Sekunden
- Start, Pause und sofortige Erhöhung
- automatische Speicherung

## Daten

- Konfiguration: `~/.config/gruppenkonten/config.json`
- Kontostände: `~/.local/share/gruppenkonten/accounts.json`

Die XDG-Umgebungsvariablen werden berücksichtigt.

## Direkt aus dem Quellcode starten

Benötigt Python 3.11 oder neuer sowie `python3-venv`:

```bash
./start-dev.sh
```

## AppImage bauen

Benötigt: `bash`, `wget` und eine Internetverbindung.

```bash
./build-appimage.sh
```

Das Ergebnis liegt anschließend unter:

```text
build/Gruppenkonten-1.0.0-x86_64.AppImage
```

Start:

```bash
chmod +x build/Gruppenkonten-1.0.0-x86_64.AppImage
./build/Gruppenkonten-1.0.0-x86_64.AppImage
```


<!-- managed-by: import-open-source-repos -->

