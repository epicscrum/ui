# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `.gitattributes` to normalize line endings to LF.
- `CODEOWNERS` to require maintainer review on all changes.
- Package-level export entry (`./package.json`) and npm provenance publishing.
- Expanded `README.md` with full API catalog and verification instructions.

## [1.0.1] - 2026-12-26

### Fixed

- Explicit ESM `.js` extensions in built output and added a `dist` smoke check
  (`npm run smoke`) to catch broken module resolution before publish.

## [1.0.0] - 2026-12-26

### Added

- Initial release: `DetentMorphLabel`, `DetentOdometer`, and
  `computePopoverPosition` tour placement helpers.
