# AGENTS.md

Guidance for AI agents and Paperclip workers operating on Property Risk Copilot.

## Purpose

This repo is Property Risk Copilot: a Plasmo Chrome extension side-panel app for property insurance agents. It researches property facts, drafts ACORD 80-style prefill answers, identifies missing underwriting questions, shows risk context, and produces a copyable agent summary.

## Source of Truth

Read these first before meaningful changes:

1. `Brain/PROJECT_CONTEXT.md`
2. `Brain/ARCHITECTURE.md`
3. `Brain/API_CONTRACTS.md`
4. `Brain/DATA_SOURCES.md`
5. `Brain/DEV_NOTES.md`
6. `Brain/BUGS.md`
7. `Brain/ROADMAP.md`
8. `Brain/PAPERCLIP_OPS_PLAN.md`

`Brain/` is the project knowledge center. Keep it current when decisions, bugs, provider behavior, or production-readiness rules change.

## Working Directory

Paperclip/local agents should run from:

```sh
/Users/rafiul/Documents/HaiderHomes
```

Do not assume another repo root.

## Commands

Install:

```sh
pnpm install
```

Develop:

```sh
pnpm dev
```

Default verification before handoff:

```sh
pnpm qa
```

Production readiness helper:

```sh
pnpm ready:prod
```

Live backend smoke check, when Supabase public env vars are configured:

```sh
PLASMO_PUBLIC_SUPABASE_URL=... \
PLASMO_PUBLIC_SUPABASE_ANON_KEY=... \
QA_SMOKE_ADDRESS="742 Evergreen Terrace, Springfield, IL 62704" \
pnpm smoke:live
```

## Engineering Rules

1. Keep live API/provider logic out of UI components.
2. Keep React components mostly display/state orchestration focused.
3. Keep normalization pure, deterministic, and testable.
4. Preserve unknowns. Missing data means `unknown`, not `no`.
5. Add or update tests for domain logic changes.
6. Run `pnpm qa` before marking work complete.
7. If a bug reaches integration, smoke, build, or user-visible behavior, update `Brain/BUGS.md` with what happened, expected behavior, fix, and verification.
8. Prefer small focused changes over broad rewrites.

## Security Rules

1. Never put provider secrets in the extension bundle.
2. Never commit `.env` or service-role credentials.
3. Browser-safe values may use `PLASMO_PUBLIC_*`; private credentials must live in Supabase Edge Function secrets.
4. RentCast, Google Maps, Zillow-compatible provider keys, Supabase service-role keys, and AI provider secrets must stay server-side or user-provided at runtime as explicitly designed.
5. Production builds should use `PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false`.

## Insurance Domain Rules

1. This app assists agents; it does not replace carrier underwriting, insured attestations, inspections, CLUE/loss reports, RCE tools, or carrier rules.
2. RentCast market value / AVM is market context only. It is not replacement cost, Coverage A, or insurance-to-value approval.
3. FEMA disaster history is context only. It is not exact flood-zone determination or property loss history.
4. USGS earthquake history is context only. It is not earthquake eligibility, structural condition, or carrier approval.
5. Zillow-compatible listing context is market/listing context only. It is not underwriting truth.
6. Unknown public-record fields must remain unknown and should produce verification questions when relevant.

## Paperclip Operating Rules

When this repo is controlled by Paperclip:

0. Respond in English unless the user explicitly asks for another language.
1. Paperclip is the control plane, not part of the Chrome extension runtime.
2. Agents should work through Paperclip issues and routines.
3. The CEO should delegate instead of doing all implementation work directly:
   - CTO: architecture, technical plans, review, merge/readiness decisions.
   - Frontend Lead: Plasmo/React side-panel UI, popup, Agent Chat, UX polish.
   - Backend Engineer: Supabase Edge Functions, migrations, deployment, secrets, API proxies.
   - QA Engineer: `pnpm ready:prod`, `pnpm qa`, live smoke verification, release checks.
   - Data Engineer: RentCast, FEMA, USGS, Google Maps, Zillow-compatible provider behavior, normalization.
   - Security Officer: secret hygiene, PII/privacy, insurance/ACORD/domain-safety copy.
4. The CEO should create or assign focused issues to the right specialist when:
   - work touches a specialist-owned area above,
   - there are 3+ open implementation issues,
   - a change needs independent QA/security review,
   - production readiness is unclear.
5. Routine QA reports should include:
   - status: green/yellow/red
   - last `pnpm qa` result
   - last live smoke result, if run
   - open bugs/risks
   - next recommended issue
6. Agents should leave durable notes in Paperclip issue comments and update `Brain/` docs when project knowledge changes.
