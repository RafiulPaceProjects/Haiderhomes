# Paperclip Ops Layer Implementation Plan

> **For Hermes/Paperclip agents:** Use this plan to turn Property Risk Copilot into a Paperclip-controlled production-ready project. Keep changes small, verified, and documented in `Brain/`.

**Goal:** Put Paperclip above Property Risk Copilot as the always-on control plane that plans work, assigns agents, verifies quality, catches bugs, runs recurring checks, and keeps the deployed app production-ready.

**Architecture:** Paperclip runs as a separate control-plane service. The HaiderHomes app remains the product repo: Plasmo Chrome extension + Supabase Edge Functions. Paperclip agents operate on this repo via local adapters with `cwd=/Users/rafiul/Documents/HaiderHomes`, use issues/routines for recurring production checks, and enforce `pnpm qa` plus live backend smoke checks before shipping.

**Tech Stack:** Paperclip (`npx paperclipai`), local agent adapter (`hermes_local`, `codex_local`, `claude_local`, or `opencode_local`), Plasmo, React/TypeScript, Supabase Edge Functions, Jest, GitHub Actions, optional host process manager for deployed Paperclip.

---

## Operating Model

Paperclip should not be embedded into the extension bundle. It should run beside the app as the manager/company control plane.

Recommended company:
- Name: `HaiderHomes Property Risk Copilot`
- Mission: `Keep Property Risk Copilot production-ready for property insurance agents: reliable searches, safe underwriting language, fast side-panel UX, passing QA, and healthy live backend.`

Recommended agents:
1. `CEO / Product Lead`
   - Owns roadmap, priority, user-facing decisions, and delegation.
2. `CTO / Technical Architect`
   - Owns architecture, technical plans, reviews, and release decisions.
3. `Frontend Lead`
   - Owns Plasmo/React side-panel UI, popup, Agent Chat, and UX polish.
4. `Backend Engineer`
   - Owns Supabase Edge Functions, migrations, API proxies, deployment, and secrets.
5. `QA / Release Manager`
   - Runs `pnpm ready:prod`, `pnpm qa`, live smoke tests, browser checks, and release readiness.
6. `Backend / Data Integrations Engineer`
   - Owns provider contracts, RentCast/FEMA/USGS/Google/Zillow-compatible integrations, rate limits, and normalization.
7. `Security / Insurance Domain Reviewer`
   - Reviews secret hygiene, privacy, ACORD wording, missing questions, underwriting caveats, and ensures the app never invents answers.

Recommended routines:
1. `Daily Production Readiness Check`
   - Schedule: every day morning.
   - Commands: `pnpm qa`, inspect git status, review Brain/BUGS.md open section.
2. `Live Backend Smoke Check`
   - Schedule: every 6-12 hours when deployed credentials are configured.
   - Command: `pnpm smoke:live` with Supabase public env vars and a known test address.
3. `Dependency / Security Review`
   - Schedule: weekly.
   - Commands: package audit/update review, no secrets in bundle, dependency drift summary.
4. `Roadmap Grooming`
   - Schedule: weekly.
   - Reads: Brain/ROADMAP.md, Brain/BUGS.md, Brain/IDEAS.md, recent Paperclip issues.

---

## Phase 1: Prepare the app repo for Paperclip control

### Task 1: Add Paperclip agent instructions for this repo

**Objective:** Give every Paperclip-run coding agent stable project rules.

**Files:**
- Create: `AGENTS.md`
- Reference: `Brain/PROJECT_CONTEXT.md`
- Reference: `Brain/DEV_NOTES.md`

**Content requirements:**
- State that `Brain/` is source of truth.
- Require `pnpm qa` before handoff.
- Forbid secrets in extension bundle.
- Require provider keys only in Supabase Edge Function secrets.
- Preserve unknowns; never convert missing data into no.
- Market value is not replacement cost.
- FEMA/USGS context is not underwriting truth.
- Document bugs in `Brain/BUGS.md`.

**Verification:**
- `test -f AGENTS.md`
- `grep -q "Brain" AGENTS.md`

### Task 2: Add CI that matches local QA

**Objective:** Make production readiness visible outside local machine.

**Files:**
- Create: `.github/workflows/qa.yml`

**Workflow:**
- Checkout.
- Setup Node 20.
- Setup pnpm 9.
- Install with frozen lockfile.
- Run `pnpm typecheck`.
- Run `pnpm test`.
- Run `pnpm build`.

**Verification:**
- `pnpm qa` passes locally.
- `git status --short` shows the workflow file.

### Task 3: Add a production readiness script

**Objective:** Give Paperclip QA a single cheap command for repo health.

**Files:**
- Create: `scripts/production-readiness.cjs`
- Modify: `package.json`

**Behavior:**
- Check required project files exist.
- Check `.env` is not committed.
- Check `PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false` expectation is documented for production.
- Run or instruct on `pnpm qa`.

**Package script:**
- Add `"ready:prod": "node scripts/production-readiness.cjs"`.

**Verification:**
- `pnpm ready:prod`
- `pnpm qa`

---

## Phase 2: Install and configure Paperclip

