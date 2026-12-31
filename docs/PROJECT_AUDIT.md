# Project Audit: AFNM 0.7.27 Preparation

**Audit date:** 2026-12-31  
**Requested target:** Ascend From Nine Mountains 0.7.27  
**Current repository baseline:** `afnm-types@0.7.23`, metadata game version `0.7.23`

## Executive summary

This repository is a TypeScript/webpack mod scaffold, not a game runtime. Its typed ModAPI contract, documentation, lockfiles, generated metadata, and example copy are all pinned to 0.7.23. The installed declarations available in this checkout are `afnm-types@0.7.23` and declare `GAME_VERSION = "0.7.23"`.

The installed AFNM runtime could not be inspected in this environment. `scripts/installed-game-runtime.js summary` did not find an install at its standard paths; the visible `C:\SteamLibrary\steamapps` did not expose an AFNM `common` directory. `bun` is also unavailable in the shell, so Bun aliases and the normal validation pipeline could not run. Therefore no claim that 0.7.23 APIs remain compatible with 0.7.27 is justified. Updating only version strings would conceal this unknown.

No implementation or dependency changes were made for this audit. This report is the only intended project change.

## Repository architecture

| Area | Files | Responsibility |
|---|---|---|
| Bootstrap and metadata | `src/mod.ts`, `scripts/mod-package.js`, `package.json` | Mod-loader entry point; webpack injects metadata. Build/package game version currently comes from `afnm-types/dist/gameVersion.js`, with a `package.json` fallback if that file is absent. |
| Runtime example | `src/modContent/index.ts` | Installs an example options panel, global-flag setting, snapshot subscription, and debug registry. It is template behavior, not a real mod feature. |
| Pure logic | `src/modContent/config.ts`, `src/modContent/config.test.ts` | Numeric-flag config normalization and its unit tests, kept separate from browser globals. |
| Type boundary | `src/global.d.ts`, `src/modApi.contract.ts`, `tsconfig.json` | Global `window`/metadata declarations and compile-time API shape checks. The contract is compiled but not imported by the bundle. |
| Build and package | `webpack.config.js`, `scripts/copy-translations.js`, `scripts/zip-dist.js`, `scripts/validate-package.js` | Bundle TypeScript, stage locale JSON, write generated package metadata, zip, and check the result. React/ReactDOM/MUI are webpack externals. |
| Translation tooling | `afnm-extract-translations`, `translations/` | Build pre-step extracts strings and creates `template.json`/`metadata.json`; post-step copies locale JSON while excluding those generated files. Current translations directory contains only the generated template and metadata, with no authored locale file. |
| Runtime oracle | `scripts/installed-game-runtime.js` | Selectively extracts runtime JS from `resources/app.asar`, reports version and heuristic API-presence checks, and searches extracted JS with `rg` or a Node fallback. |
| Publishing | `DESCRIPTION.md`, `scripts/markdown-to-bbcode.ts`, `scripts/workshop-upload.ts` | Canonical public copy, BBCode conversion, and wrapper for the sibling uploader project. |

## API surface represented by the template

`src/modApi.contract.ts` exercises a broad subset of `ModAPI`: game-data registries, state types, item/enhancement fields, physical stats/forging, combat simulation, inventory/UI components, hooks, and content registration. It also asserts that several historical fields are absent. It is useful as a compile-time guard, but it only verifies the installed declaration package; it cannot prove that the game runtime implements that shape.

The reference docs group APIs into these main surfaces:

- **State:** `getGameStateSnapshot()` and `subscribe()`; screen-context selectors; global numeric flags; save-scoped mod data.
- **UI:** options panels, keybindings, built-in tabs, full screens, UI injection, theme/font overrides, and Spatial Ring inventory overrides.
- **Hooks:** lifecycle observation, gameplay mutation, equipment upgrade/reforge/reharmonize, combat-step, new-game, and reducer hooks. Reducer hooks are documented as high-risk.
- **Content registration:** items, characters/backgrounds, cultivation, world/events, location content, crafting, specialized systems, audio, and keybindings.
- **Utilities:** scaling, balance, tooltip, item, and headless combat-simulation helpers.

The documented fallback order is official snapshot/subscription, official UI, official hooks, read-only `window.gameStore`, then narrowly scoped DOM/fiber access for verified gaps. The repository rules require optional chaining for `window.modAPI` access and type-only `afnm-types` imports in runtime modules.

## Findings

### Version compatibility

