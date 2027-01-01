---
title: "cutter3"
summary: "Voraussetzung sind Docker und Docker Compose v2. Die lokale Node Installation ist für den normalen Entwicklungsbetrieb nicht erforderlich."
date: 2026-08-03
updated: 2026-11-28
repository_owner: "peregrinus"
repository_owner_url: "https://codeberg.org/peregrinus"
repository_url: "https://codeberg.org/peregrinus/cutter3"
repository_platform: "Codeberg"
homepage_url: ""
license: "GPL 3.0+"
license_url: "https://www.gnu.org/licenses/gpl-3.0.txt"
repository_language: "Vue"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "codeberg"
  - "user"
  - "vue"
technologies:
  - "Vue"
---

# cutter3

## Entwicklung mit Docker

Voraussetzung sind Docker und Docker Compose v2. Die lokale Node-Installation ist für den normalen Entwicklungsbetrieb nicht erforderlich.

```bash
./cutter bootstrap
```

Der Befehl erstellt bei Bedarf `.env` aus `.env.example`, baut das Entwicklungsimage und startet Vue CLI sowie Caddy. Die Anwendung ist standardmäßig nur lokal unter <http://localhost:8080> erreichbar. Den Port kannst du in `.env` über `APP_PORT` ändern.

```bash
./cutter status
./cutter logs
./cutter shell
./cutter npm install <paket>
./cutter lint
./cutter build
./cutter down
```

Quellcodeänderungen werden in den Vue-CLI-Container eingebunden. Nach Änderungen an `VUE_APP_*`-Werten muss der Entwicklungsdienst neu gestartet werden:

```bash
./cutter restart app
```

## Produktion

Das Produktionsimage baut die Vue-Anwendung und liefert die statischen Dateien mit Caddy aus. Caddy übernimmt auch den FLUX-Proxy.

```bash
./cutter prod build
./cutter prod up
./cutter prod status
./cutter prod logs
./cutter prod down
```

Der Produktionscontainer verwendet ebenfalls `APP_BIND` (Standard `127.0.0.1`) und `APP_PORT` (Standard `8080`). Caddy richtet in diesem Projekt kein öffentliches TLS ein; für eine öffentliche Bereitstellung den Container hinter den vorhandenen TLS-Reverse-Proxy setzen. Wenn der Reverse-Proxy den Container über dessen veröffentlichten Host-Port erreichen muss, setze `APP_BIND=0.0.0.0`. Die Anwendung und der FLUX-Proxy werden durch einen Passkey geschützt.

Beim ersten Aufruf zeigt cutter3 die Passkey-Einrichtung. Der erste Besucher kann den einzigen Zugang registrieren; danach ist die Registrierung gesperrt. Die Einrichtung muss deshalb vor öffentlicher Freigabe erfolgen oder die Adresse bis dahin anderweitig geschützt sein. Für die Passkey-Nutzung im öffentlichen Netz ist HTTPS am vorgeschalteten Reverse-Proxy erforderlich. Origin und RP-ID in `.env` müssen exakt zur Browseradresse passen. Entwicklung und Produktion speichern ihre Credentials getrennt und benötigen je eine Registrierung.

Beispiel für die Standardadresse der Produktion:

```dotenv
PASSKEY_PRODUCTION_RP_ID=cutter3.peregrinus.de
PASSKEY_PRODUCTION_ORIGIN=https://cutter3.peregrinus.de
```

Bei Verlust des einzigen Passkeys kann der lokale Credential-Datensatz ausdrücklich zurückgesetzt werden. Danach registriert sich beim nächsten Aufruf wieder der erste Besucher:

```bash
./cutter auth reset --force
./cutter prod auth reset --force
```

## Konfiguration und API-Schlüssel

Trage lokale Werte in `.env` ein. Die Datei ist nicht versioniert und wird nicht in den Docker-Build-Kontext kopiert.

| Variable | Verwendung |
| --- | --- |
| `APP_BIND` | Host-Adresse für Caddys Portfreigabe, Standard `127.0.0.1` |
| `APP_PORT` | Veröffentlichter HTTP-Port von Caddy, Standard `8080` |
| `VUE_APP_PIXABAY_API_KEY` | Pixabay-Aufrufe aus dem Browser; wird in den Vue-Build eingebettet |
| `VUE_APP_OPENAI_API_KEY` | Alt-Text-Aufrufe aus dem Browser; wird in den Vue-Build eingebettet |
| `VUE_APP_FLUX_API_BASE_URL` | FLUX-Pfad im Vue-Build, Standard `/bfl/v1` |
| `FLUX_API_KEY` | FLUX-Schlüssel für Caddy; bleibt zur Laufzeit serverseitig |
| `PASSKEY_DEV_RP_ID` | RP-ID für Entwicklung, Standard `localhost` |
| `PASSKEY_DEV_ORIGIN` | Exakte Browser-Origin für Entwicklung; Standard `http://localhost:<APP_PORT>` |
| `PASSKEY_PRODUCTION_RP_ID` | RP-ID für Produktion, Standard `cutter3.peregrinus.de` |
| `PASSKEY_PRODUCTION_ORIGIN` | Exakte HTTPS-Origin für Produktion, Standard `https://cutter3.peregrinus.de` |

Werte mit Präfix `VUE_APP_` sind im ausgelieferten JavaScript lesbar und daher keine Geheimnisse. Für den Produktionsbuild werden sie beim Image-Bau verwendet. `FLUX_API_KEY` wird dagegen vom Caddy-Container zur Laufzeit gelesen und darf nicht in eine `VUE_APP_*`-Variable umbenannt werden. Der FLUX-Pfad muss zu den Routen in beiden Caddy-Dateien passen; für den Standardwert `/bfl/v1` ist das bereits eingerichtet.

## FLUX-Integration

FLUX wird als zusätzliche Bildquelle angeboten. Der Vue-Build verwendet standardmäßig den Pfad `/bfl/v1`; Caddy leitet Anfragen von dort an Black Forest Labs weiter. Der Browser ruft die FLUX-API nicht direkt auf, damit Polling und Bildabruf same-origin bleiben.

Die Entwicklungs- und Produktionsregeln für Caddy liegen in `docker/Caddyfile` und `docker/Caddyfile.production`. Beide proxyn FLUX-Anfragen same-origin, verwenden den vom FLUX-Dienst zurückgegebenen Host für Polling und Assets und entfernen den `Authorization`-Header vor der Weiterleitung.

## Lokale Schriften

Die Schriftfamilie `Sarabun` ist im Repository unter `src/assets/fonts/sarabun/` eingecheckt und wird lokal aus dem Bundle geladen.

Quelle der eingebundenen Dateien:

- Fontsource-Paket `@fontsource/sarabun` `5.3.0`
- Gewichte `100` bis `800`
- Stile `normal` und `italic`
- Subsets `latin`, `latin-ext`, `thai`, `vietnamese`

Die Lizenzdatei liegt unter `src/assets/fonts/sarabun/OFL-1.1.txt`.


<!-- managed-by: import-open-source-repos -->