### Task 4: Install/start Paperclip locally

**Objective:** Get the control plane running.

**Command:**
```sh
npx paperclipai onboard --yes
npx paperclipai run
```

**Expected:**
- Paperclip UI available at `http://localhost:3100` in local trusted mode.
- Embedded PostgreSQL state stored under `~/.paperclip/instances/default/` unless configured otherwise.

**Verification:**
```sh
curl http://localhost:3100/api/health
```

### Task 5: Create company and goals

**Objective:** Model HaiderHomes as a Paperclip company.

**Manual/UI or API setup:**
- Company: `HaiderHomes Property Risk Copilot`
- Root goal: `Keep Property Risk Copilot production-ready and useful for property insurance agents.`
- Projects:
  - `Production Readiness`
  - `Live Backend Integrations`
  - `Extension UX`
  - `Insurance Domain Safety`

**Verification:**
- Company dashboard shows projects/goals.

### Task 6: Create local coding agents

**Objective:** Let Paperclip assign work to local agents that operate in this repo.

**Agent adapter config:**
- Adapter: start with the local adapter available and authenticated on this machine (`hermes_local`, `codex_local`, `claude_local`, or `opencode_local`).
- `cwd`: `/Users/rafiul/Documents/HaiderHomes`
- Runtime: wake on assignment enabled.
- Optional timer: short only for QA/release agents; avoid expensive constant coding loops.

**Required prompt template content:**
- Read `AGENTS.md` and `Brain/PROJECT_CONTEXT.md` first.
- Work only in `/Users/rafiul/Documents/HaiderHomes`.
- Use `pnpm qa` for final verification.
- Update `Brain/BUGS.md` when fixing bugs.
- Do not expose secrets.

**Verification:**
- Use adapter test environment in Paperclip UI.
- Trigger manual wakeup.
- Confirm run logs and status are recorded.

---

## Phase 3: Convert production work into Paperclip issues

### Task 7: Seed initial issues

**Objective:** Give agents useful starting work.

**Create issues:**
1. `Add CI workflow for typecheck/test/build`
2. `Configure RentCast Supabase secret and verify live provider statuses`
3. `Add Google Geocoding provider implementation behind Supabase Edge Function`
4. `Add RCE provider research and architecture plan`
5. `Harden AI chat provider adapter before enabling multiple providers`
6. `Add live backend smoke test routine`
7. `Review ACORD prefill wording for underwriting safety`

**Verification:**
- Issues appear under the right projects/goals.
- Each has one assignee and clear acceptance criteria.

### Task 8: Create routines

**Objective:** Make Paperclip keep the app watched continuously.

**Routines:**
- Daily production readiness: creates issue assigned to QA.
- Live backend smoke check: creates issue assigned to QA/integration agent.
- Weekly roadmap/bugs review: creates issue assigned to CEO/Product Lead.

**Verification:**
- Routine run creates a tracked issue.
- Assigned agent wakes and posts result.

---

## Phase 4: Deployment strategy

### Task 9: Decide where Paperclip runs when deployed

**Objective:** Keep Paperclip always-on in production without mixing it into the Chrome extension.

**Recommended options:**
1. Local Mac + Tailscale/private auth for near-term operator control.
2. VPS with authenticated/public Paperclip behind HTTPS reverse proxy.
3. Private server with `PAPERCLIP_DEPLOYMENT_MODE=authenticated` and `PAPERCLIP_BIND=lan`/tailnet.

**Important:** Paperclip local CLI adapters run on the host and need access to the repo and authenticated CLIs. If Paperclip runs on a VPS, the repo and agent CLIs must exist there too, or use HTTP/process adapters that call a separate worker.

**Verification:**
- Paperclip survives restart.
- Board login works if authenticated mode.
- Agents can access the HaiderHomes repo path on that host.

### Task 10: Add production monitoring outputs

**Objective:** Make agent reports useful for operator decisions.

**Expected recurring report format:**
- Status: green/yellow/red.
- Last `pnpm qa` result.
- Last live smoke result.
- Open bugs.
- New risks.
- Recommended next issue.

**Verification:**
- Daily routine posts one concise report.

---

## Immediate Acceptance Criteria

Paperclip is successfully “on top” of HaiderHomes when:

1. Paperclip UI is running and reachable.
2. A HaiderHomes company exists with goals/projects.
3. At least one local coding agent has `cwd=/Users/rafiul/Documents/HaiderHomes` and passes adapter test.
4. Paperclip can create/assign an issue and wake the agent.
5. The agent can run `pnpm qa` and report results in the issue.
6. A recurring routine creates a QA issue automatically.
7. Production deployment mode is selected: local trusted, authenticated private, or authenticated public.

---

## Current repo observations from 2026-05-22

- `pnpm qa` currently passes after fixing AI provider typing/import issues.
- Git has untracked files related to AI providers and testing docs.
- `Brain/ROADMAP.md` says GitHub Actions CI exists/planned, but no `.github/workflows/*.yml` files were found in this working tree.
- Production should keep `PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false`.
- Live provider quality depends on Supabase secrets: `RENTCAST_API_KEY`, `GOOGLE_MAPS_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.
