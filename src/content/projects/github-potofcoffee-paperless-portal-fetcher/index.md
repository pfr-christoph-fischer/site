---
title: "paperless-portal-fetcher"
summary: "A self hosted, Docker based document fetcher for Paperless ngx."
date: 2026-12-28
updated: 2026-12-30
repository_owner: "potofcoffee"
repository_owner_url: "https://github.com/potofcoffee"
repository_url: "https://github.com/potofcoffee/paperless-portal-fetcher"
repository_platform: "GitHub"
homepage_url: ""
license: "GPL-3.0"
license_url: "https://github.com/potofcoffee/paperless-portal-fetcher/blob/main/LICENSE"
repository_language: "Python"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "github"
  - "user"
  - "python"
technologies:
  - "Python"
---

# paperless-portal-fetcher

A self-hosted, Docker-based document fetcher for [Paperless-ngx](https://docs.paperless-ngx.com/).

Many insurers, banks, utilities and other service providers deliver documents to an online inbox instead of sending PDF attachments by email. This project periodically retrieves documents from such portals and delivers them to the Paperless-ngx consumption directory.

**Status:** milestones 1–4 are implemented and tested: Docker-first tooling, strict configuration, the versioned adapter contract, the deterministic `fixture` reference adapter, persistent SQLite state, safe atomic delivery, crash recovery, scheduling and operational commands. Opt-in `vrk` (Mein VRK) and `pfarrverein_wuerttemberg` (EVPV Pfarrverein Württemberg) adapters are implemented against the adapter contract with offline synthetic browser tests and operator-controlled session enrollment; their live portal paths remain unverified until an authorized operator completes the checklists in docs/adapters/vrk.md and docs/adapters/pfarrverein_wuerttemberg.md. No other production portal adapter is included yet; provider selection is milestone 5. See the implementation milestones.

## How it works

```mermaid
flowchart LR
    A[Provider portal A] --> AA[Adapter A]
    B[Provider portal B] --> AB[Adapter B]
    AA --> C[Fetcher core]
    AB --> C
    E[".env credentials"] --> C
    F["config.yaml"] --> C
    C <--> S[(Persistent state)]
    C --> D[Validated document delivery]
    D --> I[Paperless consume directory]
    I --> P[Paperless-ngx]
```

- Provider-specific adapters implement a common abstract interface.
- Multiple accounts can use the same adapter with separate credentials and isolated sessions.
- All secrets come from the deployment's `.env` file, not from source code or committed configuration.
- The core handles scheduling, state, retries, deduplication and safe delivery.
- Paperless-ngx handles consumption, OCR, document classification, permissions and archiving.
- No Paperless API token, database connection, incoming network port or web interface is required.

Only retrieve documents from accounts you are authorized to access, in ways permitted by the provider. Interactive authentication challenges must not be bypassed.

## Requirements and quick start

Requirements: Docker Engine, Docker Compose v2 and a compatible shell. No host Python installation is required. The Paperless instance can run independently.

```bash
git clone https://github.com/potofcoffee/paperless-portal-fetcher.git
cd paperless-portal-fetcher
./paperless-portal-fetcher bootstrap
# Edit .env and config.yaml; the examples select the synthetic fixture adapter.
./paperless-portal-fetcher validate
./paperless-portal-fetcher build
./paperless-portal-fetcher up
./paperless-portal-fetcher status
```

Then check `./paperless-portal-fetcher logs` or run a one-shot scan with `./paperless-portal-fetcher fetch --all`.

All setup, development, testing and operation go through the root-level `./paperless-portal-fetcher` script. Its `help` command lists every command. The script locates the repository independently of the current working directory and only requires Docker, Compose and the shell.

## Configuration

All secrets are environment variables in `.env`; `config.yaml` contains only non-secret account settings and environment variable **names**. The configuration supports multiple accounts, a separate output subdirectory per account, configurable polling intervals, optional per-adapter minimum intervals under top-level `adapters:`, and persistent state. A rolling minimum interval applies to live runs (`fetch`, `test-account` and `auth`); only explicit `fetch --account ID --force` may bypass the timing gate, never provider cooldown, pauses, MFA or locks. For account-based routing, enable recursive consumption in Paperless-ngx and configure appropriate Paperless workflows using the source path. Keep staging files outside the watched directory.

See the configuration specification, the configuration example, the environment example and the operations specification.

### Bundled adapters

- **`fixture`**: deterministic, local reference adapter performing no network requests. It demonstrates pagination, multiple accounts, authentication failures, expired sessions, rate limiting, malformed downloads, duplicate content and recovery scenarios using synthetic data. See fixture adapter documentation.
- **`vrk`**: opt-in Mein VRK adapter for existing personal PDFs from mailbox, contracts and claims, using the normal UI through an isolated Playwright Chromium context packaged in the container. It supports operator-controlled terminal enrollment (`auth --account ID`), private persisted session state, a rolling minimum interval (default 86,400 seconds), provider cooldown, and safe source deferral for unread/ambiguous mailbox rows. Live portal behavior has not been verified in this environment; see VRK adapter documentation, config.vrk.example.yaml and the live verification checklist before enabling it. All repository tests use synthetic local pages and never contact VRK.
- **`pfarrverein_wuerttemberg`**: opt-in EVPV Pfarrverein Württemberg adapter for inbox attachments, personal annual/Vorsorgeaufwendungen certificates, Krankheitshilfe decisions and document storage via the normal UI and isolated Playwright context. It supports operator-controlled terminal login enrollment, leaves the remember-me checkbox untouched, protects mailbox read state by never opening unread/ambiguous messages, defers unresolved identity/coverage with sanitized listing issues, excludes generation/upload/mutation actions and excludes original user uploads by default. Live portal paths are unverified; see adapter documentation, config.pfarrverein_wuerttemberg.example.yaml and the live verification checklist before enabling. All tests are offline synthetic fixtures and never contact the portal.

Real adapters must be developed and tested separately against each provider's permitted access method.

## Operations

Common commands:

```text
./paperless-portal-fetcher bootstrap
./paperless-portal-fetcher validate
./paperless-portal-fetcher up | down | restart
./paperless-portal-fetcher status
./paperless-portal-fetcher logs
./paperless-portal-fetcher fetch --all
./paperless-portal-fetcher fetch --account ID [--force]
./paperless-portal-fetcher test-account --account ID
./paperless-portal-fetcher auth --account ID
./paperless-portal-fetcher adapters list
./paperless-portal-fetcher retry --account ID --document LOCAL_ID --confirm-uncertain
./paperless-portal-fetcher backup DESTINATION
```

Development commands also run in reproducible containers: `format`, `lint`, `typecheck`, `test`, `check`, `build` and `smoke`. For example:

```bash
./paperless-portal-fetcher check
./paperless-portal-fetcher build
./paperless-portal-fetcher smoke
```

`check` runs formatting, lint, strict typing, tests, dependency auditing and documentation/config consistency. CI uses the same central script and also builds and smoke-tests the production container.

### State, handoff and recovery

- `/data` contains the private SQLite ledger (`state.sqlite3`), account session namespaces, locks and migration backups.
- `/handoff/staging` is private temporary storage outside the watched tree.
- `/handoff/consume/<account output>` is the only directory visible to Paperless.
- Completed files are published atomically with a no-clobber hard link. Paperless never sees a partially written document.
- No credentials, raw provider URLs or document bytes are stored in SQLite. Logs and `status` output are sanitized; filenames and remote identifiers are not logged by default.
- A `handed_off` state means the file was published to the consume directory, not that Paperless has ingested, OCRed or archived it.

Filesystem-only delivery cannot share a transaction with Paperless and therefore cannot guarantee exactly-once Paperless ingestion. Pending work that was not yet published is republished on recovery when safe. Ambiguous delivery where publication may have started is recorded as `delivery_uncertain`, staged bytes are retained, and status reports it. After checking Paperless, an operator can explicitly retry it with `retry --account ID --document LOCAL_ID --confirm-uncertain`, acknowledging possible duplicate consumption.

`backup DESTINATION` creates a consistent SQLite snapshot without credentials or session files. Copy the backup to protected storage. To restore, stop the service, remove or move the current ledger aside, place the backup at `/data/state.sqlite3`, and start the service; session loss may require reauthentication but does not erase the delivery ledger. Migrations create a pre-migration backup in `/data/backups` before changing an existing database.

### Known limitations

- Milestones 1–4 implement the synthetic `fixture` adapter and the opt-in `vrk` adapter; VRK live portal paths and authentication/session persistence require explicit authorized live verification before enabling, and no other production provider is supported yet.
- Exactly-once Paperless ingestion is impossible with a filesystem-only handoff. Recovery is conservative and surfaces uncertain deliveries.
- Encrypted PDFs that cannot be validated without a password are blocked and reported, not decrypted or published.
- Adapters that do not supply reliable revision identifiers cannot detect changed bytes under an unchanged remote ID without a future explicit recheck mode.
- An uncertain retry requires the retained private staged bytes; if they are missing, the retry fails with a `staged_missing` diagnostic instead of re-downloading.
- VRK synthetic fixtures cover the documented UI flow, but live selectors, durable identity, original-byte transport, read-state side effects and device-trust persistence must be confirmed by an authorized operator before enabling any source. Passkey login is not automated; unread/ambiguous mailbox rows and unverified sources are deferred or disabled and surfaced in status. VRK does not expose a verified provider revision identifier, so changed bytes under unchanged metadata are not detected without a future explicit recheck mode.
- The VRK adapter depends on the packaged Playwright Chromium browser and its system libraries (`/ms-playwright`); no browser debugging port or privileged mode is used.
- The Pfarrverein Württemberg adapter follows the same browser/session/privacy model. Live selectors, read-state preservation, certificate generation semantics, application-detail behavior, document-center provenance and archive handling require authorized live verification; unverified paths remain disabled/deferred and partial coverage is reported in status. No provider revision identifier is observed, so changed bytes under unchanged identity are not detected without a future explicit recheck mode.

## Security and privacy

- Run the service with the non-root container user and no exposed ports, no privileged mode, no host networking and no Docker socket.
- Keep `.env` private (mode 0600), never commit it, and protect session and ledger data like passwords.
- Use normal TLS verification and provider-approved access methods. Do not bypass CAPTCHAs, MFA, access controls or rate limits.
- Treat third-party adapters as trusted code: process isolation is not a sandbox against malicious adapter code.

See the operations specification for deployment and security guidance.

## Development and specifications

- Requirements and architecture
- Adapter contract
- Fixture adapter
- Mein VRK adapter
- EVPV Pfarrverein Württemberg adapter
- Configuration and secret handling
- State, deduplication and delivery
- Operations, security and deployment
- Implementation milestones and acceptance criteria

## License

This project is licensed under the GNU General Public License, version 3 or (at your option) any later version (`GPL-3.0-or-later`). See LICENSE for the complete GPL version 3 text.

This is an independent project, not an official Paperless-ngx component.


<!-- managed-by: import-open-source-repos -->

