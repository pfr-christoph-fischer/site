---
title: "aktenplan-filer"
summary: "Ablegen soll Dateien anhand des vorangestellten Aktenzeichens in den richtigen Ordner eines lokal synchronisierten kirchlichen Aktenplans verschieben. Das Programm läuft als selbstenthaltende Windows EXE ohne Administ..."
date: 2026-12-08
updated: 2026-12-08
repository_owner: "potofcoffee"
repository_owner_url: "https://github.com/potofcoffee"
repository_url: "https://github.com/potofcoffee/aktenplan-filer"
repository_platform: "GitHub"
homepage_url: ""
license: "GPL-3.0"
license_url: "https://github.com/potofcoffee/aktenplan-filer/blob/main/LICENSE"
repository_language: "C#"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "github"
  - "user"
  - "c"
technologies:
  - "C#"
---

# Aktenplan-Filer

**Ablegen** soll Dateien anhand des vorangestellten Aktenzeichens in den richtigen Ordner eines lokal synchronisierten kirchlichen Aktenplans verschieben. Das Programm läuft als selbstenthaltende Windows-EXE ohne Administratorrechte oder zusätzliche Laufzeitinstallation.

## Beispiel

```text
42.4-987_20261107 Bauschau.docx
→ %USERPROFILE%\ELKW\Gäufelden - Aktenplan 2022
  \4 Geb. und Einr. der KB und KG
  \42-987 Ö Liebfrauenkirche
  \42.4-987 Instandhaltung, Betrieb
```

Der ursprüngliche Dateiname bleibt erhalten. Bei Mehrdeutigkeiten wird nachgefragt, nicht geraten.

## Geplante Funktionen

- Windows-Explorer-Kontextmenü „Ablegen“ sowie „Senden an“-Alternative ohne Administratorrechte
- Erkennung von Aktenzeichen wie `15.37`, `42.4`, `42.4-987`
- Suche nach Ordnern unter `%USERPROFILE%\ELKW`, deren Name auf `Aktenplan 2022` endet
- Auswahl zwischen mehreren Aktenplänen
- Hierarchische Auflösung einschließlich objektbezogener Suffixe und übersprungener Zwischenebenen
- Verschieben von Einzel- oder Mehrfachauswahl mit Konfliktdialogen, ohne stilles Überschreiben
- Diagnose und Trockenlauf ohne Dateiänderung

## Vorgesehene Befehle

```text
Ablegen.exe "C:\Temp\42.4-987_20261107 Bauschau.docx"
Ablegen.exe --dry-run "C:\Temp\42.4-987_20261107 Bauschau.docx"
Ablegen.exe --diagnostics
Ablegen.exe --install
Ablegen.exe --uninstall
Ablegen.exe --version
```

Ohne Argumente öffnet sich die Einrichtungsoberfläche. Mehrere Dateipfade werden unterstützt.

## Technik

C# / Windows Forms, .NET 10 LTS; getrennte Projekte für Kernlogik, Windows-Oberfläche und Tests. CI baut auf Windows, prüft Tests und erzeugt eine selbstenthaltende Einzeldatei für `win-x64`. Die EXE muss auf dem Dienstrechner manuell getestet werden: Unternehmensrichtlinien können unsignierte Programme blockieren.

**Projektstatus:** Anforderungen und CI-Vorlage; Anwendung noch nicht implementiert.

Siehe AGENTS.md und QUALITY.md.

## Lizenz

GNU GPL-3.0-only. Vollständiger Lizenztext: https://www.gnu.org/licenses/gpl-3.0.txt


<!-- managed-by: import-open-source-repos -->

