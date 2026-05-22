# Bugs

## Open

### Jest cannot run TypeScript ESM test files

- What happened: `pnpm exec jest --runInBand` fails before executing tests.
- Expected behavior: Normalization and insurance-rule test suites should execute.
- Steps to reproduce: Run `pnpm exec jest --runInBand`.
- Impact on agent workflow: Regression coverage exists in files but cannot currently be used until the Jest/ts-jest module configuration is fixed.
- Suspected layer: Jest/ts-jest TypeScript ESM configuration.
- Current error: TS1295, "ECMAScript imports and exports cannot be written in a CommonJS file under 'verbatimModuleSyntax'."

## Resolved

### Side panel blank screen from Zod bundle import

- What happened: Playwright loaded `build/chrome-mv3-prod/sidepanel.html`, but the page rendered blank.
- Expected behavior: The side panel should render the address search, mock property result, provider status, ACORD prefill rows, missing questions, risk warnings, and copy action.
- Steps to reproduce: Build with `pnpm run build`, serve `build/chrome-mv3-prod`, and open `/sidepanel.html` in Playwright.
- Impact on agent workflow: The extension side panel was unusable because React failed before rendering UI.
- Suspected layer: Validation/bundling.
- Fix: Changed the Zod import in `src/lib/validation.ts` from named `z` import to namespace import.

### Mock fallback appeared disconnected from searched address

- What happened: Searching a custom address in mock mode still showed the sample formatted address.
- Expected behavior: In mock fallback mode, the UI should make it clear the user-entered address was accepted while provider data remains mocked.
- Steps to reproduce: Search `1600 Pennsylvania Ave NW, Washington, DC 20500` without Supabase public env vars configured.
- Impact on agent workflow: Agents could think the search failed or the frontend ignored the entered address.
- Suspected layer: Mock service.
- Fix: Mock property results now echo the trimmed searched address.

### Invalid searches did not show a visible error

- What happened: Very short/invalid address input could be submitted without a visible user-facing error.
- Expected behavior: The side panel should block obviously incomplete searches and explain what is needed.
- Steps to reproduce: Enter `abc` and click Search.
- Impact on agent workflow: Search intent was ambiguous and could look like an API connection issue.
- Suspected layer: Side-panel state/UI component.
- Fix: Added trimmed-address validation and visible error text.

### Sticky copy bar covered lower content

- What happened: The sticky Copy Summary action covered ACORD content in desktop and mobile initial viewport screenshots.
- Expected behavior: The copy action should not obscure review content.
- Steps to reproduce: Open the built side panel at 420x900 or 390x844 and inspect the initial viewport.
- Impact on agent workflow: Agents could miss or misread lower prefill rows.
- Suspected layer: UI layout.
- Fix: Changed the copy action container from sticky to normal document flow.

When adding bugs, include:

- What happened.
- Expected behavior.
- Steps to reproduce.
- Impact on agent workflow.
- Suspected layer.