1. **The type and runtime target is stale for the requested target.** `package.json` and both lockfiles specify `afnm-types@0.7.23`; `node_modules/afnm-types/dist/gameVersion.d.ts` declares 0.7.23; `package.json` also says `gameVersion: 0.7.23`.
2. **Generated metadata follows the type package.** `scripts/mod-package.js` reads `GAME_VERSION` from the installed package for webpack-injected `MOD_METADATA` and the packaged manifest. Changing only `package.json#gameVersion` will not reliably update output while the declaration package is installed; if the type package is missing, the fallback can instead hide the mismatch.
3. **The API contract encodes 0.7.23 assumptions.** The contract comments and assertions include removals and additions accumulated through that version. It must be recompiled against the 0.7.27 type package and reviewed for changed types, fields, hook signatures, and removed/renamed APIs.
4. **Documentation and public scaffold copy are versioned.** `AGENTS.md`, `SUPPLEMENTARY_GUIDE.md`, both `docs/reference` files, `README.md`, `DESCRIPTION.md`, `src/modApi.contract.ts`, `package.json`, `bun.lock`, and `package-lock.json` contain 0.7.23 references. These should be reconciled after compatibility evidence exists.
5. **Runtime parity is currently unknown.** There is no 0.7.27 runtime evidence from this environment. `afnm-types@0.7.23` declarations cannot establish what changed in the 0.7.27 shipped game.

### Outdated or potentially stale API references

- All documents label their API surface as 0.7.23. Their claims about current APIs, known gaps, and compatibility are not verified for 0.7.27.
- The contract checks concrete API names and fields (including physical-stat helpers, combat simulation, inventory APIs, equipment hooks, state slices, and buff/crafting types). Any 0.7.27 delta needs explicit contract changes rather than just a comment/version edit.
- Quick-reference and guide content include historical notes like “0.7.20+” and “0.7.17+”. Those may remain historically accurate, but must not be presented as proof of 0.7.27 behavior without checking runtime and current declarations.
- The runtime oracle searches a selected set of string tokens and uses text-shape heuristics. A `true` result means a token was found, not that an API signature, call semantics, or UI behavior matches the declarations. Some APIs can live in dynamic chunks, which is considered for buff-registry checks but is not a full runtime contract extraction.

### Build and translation extraction limitations

- `prebuild` runs `afnm-extract-translations`; the installed 0.7.23 extractor’s Pass 6 bundles/imports source modules in a Node process with `window` shimmed and translation helpers installed, but without a DOM or a running game. Module initialization still needs to be safe in that environment; UI rendering is not emulated.
- Extraction is a build-time dependency on `afnm-types` internals/tooling. Changes to extractor behavior in a newer package need checking, especially if mod definitions are assembled dynamically or behind runtime-only branches.
- `scripts/copy-translations.js` only copies root-level `.json` files and excludes `template.json` and `metadata.json`. It does not recursively stage locale subdirectories or validate locale JSON. With no authored locales, only generated extraction artifacts exist in the source directory and those are intentionally not packaged by this script.
- The package has both Bun and npm lockfiles, while the repository prescribes Bun. Both currently pin 0.7.23, creating a second lockfile that can drift if only Bun’s lock is updated.
- The `scaffold:smoke` validation invokes `bun` from a copied project. It cannot run in the current shell because Bun is not on PATH.

### Runtime oracle limitations

- The script expects `resources/app.asar` in detected paths or `AFNM_GAME_DIR`; auto-detection does not include `C:\SteamLibrary\steamapps\common`, which is a common custom library location.
- Its cache path is hard-coded to `os.homedir()/.local/tmp/...`, while the repository guidance recommends setting `TMPDIR`. On Windows, `os.tmpdir()` conventions differ; the current `TMPDIR` guidance does not redirect this script’s cache.
- Cache invalidation uses only `app.asar` size and truncated mtime. A runtime replaced while preserving those values could reuse stale extraction.
- The summary checks tokens in `Game.js` and selected dynamic renderer code. It is a useful presence/parity smoke check, not a semantic compatibility test or generated declaration comparison.
- Because the current game directory was not found, neither the game version nor the API tokens were actually verified in this audit.

### Existing example implementation

`src/modContent/index.ts` is a functional scaffold example: it reads and initializes a namespaced numeric global flag, registers a small options panel using runtime React/game button components, subscribes to state changes, records the last location, installs a debug API under `window.__afnmModDebug`, and guards duplicate installation. `src/modContent/config.ts` is pure and tested. This code is intentionally generic and is not evidence that every used API is unchanged in 0.7.27.

