---
title: "pfarrplaner"
summary: "⚠️ DEPRECATED: Dieses Repository wird nicht mehr weiterentwickelt. Pfarrplaner wurde durch die neue, Docker basierte Version im Repository pfarr tools/pfarrplaner abgelöst. Bitte verwenden Sie dieses neue Repository f..."
date: 2022-12-03
updated: 2026-10-19
repository_owner: "pfarr.tools"
repository_owner_url: "https://codeberg.org/pfarr.tools"
repository_url: "https://codeberg.org/pfarr.tools/pfarrplaner"
repository_platform: "Codeberg"
homepage_url: ""
license: "GPL 3.0+"
license_url: "https://codeberg.org/pfarr.tools/pfarrplaner/src/branch/main/LICENSE"
repository_language: "PHP"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "codeberg"
  - "organization"
  - "php"
technologies:
  - "PHP"
---

> **⚠️ DEPRECATED: Dieses Repository wird nicht mehr weiterentwickelt.**
>
> Pfarrplaner wurde durch die neue, Docker-basierte Version im Repository
> [`pfarr-tools/pfarrplaner`](https://github.com/pfarr-tools/pfarrplaner) abgelöst.
> Bitte verwenden Sie dieses neue Repository für aktuelle Entwicklung,
> Installation und Betrieb.

# Pfarrplaner

<p align="center">
  <img src="https://www.pfarrplaner.de/img/logo/pfarrplaner.png" alt="Pfarrplaner Logo">
</p>

Pfarrplaner ist eine kollaborative Plattform für evangelische Kirchengemeinden. Die Anwendung unterstützt dabei, Gottesdienste gemeinsam zu planen, Absprachen im Team zu organisieren, Urlaub und Abwesenheiten im Blick zu behalten und Kasualien zu verwalten.

Das Projekt stammt aus dem [Evangelischen Kirchenbezirk Balingen](https://www.kirchenbezirk-balingen.de) der [Evangelischen Landeskirche in Württemberg](https://www.elk-wue.de) und wird praxisnah für den Alltag in Gemeinden weiterentwickelt.

## Was Pfarrplaner bietet

- gemeinsame Planung von Gottesdiensten und anderen Terminen
- Übersichten für Teams, Dienste und Verantwortlichkeiten
- Verwaltung von Urlaub, Abwesenheiten und Vertretungen
- Bearbeitung von Kasualien und weiteren gemeindlichen Arbeitsabläufen
- webbasierte Zusammenarbeit für Pfarramt, Gemeindebüro und weitere Beteiligte

## Handbuch

Das vollständige Benutzerhandbuch ist unter [handbuch.pfarrplaner.de](https://handbuch.pfarrplaner.de) erreichbar.

## Pfarrplaner unterstützen

Pfarrplaner ist ein freies Projekt für Kirchengemeinden. Die Weiterentwicklung kostet Zeit und Geld. Wenn Ihnen Pfarrplaner hilft, können Sie das Projekt freiwillig unterstützen.

- Einmalig per PayPal: [paypal.me/potofcoffee](https://paypal.me/potofcoffee)
- Regelmäßig per Liberapay: [liberapay.com/christoph.fischer](https://liberapay.com/christoph.fischer)

## Bereitstellung

Pfarrplaner ist als Open-Source-Software verfügbar. Gehostete Versionen werden derzeit ausschließlich für Kirchengemeinden aus dem Kirchenbezirk Balingen und dem Kirchenbezirk Herrenberg angeboten.

## Docker-Betrieb

Die aktuelle Docker-basierte Betriebs-, Backup- und Migrationsstruktur wird im
separaten Repository [pfarr-tools/pfarrplaner](https://github.com/pfarr-tools/pfarrplaner)
weiterentwickelt. Dort liegt diese Anwendung unter `src/`; das Repository
enthält zusätzlich das zentrale `planer`-Skript, Entwicklungs- und
Produktions-Compose-Dateien, MariaDB, Redis, MinIO, Soketi, optionale
Mail-Unterstützung sowie die dokumentierten Backup- und Migrationsabläufe.

Installations- und Migrationsanleitungen befinden sich im [Installations- und
Migrationshandbuch](https://github.com/pfarr-tools/pfarrplaner/blob/main/docs/admin/installation-und-migration.md).

Wenn Sie sich für Pfarrplaner interessieren, eine Demoversion sehen möchten oder Fragen zur Nutzung haben, wenden Sie sich bitte an [Pfarrer Christoph Fischer](https://christoph-fischer.de).

## Technische Grundlage

Pfarrplaner ist eine Anwendung auf Basis von Laravel mit Inertia.js und Vue. Das Projekt wird kontinuierlich weiterentwickelt und an den Anforderungen kirchlicher Praxis ausgerichtet.

## Danke

Ein besonderer Dank gilt den Entwicklerinnen und Entwicklern des [Laravel Frameworks](https://laravel.com) sowie den Autorinnen und Autoren der eingesetzten Open-Source-Bibliotheken. Eine Übersicht der verwendeten Komponenten befindet sich in CREDITS.md.

## Lizenz

Pfarrplaner steht unter der [GNU General Public License, Version 3](https://www.gnu.org/licenses/gpl-3.0.html) oder einer späteren Version.


<!-- managed-by: import-open-source-repos -->

