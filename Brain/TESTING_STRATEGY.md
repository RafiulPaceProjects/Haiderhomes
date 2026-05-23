     1|# Testing Mandate: Physics-Driven Validation
     2|
     3|Testing is not an overhead task; it is the **gravity** that keeps the system stable. In the Property Risk Copilot, we employ a "Lean Six Sigma" testing philosophy: prioritize validation where it has the highest impact on reliability, and minimize redundant, low-entropy test surface area.
     4|
     5|## The Testing Hierarchy
     6|
     7|1.  **Structural Integrity (Static Analysis & Types)**:
     8|    *   `tsc --noEmit` is our first line of defense. Type safety prevents systemic failures at compile-time. If it doesn't pass type-checking, it doesn't exist in our physics model.
     9|2.  **Domain Logic (Unit Tests - Jest)**:
    10|    *   Focus exclusively on pure functions (e.g., `normalize-property.ts`, `insurance-rules.ts`).
    11|    *   **Rule:** If it doesn't have internal complexity, it doesn't need unit testing. Avoid testing trivial wrappers.
    12|3.  **Edge Orchestration (Smoketests)**:
    13|    *   `smoke-live-backend.cjs` is our "physics-in-the-wild" validator. It exercises the actual Edge Function stack.
    14|    *   **Goal:** Ensure the provider orchestrator correctly dispatches to RentCast, FEMA, and USGS without crashing.
    15|4.  **Integration (Playwright UI)**:
    16|    *   Browser state management is the most fragile part of the extension. Playwright tests should simulate the complete user journey: *Enter Address -> Search -> Receive Normalized Result -> Verify Prefill -> Trigger Copy*.
    17|    *   **Goal:** Validate that UI state (loading, error, success) correctly transitions according to the backend response.
    18|
    19|## First-Principles Guidelines
    20|
    21|*   **Entropy Minimization:** Never add a test file just for coverage metrics. Every test must prevent a specific, realistic regression.
    22|*   **Kinetic Validation:** Favor integration tests that cover a whole "physical" path through the system (e.g., orchestrator dispatch) over mocking every internal function call.
    23|*   **Decoupled Orchestration:** Keep tests for UI state separate from tests for domain logic. UI tests should mock the API service; domain tests should mock the raw provider payloads.
    24|
    25|## Operational Rules
    26|
    27|- Always verify `pnpm qa` before finalizing a feature.
    28|- BUGS.md must document the *what*, *why*, and *fix* for any failure that reaches integration/smoketest.
    29|- Use `pnpm run test` for unit tests; use `node scripts/smoke-live-backend.cjs` for production-environment sanity.
    30|- **NEVER** suppress errors. Fix the underlying physics of the failure.
    31|
