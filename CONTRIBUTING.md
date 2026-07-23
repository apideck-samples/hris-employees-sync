# Contributing

Thanks for your interest in improving this sample! It shows how to sync, onboard
and listen to HRIS employee events through Apideck's unified HRIS API. Bug fixes,
clarity improvements, and additional connector notes are all welcome.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

The sample ships with mock connectors that work without credentials. To exercise
the live path, copy `.env.example` to `.env.local` and add your Apideck
`APIDECK_API_KEY` and `APIDECK_APP_ID`.

## Before opening a PR

- `npm run build` and `npm run type-check` pass.
- `npm test` (Playwright) passes.
- Don't commit secrets. `.env*.local` is gitignored; never hard-code API keys.
- Ship fictional data only — no real customers, employees, or PII.

## Scope

This is a teaching sample, not a production integration. Favor clarity, and
mirror the real Apideck request/response shapes so the code is copy-pasteable.

By contributing, you agree that your contributions are licensed under the
project's [MIT license](./LICENSE).
