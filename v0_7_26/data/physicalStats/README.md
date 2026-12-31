# Physical stat definitions

Each stat has one source file: `eyes.ts`, `meridians.ts`, `dantian.ts`, `muscles.ts`, `insight.ts`, and `flesh.ts`. Insight retains the existing `digestion` save/API key.

A definition contains:

- `scaling`: the normal contributions to combat, crafting, and progression statistics.
- `forging.scaling`: per-point overrides applied once that stat is forged. Omitted entries inherit normal scaling. An explicit zero disables the per-point contribution.
- `forging.thresholds`: minor and major unlock values (`at`) and repeat intervals (`interval`, positive).
- `forging.base`: forged tier names, icon, minor rewards and major effect factories.
- `forging.paths`: awakening choices keyed by persistent path ID. Each choice owns its names, icon, minor rewards and major effect factories.
- `forging.majorIncrement`: the description of the base major benefit's improvement, used by forging tooltips.

## Scaling

`base` is this physical stat's contribution when all physical stats are 10. Forging changes the slope away from 10, not the baseline.

For `percentOfBase`, `percentPerPoint` is a percentage of the contribution's own `base`. For `percentagePoints`, add it directly to the contribution's percentage. `usesBaseStats` marks progression effects that ignore temporary physical-stat penalties.

Shared outputs add their contributions. Qi Pool has a 180 baseline from Dantian and 90 from Flesh. Dantian's normal 15% step adds 27 Qi per point, while Flesh's normal 10% step adds 9. The shared calculator combines these into the existing 270 baseline and displays their equivalent percentages of that total. These values preserve the previous balance.

An optional `scalingBase` lets a contributor use a reference amount without adding that amount to the baseline. For example, `base: 0, scalingBase: 1000, percentPerPoint: 5` adds 50 per point above 10. Contributors to the same output must agree on `scalingMode` and `usesBaseStats`.

## Mods

`modAPI.gameData.physicalStats` exposes the live registry. Editing or replacing definitions updates calculations and tooltips without registration or a derived-data rebuild:

```ts
const meridians = modAPI.gameData.physicalStats.meridians;
const control = meridians.scaling.control;
if (control) control.percentPerPoint = 12;
meridians.forging.scaling = {
  ...meridians.forging.scaling,
  control: { percentPerPoint: 16 },
};
meridians.forging.thresholds = {
  minor: { at: 12, interval: 4 },
  major: { at: 18, interval: 7 },
};
```

Major factories receive a one-based tier. At the major unlock they receive 1, then 2 after one interval. Minor increments stack at their own interval. Threshold settings also drive tier names and unlock/repeat text.

`modAPI.gameData.forgedStats` remains a live view of each definition's `forging` property for existing mods. It is not a second registry. Existing saved path IDs are unchanged. Rename a path through `displayName` or `tierNames` to preserve saves.

The shared files under `util/` evaluate these definitions. They do not own stat-specific balance tables. Legacy `expected*` constants in `types/stat.ts` remain reference values for equipment, encounter budgets and migrations, not the physical-stat scaling rules.
