import { DelveDropPool } from '../../../types';
import { Rarity } from '../../../types/rarity';
import { tr } from '../../../util/translation';
import { deadQiCrystal } from '../../items/material/deadQiCrystal';
import { heartwoodPulp } from '../../items/material/heartwoodPulp';
import { hollowCoreFragment } from '../../items/material/hollowCoreFragment';
import { memoryGland } from '../../items/material/memoryGland';
import { ossifiedMeridian } from '../../items/material/ossifiedMeridian';
import { soulMarrow } from '../../items/material/soulMarrow';
import { soulboneSliver } from '../../items/material/soulboneSliver';
import { spiritSinew } from '../../items/material/spiritSinew';

// Higher-rarity bulk variants for the low-rarity crafting materials. The delve
// reward system rolls items from `pool.items` filtered to the rarity range
// `getDelveRewardRarity(threshold)` produces (see `rollChestItems` in
// `DelveCompletionStep`). Once a shard crosses the threshold that pushes its
// base rarity above an entry's tier, the entry stops being eligible and players
// lose access to that material, and there is no way to derank a shard (issue
// #6726). Adding bulk entries at progressively higher tiers lets heavily
// progressed delves keep dropping each material; the larger stack sizes
// compensate for the higher rarity tier the entry now lives at.
// The 3x step reflects the existing qitouched to empowered jump (1 to 3).
const lowRarityBulkTiers: { stacks: number; rarity: Rarity }[] = [
  { stacks: 5, rarity: 'resplendent' },
  { stacks: 7, rarity: 'incandescent' },
  { stacks: 9, rarity: 'transcendent' },
];

// Mid-rarity materials start at resplendent, and once a shard base hits
// incandescent they become inaccessible. Extend them with a transcendent entry
// (2x scaling from the existing 1, 2 pattern) so they survive the highest
// thresholds.
const midRarityBulkTiers: { stacks: number; rarity: Rarity }[] = [
  { stacks: 4, rarity: 'transcendent' },
];

export const soulVisceraPool: DelveDropPool = {
  id: 'soulViscera',
  displayName: tr('Soul Viscera'),
  items: [
    { name: soulMarrow.name, stacks: 1, rarity: 'qitouched' },
    { name: spiritSinew.name, stacks: 1, rarity: 'qitouched' },
    { name: soulMarrow.name, stacks: 3, rarity: 'empowered' },
    { name: spiritSinew.name, stacks: 3, rarity: 'empowered' },
    ...lowRarityBulkTiers.map((t) => ({ name: soulMarrow.name, ...t })),
    ...lowRarityBulkTiers.map((t) => ({ name: spiritSinew.name, ...t })),
    { name: memoryGland.name, stacks: 1, rarity: 'resplendent' },
    { name: memoryGland.name, stacks: 2, rarity: 'incandescent' },
    ...midRarityBulkTiers.map((t) => ({ name: memoryGland.name, ...t })),
    { name: heartwoodPulp.name, stacks: 1, rarity: 'transcendent' },
  ],
};

export const crystallineShellPool: DelveDropPool = {
  id: 'crystallineShell',
  displayName: tr('Crystalline Shell'),
  items: [
    { name: soulboneSliver.name, stacks: 1, rarity: 'qitouched' },
    { name: deadQiCrystal.name, stacks: 1, rarity: 'qitouched' },
    { name: soulboneSliver.name, stacks: 3, rarity: 'empowered' },
    { name: deadQiCrystal.name, stacks: 3, rarity: 'empowered' },
    ...lowRarityBulkTiers.map((t) => ({ name: soulboneSliver.name, ...t })),
    ...lowRarityBulkTiers.map((t) => ({ name: deadQiCrystal.name, ...t })),
    { name: ossifiedMeridian.name, stacks: 1, rarity: 'resplendent' },
    { name: ossifiedMeridian.name, stacks: 2, rarity: 'incandescent' },
    ...midRarityBulkTiers.map((t) => ({ name: ossifiedMeridian.name, ...t })),
    { name: hollowCoreFragment.name, stacks: 1, rarity: 'transcendent' },
  ],
};

export const soulShardMaterialPools = {
  soulViscera: soulVisceraPool,
  crystallineShell: crystallineShellPool,
};
