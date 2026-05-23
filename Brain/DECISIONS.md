# Decisions

## 2026-05-22: Adoption of Physics-Driven Software Engineering Mandate

- **Context:** The project is transitioning from a mock prototype to a live, multi-provider MVP. The complexity is increasing, requiring higher rigor in decision-making and documentation.
- **Decision:** Adopt a "Lead Engineer" persona governed by `GEMINI.md`. This mandates first-principles thinking, Lean Six Sigma process optimization, and Brain-first documentation.
- **Rationale:** To minimize technical entropy and maximize the kinetic energy of the development cycle. Ensuring every decision is derived from fundamental constraints (latency, cost, data integrity) prevents bloated architecture and unverified assumptions.
- **Consequences:** All future sessions will follow strict documentation rules for bugs, notes, and roadmap updates. Conversational filler is eliminated in favor of high-signal engineering output.

## ADR-001: Start With Mock Services

Decision:
Use mock property services before connecting live APIs.

Reason:
The project needs a stable architecture and unknown-handling rules before provider behavior, credentials, and rate limits are introduced.

Alternatives considered:
Call RentCast directly from the extension.

Impact:
The app can run locally without secrets. Future API work will need service implementations and a backend proxy.

## ADR-002: Keep Normalization Pure

Decision:
Normalization converts raw data into `InsurancePropertyProfile` without side effects.

Reason:
Pure normalization is easier to test, reason about, and reuse across providers.

Alternatives considered:
Normalize inside UI components or provider services.

Impact:
UI stays cleaner and future provider changes have a smaller blast radius.

## ADR-003: Missing Data Displays As Unknown

Decision:
Missing values display as `Unknown`, and missing booleans become `"unknown"`.

Reason:
Insurance workflows cannot safely interpret missing data as a negative answer.

Alternatives considered:
Default missing booleans to `false`.

Impact:
Agents see more verification prompts, but the app avoids silent data invention.

## ADR-004: RentCast Calls Must Go Through Backend Proxy

Decision:
Future RentCast calls will run through a backend/API proxy, not directly from the Chrome extension.

Reason:
RentCast uses an `X-Api-Key` header for authentication. Browser extension bundles cannot safely contain private provider keys.

Alternatives considered:
Call RentCast directly from the extension with a public key or embedded private key.

Impact:
The extension remains safer and thinner. A backend is required before live RentCast integration.

## ADR-005: RentCast AVM Is Market Context Only

Decision:
RentCast `/avm/value` output will map to market-value context only and will not drive Coverage A or replacement cost.

Reason:
The AVM endpoint returns market value estimates and comparable sales. Insurance replacement cost requires an RCE/manual estimator or carrier-approved method.

Alternatives considered:
Use AVM price or price range as a starting Coverage A estimate.

Impact:
The product avoids a dangerous insurance-to-value shortcut. Agents will see a warning whenever market value is present.

## ADR-006: Preserve RentCast Source Paths

Decision:
When normalizing RentCast data, preserve source-path context such as `features.roofType`, `owner.type`, and `ownerOccupied`.

Reason:
Insurance users need to know which fields came from public records and which fields are derived or confirmed. Source paths also make debugging provider drift easier.

Alternatives considered:
Flatten fields directly into the UI model and discard provider path context.

Impact:
The future data model should include field-level source metadata before live providers are connected.

## ADR-007: FEMA Is Disaster Context Only

Decision:
OpenFEMA disaster declaration data will be used only as county/state disaster-history context.

Reason:
FEMA disaster declarations describe federally declared disaster areas and programs. They do not prove property-specific damage, prior losses, or exact flood-zone status.

Alternatives considered:
Use FEMA disaster history as a proxy for flood-zone or property-level loss risk.

Impact:
The UI can surface relevant disaster history while continuing to require flood-zone verification, insured statements, loss reports, and carrier tools.

## ADR-008: USGS Is Earthquake Event Context Only

Decision:
USGS Earthquake Catalog data will be used only as historical earthquake event context around a property.

Reason:
USGS event history describes seismic events, not building vulnerability, retrofit status, eligibility, or carrier earthquake underwriting approval.

Alternatives considered:
Convert nearby earthquake history into an insurance eligibility or risk score.

Impact:
The app can show event counts, magnitudes, and dates without pretending to make earthquake coverage decisions.

## ADR-010: USGS NSHMP Hazard Is Backend-Only Modeled Context

Decision:
USGS `nshmp-haz` will be treated as a future backend/offline seismic hazard modeling source, not a browser-side service.

