# Bugs

## Open

When adding bugs, include:

- What happened.
- Expected behavior.
- Steps to reproduce.
- Impact on agent workflow.
- Suspected layer.

## Resolved

### Jest cannot run TypeScript ESM test files

- What happened: `pnpm exec jest --runInBand` failed with TS1295 due to `verbatimModuleSyntax` conflicts.
- Expected behavior: Normalization and insurance-rule test suites should execute.
- Fix: Set `"verbatimModuleSyntax": false` in `tsconfig.jest.json` and used `ts-jest/presets/default-esm`.
- Verified on: 2026-05-22.

### Side panel blank screen from Zod bundle import

- What happened: Playwright loaded `build/chrome-mv3-prod/sidepanel.html`, but the page rendered blank.
- Fix: Changed the Zod import in `src/lib/validation.ts` from named `z` import to namespace import.

### Mock fallback appeared disconnected from searched address

- What happened: Searching a custom address in mock mode still showed the sample formatted address.
- Fix: Mock property results now echo the trimmed searched address.

### Invalid searches did not show a visible error

- What happened: Very short/invalid address input could be submitted without a visible user-facing error.
- Fix: Added trimmed-address validation and visible error text.

### Sticky copy bar covered lower content

- What happened: The sticky Copy Summary action covered ACORD content in desktop and mobile initial viewport screenshots.
- Fix: Changed the copy action container from sticky to normal document flow.
