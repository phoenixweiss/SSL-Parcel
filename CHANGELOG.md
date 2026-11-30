# Changelog

All notable changes to SSL Parcel (formerly SSL Chain Merger) are documented in this file.

## 1.0.2 - 2026-12-01

### Changed

- Simplify component navigation by removing the enclosing card, repeated row borders, and colored inset stripes. Highlight the selected component with a subtle brand-colored background and outline.
- Refine the green, orange, red, and neutral status palette in both themes, with separate colors for readable text, icon backgrounds, and symbols.
- Mark the current article section with a rounded background and underline instead of a left-hand stripe.
- Preserve status labels, component selection, keyboard focus, mobile ZIP navigation, and existing PEM and ZIP processing.

## 1.0.1 - 2026-12-01

### Fixed

- Place the mobile ZIP shortcut in its own row before the form so it cannot cover inputs or footer links. Hide it when the ZIP panel is visible or has already been passed.
- Remove the extra mobile footer spacing previously used for the floating shortcut.

### Tests

- Cover ZIP navigation, keyboard focus, and unobstructed footer links at 320–430 px in English and Russian, both themes, and empty and populated forms.

## 1.0.0 - 2026-11-30

### Changed

- Introduce SSL Parcel with a new parcel identity, application icons, and updated site metadata. The service remains at `https://ssl.phoenixweiss.me/`.
- Replace the long form with component navigation, one focused PEM editor, and a ZIP panel showing filenames and separate/fullchain modes.
- Show required, optional, accepted-format, and invalid-format states in component navigation, with text and symbols alongside color.
- Improve typography, controls, focus states, mobile navigation, and light/dark themes.
- Redesign the About and Guide pages with readable article widths, an adaptive table of contents, and localized illustrations of file packaging, certificate chains, and ZIP modes.
- Place privacy and validation information next to the local-processing link, and close the language menu after a selection.
- Rename the source repository to `SSL-Parcel` and refresh the README and project metadata.

### Preserved

- PEM data stays in memory in the current browser tab, without uploads, analytics, or persistent storage.
- Existing individual filenames, ZIP formats, supported PEM wrappers, and fullchain ordering remain unchanged. Format checks do not perform cryptographic verification.

### Tests

- Cover component statuses, responsive layouts, privacy information, localized illustrations, article navigation, and safe Markdown rendering alongside download and privacy regression tests.

## 0.0.8 - 2026-11-16

### Changed

- Serve the site at `https://ssl.phoenixweiss.me/` with assets and localized content loaded from the domain root.
- Add canonical and social sharing metadata and set the web manifest start URL and scope to the site root.
- Preserve hash-based page and guide-section links, client-side PEM processing, and existing download formats.

### Tests

- Cover root navigation, direct guide links, icons, manifest resources, individual PEM downloads, and both ZIP modes on desktop and mobile.

## 0.0.7 - 2026-10-18

### Fixed

- Preserve existing ZIP Blobs and use explicit PEM and ZIP media types without changing file contents, filenames, or fullchain ordering.
- Release temporary download URLs after dispatch and clean up links and URLs when preparation fails.
- Show localized download errors, preserve form input for retries, and prevent duplicate ZIP generation while a download is being prepared.

### Tests

- Verify PEM bytes, ZIP Blob identity, media types, and cleanup on success and failure.
- Cover recovery from ZIP generation and download preparation failures, including Russian messages and mobile layout, alongside existing download and privacy scenarios.

## 0.0.6 - 2026-10-14

### Changed

- Accept PKCS#8, encrypted PKCS#8, and EC private key wrappers alongside existing RSA keys, and support the legacy CSR request label.
- Accept LF and CRLF line endings, surrounding whitespace, and a final newline while rejecting mismatched, nested, empty, and incomplete PEM blocks.
- Document supported PEM wrappers and line-ending behavior in English and Russian while preserving existing download filenames and fullchain ordering.

### Tests

- Add unit coverage for supported PEM wrappers and invalid boundaries.
- Cover new key and CSR downloads in individual files and both ZIP modes alongside the existing download, privacy, localization, and routing scenarios.

## 0.0.5 - 2026-08-13

### Added

- Add an English and Russian plain-language guide to certificates, keys, CSRs, chains, common certificate types, and file formats.
- Add an automatic heading-based contents column with nested levels, active-section highlighting, direct section links, and a collapsible mobile layout.

### Fixed

- Reload localized Markdown reliably when the interface language changes.
- Keep the desktop contents column permanently expanded and remove unnecessary overflow on short pages.

### Tests

- Cover the guide route, localized contents, heading levels, section links, desktop placement, and mobile behavior.

## 0.0.4 - 2026-08-04

### Changed

- Allow one or more intermediate certificates in chain order and make the root certificate optional while preserving the existing root-inclusive workflow.
- Build merged fullchains in the explicit domain, intermediate, and optional root order.
- Remove the obsolete local `gh-pages` deployment path in favor of validated tag-based GitHub Actions releases.
- Document certificate-chain order and ZIP behavior in English and Russian.

### Tests

- Cover individual component downloads, the existing root-inclusive archives, and fullchains with multiple intermediates and no root certificate.

## 0.0.3 - 2026-07-31

### Added

- Add continuous integration with pinned Node.js and Yarn versions, frozen dependency installation, linting, formatting, release checks, and browser tests.
- Add tag-based GitHub Pages deployment with version, tag ancestry, and quality gates.
- Display the build version in the localized footer.

## 0.0.2 - 2026-07-31

### Security

- Document that domains and PEM content stay in the current browser tab and clarify the limits of format validation.
- Add a Content Security Policy and a no-referrer policy for the static application.
- Disable raw HTML in Markdown, production debug logging, autocomplete, and spellcheck for sensitive PEM fields.

### Changed

- Persist the selected color theme locally and expose accessible theme-switch labels in English and Russian.
- Normalize regional browser locales such as `ru-RU` and `en-US` to the supported `RU` and `EN` interface languages.
- Display the localized author name and GitHub handle in the footer.
