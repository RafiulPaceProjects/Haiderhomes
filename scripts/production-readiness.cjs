#!/usr/bin/env node

const fs = require("node:fs")
const path = require("node:path")

const root = process.cwd()
let failed = false

function check(condition, okMessage, failMessage) {
  if (condition) {
    console.log(`OK   ${okMessage}`)
    return
  }

  failed = true
  console.error(`FAIL ${failMessage}`)
}

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath))
}

check(exists("README.md"), "README.md exists", "README.md is missing")
check(exists("AGENTS.md"), "AGENTS.md exists for Paperclip/local agents", "AGENTS.md is missing")
check(exists("Brain/PROJECT_CONTEXT.md"), "Brain project context exists", "Brain/PROJECT_CONTEXT.md is missing")
check(exists("Brain/PAPERCLIP_OPS_PLAN.md"), "Paperclip ops plan exists", "Brain/PAPERCLIP_OPS_PLAN.md is missing")
check(exists("src/sidepanel.tsx"), "side panel entry exists", "src/sidepanel.tsx is missing")
check(exists("supabase/functions/property-search/index.ts"), "property-search edge function exists", "property-search edge function is missing")
check(exists(".github/workflows/qa.yml"), "GitHub Actions QA workflow exists", ".github/workflows/qa.yml is missing")

const gitignore = exists(".gitignore") ? fs.readFileSync(path.join(root, ".gitignore"), "utf8") : ""
check(gitignore.split(/\r?\n/).includes(".env"), ".env is ignored", ".env is not explicitly ignored")

const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
check(Boolean(packageJson.scripts?.qa), "package script qa exists", "package script qa is missing")
check(Boolean(packageJson.scripts?.["ready:prod"]), "package script ready:prod exists", "package script ready:prod is missing")
check(Boolean(packageJson.scripts?.["smoke:live"]), "package script smoke:live exists", "package script smoke:live is missing")

const readme = exists("README.md") ? fs.readFileSync(path.join(root, "README.md"), "utf8") : ""
check(
  readme.includes("PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false"),
  "README documents production mock fallback disabled",
  "README should document PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false for production"
)

console.log("")
console.log("Next required gate before release: pnpm qa")
console.log("Optional live backend gate: pnpm smoke:live with Supabase public env vars")

if (failed) {
  process.exit(1)
}
