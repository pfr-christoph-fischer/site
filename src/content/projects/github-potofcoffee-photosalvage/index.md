---
title: "photosalvage"
summary: "Recover what matters."
date: 2027-01-01
updated: 2027-01-01
repository_owner: "potofcoffee"
repository_owner_url: "https://github.com/potofcoffee"
repository_url: "https://github.com/potofcoffee/photosalvage"
repository_platform: "GitHub"
homepage_url: ""
license: "GPL-3.0"
license_url: "https://github.com/potofcoffee/photosalvage/blob/main/LICENSE"
repository_language: ""
archived: false
submodule_skip: true
tags:
  - "project"
  - "open-source"
  - "github"
  - "user"
---

# PhotoSalvage

Recover what matters.

PhotoSalvage is a planned self-hosted application for identifying valuable photographs in large collections of recovered, numbered and unsorted image files. It compares them with trusted collections, finds duplicate content, evaluates image metadata and helps reconstruct an organized archive.

It is designed for the aftermath of disk failures and file-carving recoveries, where filenames and directory structures have been lost but many images survive. It is not a disk-recovery utility itself.

## Status

**Specification stage — no implementation or installable release yet.** The documents below describe the intended behavior, not currently available functionality.

## What it will do

- Protect official files and folders as authoritative, read-only references.
- Index and evaluate any number of potential folders independently of the official collection.
- Identify byte-identical duplicates, including recovered copies of already archived files.
- Find visually similar images (including resized and recompressed copies) for review.
- Learn explainable camera and image profiles from selected trusted photographs, using conventional metadata and statistics.
- Flag likely cached graphics, icons, thumbnails, advertisements and unreadable files without treating missing EXIF as proof of junk.
- Provide a browser-based review workspace with metadata, duplicate comparison, filters and batch approval.
- Stage unique recovered photographs with meaningful filenames, or move approved redundant files into reversible quarantine.
- Resume interrupted scans and keep persistent indexes, decisions and operation records.

## Design priorities

- Local filesystem access on Linux; Docker Compose deployment.
- No GPU, AI model, cloud account or external image processing required.
- Designed for collections on the order of 1.58 TB and over a million files, subject to benchmarking.
- Explicit evidence for every recommendation. No automatic deletion or replacement of official files.
- A separate read-only analysis mode before any controlled file moves.
- Independent of photo management applications such as Ente, PhotoPrism or Immich; import the cleaned archive separately.

## Planned workflow

1. Configure official file and directory references, potential roots and exclusions.
2. Run a read-only inventory and exact duplicate scan.
3. Build camera profiles from selected official collections and extract metadata from remaining candidates.
4. Evaluate likely personal photos and likely junk; detect visual similarities.
5. Review recommendations individually or in groups.
6. Apply explicitly approved, reversible staging or quarantine actions, and verify results.
7. Import recovered photos into the preferred photo archive outside PhotoSalvage.

The official collection remains untouched at every stage.

## Documentation

- Product specification
- Technical architecture and data model
- Detection, profiling and classification
- Safety, review and filesystem operations
- Deployment, performance and verification
- Implementation roadmap and handover
- Development guidelines

## License

PhotoSalvage is licensed under the GNU General Public License, version 3 or (at your option) any later version (SPDX: GPL-3.0-or-later). See LICENSE for the full GPL version 3 text.


<!-- managed-by: import-open-source-repos -->