One compatibility point to review on migration is the exact current signature/availability of `actions.registerOptionsUI`, `actions.getGlobalFlags`, `actions.setGlobalFlag`, snapshot/subscription methods, and the component/runtime React contract used by the example.

### Documentation and workflow gaps

- There is no dedicated project audit/migration page before this report.
- The agent guidance says the oracle validates actual APIs, but the oracle currently reports selected symbol presence rather than full API semantics. Its role should be described as a runtime token/parity check unless expanded.
- Runtime discovery and temporary cache guidance are Unix-centric in places despite Windows-specific repository context and script support.
- `afnm-types` 0.7.27 release availability and its declarations were not available locally, so no compatibility matrix or exact API delta can be produced here.

## Required migration steps for 0.7.27

Perform these steps when the 0.7.27 game runtime and corresponding type package can be accessed:

1. **Locate the actual game install** and run `node scripts/installed-game-runtime.js summary` with `AFNM_GAME_DIR` set if needed. Confirm the output reports game version 0.7.27; preserve the runtime build identifier and extracted path.
2. **Obtain the corresponding `afnm-types` declarations** through the project’s authorized dependency workflow. Verify the package version and `dist/gameVersion.d.ts`/JS report 0.7.27. Do not assume package patch versions map automatically to game patch versions.
3. **Compare declarations and runtime together.** Review `mod.d.ts` and relevant state/content/UI/hook declarations, then use `runtime:grep` for changed or newly used symbols. For key APIs, inspect runtime call sites/behavior in the extracted renderer rather than relying on token presence.
4. **Update the dependency and both lockfiles consistently** if the matching package is confirmed and the repository continues to retain both lockfiles. Otherwise remove/standardize the secondary lockfile as an explicit repository decision, not an incidental version update.
5. **Revise and compile `src/modApi.contract.ts`.** Keep removed-field assertions only when verified against the new declarations; add contract coverage for relevant new or changed 0.7.27 surfaces. The contract cannot test runtime semantics, so keep runtime checks separate.
6. **Update generated version sources and docs** after verification: `package.json` game metadata, `AGENTS.md`, `SUPPLEMENTARY_GUIDE.md`, reference docs, `README.md`, `DESCRIPTION.md`, and contract comments. Ensure `scripts/mod-package.js` emits 0.7.27 from the installed types package and packaged `package.json` agrees.
7. **Validate with the project toolchain** after Bun is available: typecheck, tests, build, package validation, runtime oracle, and scaffold smoke. Run live UI testing only where runtime inspection cannot establish UI/DOM behavior.

## Evidence collected and limits

- Read `AGENTS.md`, `SUPPLEMENTARY_GUIDE.md`, both files under `docs/reference/`, all ten `.agents/skills/*/SKILL.md` files, `src/modApi.contract.ts`, and `src/global.d.ts`.
- Inspected installed `afnm-types` package metadata, `gameVersion.d.ts`, and `mod.d.ts`; installed package is 0.7.23.
- Inspected `scripts/installed-game-runtime.js`, package/build/translation scripts, webpack config, TypeScript config, runtime example/config, README, and DESCRIPTION.
- Attempted runtime summary; game install was not found at oracle defaults. Bun command was unavailable. No runtime API comparison or build/test claim is made.

## Skill routing summary

| Skill | Use it when |
|---|---|
| `afnm-modding` | Starting an AFNM task; orientation and routing to focused guidance. |
| `modapi-lookup` | Choosing or using a hook, action, utility, game-data field, or UI API; verify declarations and runtime. |
| `typescript-afnm` | Editing/reviewing TypeScript, types, module evaluation safety, externals, or pure logic/tests. |
| `frontend-mod-ui` | Building options, tabs, screens, inventory overrides, injected UI, or overlays. |
| `runtime-oracle` | Checking API/runtime compatibility, undocumented behavior, or documentation/type disagreement. |
| `live-game-testing` | Visual/DOM/layout behavior that cannot be established by the runtime oracle. |
| `systematic-debugging` | Build, typecheck, test, or runtime errors and repeated behavior mismatches. |
| `pre-commit-validation` | Validation before claiming completion, committing, or releasing; run checks after final edits. |
| `workshop-publishing` | First-time or subsequent Steam Workshop publishing and release lifecycle. |
| `conventional-git` | Branches, commits, and release tags. |
