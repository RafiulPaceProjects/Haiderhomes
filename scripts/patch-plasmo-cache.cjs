// Layer: Tooling
// Purpose: Makes Plasmo's Parcel wrapper use filesystem cache instead of LMDB for local compatibility.
// Do not patch application source, provider integrations, or extension runtime behavior in this file.

const fs = require("node:fs")
const path = require("node:path")

const packageRoot = process.cwd()
const parcelCoreCandidates = [
  path.join(
    packageRoot,
    "node_modules",
    ".pnpm",
    "@plasmohq+parcel-core@0.1.11",
    "node_modules",
    "@plasmohq",
    "parcel-core",
    "dist",
    "index.js"
  )
]

const target = parcelCoreCandidates.find((candidate) => fs.existsSync(candidate))

if (!target) {
  console.warn("[patch-plasmo-cache] @plasmohq/parcel-core target not found; skipping.")
  process.exit(0)
}

const source = fs.readFileSync(target, "utf8")
const lmdbCachePattern = "new R.LMDBCache(u):new R.FSCache(r,u)"
const fsCacheReplacement = "new R.FSCache(r,u):new R.FSCache(r,u)"

if (source.includes(fsCacheReplacement)) {
  console.log("[patch-plasmo-cache] Plasmo cache patch already applied.")
  process.exit(0)
}

if (!source.includes(lmdbCachePattern)) {
  console.warn("[patch-plasmo-cache] Expected Plasmo cache pattern not found; skipping.")
  process.exit(0)
}

fs.writeFileSync(target, source.replace(lmdbCachePattern, fsCacheReplacement))
console.log("[patch-plasmo-cache] Plasmo cache patch applied.")
