# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-09

### Added

- First version of the Kinepolis integration, created from the Gladys JavaScript template.
- Cinema device with films left today, sessions left today and minutes to the next session, read from the Kinepolis programme (cloud only, Kinepolis countries).
- `new_movie` scene trigger, `refresh_showtimes` scene action, `showtimes` dashboard widget and a connection test button.
- Descriptions and texts in English, French, German and Spanish.

### Removed

- The template demo devices, weather provider, scene entries and widget.

### Changed

- The SDK is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-kinepolis/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/gboulvin/gladys-kinepolis/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gboulvin/gladys-kinepolis/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-kinepolis/releases/tag/v1.1.0
