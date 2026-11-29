<p align="center">
  <img src="public/android-chrome-192x192.png" width="160" height="160" alt="SSL Parcel" />
</p>

# SSL Parcel

**English** · [Русский](README.ru.md)

Prepare a complete set of certificate and private key files for your server, directly in your browser.

Paste your existing PEM text, choose separate certificates or a combined fullchain, and download individual files or one ZIP archive. SSL Parcel packages your files locally; it does not issue certificates or install them on your server.

**[Open SSL Parcel](https://ssl.phoenixweiss.me/)** · [Certificate guide](https://ssl.phoenixweiss.me/#/guide) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

![SSL Parcel workspace with component navigation, a PEM editor, and ZIP contents](docs/images/workspace.png)

## Features

- Domain certificates, multiple intermediate certificates, private keys, optional roots, and CSRs.
- Individual PEM downloads and ZIP archives with separate certificates or a combined fullchain.
- Component format statuses and a preview of the files in your ZIP.
- English and Russian interfaces, light and dark themes, and a responsive layout.
- An illustrated guide to certificate chains, file formats, and fullchain bundles.
- Browser-only processing with no backend, analytics, or telemetry.

## How to use

1. Enter your domain; it is used in downloaded filenames.
2. Select a component and paste its PEM text. Add the domain certificate and private key for a ZIP bundle.
3. Add intermediate certificates in chain order. Include a root only when your target system requires it; include a CSR only if you want to keep it in the archive.
4. Choose separate certificates or a combined fullchain and review the filenames.
5. Download the ZIP or individual files. Check the certificate, key, and server configuration before installation.

For `example.com`, separate mode can produce `example.com.domain.crt`, `example.com.intermediate.crt`, and `example.com.private.key`. Merged mode combines the certificates into `example.com.fullchain.crt`, keeping the key separate. The archive is named `example_com_ssl_chain.zip`.

## Privacy and validation limits

The domain and PEM content stay in memory in the current browser tab. The app does not upload, log, or persist them. Reloading or closing the tab clears the input; only language and theme preferences are stored locally. Use a trusted local or official copy of the application when handling a production private key.

Format statuses check PEM boundary markers and basic domain syntax. They do **not** verify certificate authenticity, expiry, domain coverage, chain trust, or whether a certificate, CSR, and private key match. Use certificate tooling and your server documentation for those checks.

## Supported PEM formats

| Component        | Accepted labels                                                                      |
| ---------------- | ------------------------------------------------------------------------------------ |
| Certificates     | `CERTIFICATE`                                                                        |
| Private keys     | `RSA PRIVATE KEY`, `PRIVATE KEY` (PKCS#8), `ENCRYPTED PRIVATE KEY`, `EC PRIVATE KEY` |
| Signing requests | `CERTIFICATE REQUEST`, `NEW CERTIFICATE REQUEST`                                     |

LF and CRLF, surrounding whitespace, and a final newline are accepted. BEGIN and END labels must match. Only the intermediate field accepts multiple blocks. Encrypted keys are packaged without decryption or a password prompt. DER, P7B, PFX, and P12 conversion is not supported.

Browsers normalize textarea line endings to LF. Individual downloads and separate ZIP entries preserve the resulting field content. Fullchain trims each certificate field, joins the domain certificate, intermediates, and optional root with LF, and adds a final LF. Multiple intermediates retain the order entered. Private keys and CSRs never become part of fullchain.

## Local development

Requires Node.js **22.12.x** and Yarn Classic **1.22.22**.

```sh
git clone git@github.com:phoenixweiss/SSL-Parcel.git
cd SSL-Parcel
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn install --frozen-lockfile
yarn dev
```

| Command             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `yarn dev`          | Start Vite with hot reload               |
| `yarn build`        | Build static assets in `dist/`           |
| `yarn preview`      | Preview the production build locally     |
| `yarn lint`         | Check JavaScript and Vue code            |
| `yarn format:check` | Check formatting without modifying files |
| `yarn test:unit`    | Run unit tests                           |
| `yarn test:browser` | Build and run headless browser tests     |
| `yarn quality`      | Run all release checks                   |

Install Chromium before running browser tests:

```sh
yarn playwright install --with-deps --only-shell chromium
```

Tests use synthetic PEM data. Never add production keys, certificates, or CSRs to fixtures, logs, or issues.

## Project structure

- `src/components/` — component editors, downloads, and preferences.
- `src/stores/global.js` — in-memory domain and PEM input.
- `src/data/certs.yaml` — component definitions and filenames.
- `src/lib/` — format validation, file handling, and Markdown rendering.
- `src/content/illustrations/` — reviewed, localized article illustrations.
- `public/pages/` and `public/translations/` — synchronized English and Russian content.
- `tests/` — unit, browser, localization, and release checks.

Built with Vue 3, Pinia, Vite, Pico CSS, Sass, i18next, markdown-it, and JSZip. All application assets are served locally from the site origin.

## Releases

Development happens on `dev`; releases are published from `main` using Bumpster and semantic version tags (`vMAJOR.MINOR.PATCH`). `VERSION` and `package.json` must agree, and each release has an entry in [CHANGELOG.md](CHANGELOG.md).

GitHub Actions validates the tag, its ancestry on `main`, and the full quality suite before deploying the static artifact to GitHub Pages at **https://ssl.phoenixweiss.me/**. There is no local deploy command. The project was previously called SSL Chain Merger.

## Contributing

Keep PEM processing entirely client-side and avoid adding dependencies without a clear need. Update both localizations together, use synthetic data for tests, and run `yarn quality` before submitting changes. Do not include sensitive data in bug reports; describe the issue with a synthetic example.

Created by [Pavel Tkachev (@phoenixweiss)](https://github.com/phoenixweiss). Licensed under [MIT](LICENSE).
