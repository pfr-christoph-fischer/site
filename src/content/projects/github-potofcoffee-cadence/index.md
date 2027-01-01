---
title: "cadence"
summary: "Cadence is a self hosted, single user infrastructure console for people managing a small fleet of Linux PCs, servers, VMs, LXCs, Docker/Podman hosts, and Proxmox systems."
date: 2026-08-31
updated: 2026-12-15
repository_owner: "potofcoffee"
repository_owner_url: "https://github.com/potofcoffee"
repository_url: "https://github.com/potofcoffee/cadence"
repository_platform: "GitHub"
homepage_url: ""
license: "GPL 3.0+"
license_url: "https://www.gnu.org/licenses/gpl-3.0.txt"
repository_language: "PHP"
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "github"
  - "user"
  - "php"
technologies:
  - "PHP"
---

# Cadence — Codex Start Package

Cadence is a self-hosted, single-user infrastructure console for people managing a small fleet of Linux PCs, servers, VMs, LXCs, Docker/Podman hosts, and Proxmox systems.


The product goal is one UI for:

- machine status and inventory
- automatic Docker/Podman container discovery
- Proxmox cluster/VM/LXC discovery
- APT update and reboot status
- systemd failure/status visibility
- host grouping
- queued fleet actions
- direct Ansible automation
- execution history and logs
- simple machine enrollment by hostname/IP

The intended stack is Laravel + **Vue 3 + Bootstrap** + PostgreSQL + Redis, with a tiny Python service using `ansible-runner`. Everything is deployed with Docker Compose and operated through the repository-root `./manage` command.

## Frontend conventions

Cadence must use **Vue 3** and **Bootstrap**. Its authenticated UI should use a shared admin layout in the same family as Roo and Pfarrplaner (application chrome/navigation, responsive sidebar, consistent page headers/content area, Bootstrap cards/tables/forms). Ordinary Laravel flash messages must appear as **fading, auto-dismissing Bootstrap toasts** with a manual close button, not permanent inline alert boxes.

## Start here

1. Read `AGENTS.md` completely.
2. Read `docs/spec.md`.
3. Read `docs/masterplan.md`.
4. Execute the implementation plans in `docs/superpowers/plans/` in numeric order.
5. Use TDD and commit after each independently testable task.

## Documentation

The documentation index is docs/README.md. Start with the user guide, operations guide, architecture, security guide, and troubleshooting runbooks. Development and verification rules are in CONTRIBUTING.md.

## Non-negotiable database safety rule

**NEVER run automated tests against the normal development or production database.**

The final project must provide a dedicated disposable test PostgreSQL service/database. The only supported full test entry point is:

```bash
./manage test
```

Commands such as the following must be rejected by `./manage`:

```bash
./manage artisan test
./manage artisan db:wipe
./manage artisan migrate:fresh
./manage artisan migrate:refresh
./manage artisan migrate:reset
```

To verify non-interference on a running Docker host, use:

```bash
./manage verify-test-isolation
```

This creates a uniquely named sentinel row in the normal `cadence` database,
runs `./manage test` against `test-db`/`cadence_test`, checks that the sentinel
value is unchanged, and removes only that sentinel row.

Test bootstrap code must independently abort when `APP_ENV` is not `testing`, when the configured DB host is not the dedicated test DB service, or when the DB name does not clearly identify a test database. Never rely on developer discipline alone.


<!-- managed-by: import-open-source-repos -->