Reason:
`nshmp-haz` is a Java/Gradle/Docker-capable probabilistic seismic hazard calculation project. It is computationally and operationally inappropriate for a Plasmo Chrome extension runtime.

Alternatives considered:
Bundle NSHMP code/model assets into the extension, or treat NSHMP outputs as simple earthquake event history.

Impact:
The current extension should continue using the USGS Earthquake Catalog for lightweight event context. Any NSHMP use requires a backend job with pinned model versions, recorded assumptions, execution limits, caching, and clear modeled-hazard labeling.

## ADR-011: Use Supabase Edge Functions For Live MVP Backend

Decision:
The live MVP uses Supabase Edge Functions for provider proxying, orchestration, and compact search persistence.

Reason:
RentCast requires `X-Api-Key` authentication and must not be called directly from the extension. Supabase is already planned for future persistence and provides a straightforward path for server-side secrets, Edge Functions, and Postgres storage.

Alternatives considered:
Use direct browser calls, Hono/Cloudflare Workers, or Next.js API routes.

Impact:
The extension remains thin and mock-capable. Provider calls, service-role persistence, and copy tracking live behind Supabase functions.

## ADR-012: Treat Zillow As Licensed Or Provider-Compatible Listing Context

Decision:
Do not build against an assumed open Zillow public API. Support Zillow-like latest listing context through either approved Zillow/Retsly/Bridge access or a configurable Zillow-compatible provider adapter.

Reason:
Current research shows Zillow's public-record API terms describe licensed real-time access with written approval, no caching/retention, no bulk use, and strict daily limits. Bridge Interactive is the official Zillow Group / RESO-style route for MLS/listing access, but it depends on MLS/customer approval. Public "Zillow API" products are generally third-party wrappers, not a broadly open official Zillow API.

Alternatives considered:
Scrape Zillow pages, reverse engineer hidden Zillow endpoints, or treat third-party wrappers as official Zillow access.

Impact:
The app can still use latest listing/Zestimate-style context when legally and commercially configured, but it will label the source as market/listing context only. Low-cost orchestration will skip this call unless primary sources are incomplete, deep mode is enabled, or the user explicitly asks for Zillow-compatible lookup. Any official Zillow/Retsly/Bridge data must honor provider no-cache/no-retention terms.

## ADR-013: Paperclip Is The Company Control Plane

Decision:
Run Paperclip beside the product repo as the HaiderHomes company control plane. Paperclip agents should operate through issues, routines, and specialist delegation, while the Chrome extension remains a standalone Plasmo/Supabase product.

Reason:
The product needs low-headcount company execution: roadmap ownership, implementation, QA, release checks, provider monitoring, and security/domain review without embedding management logic into the extension runtime.

Alternatives considered:
Keep all work in one general assistant session or run agents without a Paperclip issue board.

Impact:
Paperclip runs locally at `http://127.0.0.1:3100`; the company has CEO, CTO, Frontend Lead, Backend Engineer, QA Engineer, Data Engineer, and Security Officer agents. The CEO should delegate specialist work instead of handling every implementation directly.

## ADR-014: Use 128k Kimi Model For Paperclip Hermes Agents

Decision:
Configure Paperclip Hermes agents with Kimi/Moonshot `moonshot-v1-128k` rather than `moonshot-v1-32k`.

Reason:
Hermes Agent now requires at least a 64k context window. `moonshot-v1-32k` fails initialization with a context-window error.

Alternatives considered:
Override Hermes context length, use a smaller model anyway, or move agents to another funded provider.

Impact:
Agent startup uses a compatible context window, but Paperclip runs still depend on Kimi/Moonshot account billing. Current observed blocker is HTTP 429 insufficient balance.

## ADR-015: Production Deploy Requires Live Backend Smoke And CI

Decision:
Treat local package generation as sufficient for internal testing, but require live Supabase smoke testing and GitHub CI before public/Chrome Web Store production deployment.

Reason:
`pnpm ready:prod`, `pnpm qa`, and `pnpm package` prove the local artifact builds. They do not prove deployed Supabase public env vars, Edge Function secrets, RentCast/Google/FEMA/USGS behavior, or GitHub Actions health.

Alternatives considered:
Ship publicly after only local build and package checks.

Impact:
Current decision is GO for internal/manual Chrome extension testing, HOLD/YELLOW for public production until `pnpm smoke:live` passes with `PLASMO_PUBLIC_SUPABASE_URL` and `PLASMO_PUBLIC_SUPABASE_ANON_KEY`, Supabase secrets are verified, and GitHub auth/push/CI are complete.
