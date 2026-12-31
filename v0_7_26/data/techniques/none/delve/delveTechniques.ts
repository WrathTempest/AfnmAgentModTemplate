import { feedTheFlame } from './feedTheFlame';
import { goldenBond } from './goldenBond';
import { sharedSpark } from './sharedSpark';
import { ironVow } from './ironVow';
import { marrowTally } from './marrowTally';
import { roleAssignment } from './roleAssignment';
import { soulweave } from './soulweave';
import { thousandSplinters } from './thousandSplinters';
import { truinePillar } from './triunePillar';
import { twinPulse } from './twinPulse';

// Techniques that can drop from Delve Technique Crystals.
export const crystalDelveTechniques = [
  goldenBond,
  ironVow,
  marrowTally,
  roleAssignment,
  soulweave,
  thousandSplinters,
  truinePillar,
];

// Techniques awarded as soul shard rewards (thresholds or events).
// These must NOT drop from crystals.
export const soulShardDelveTechniques = [feedTheFlame, sharedSpark, twinPulse];

export const delveTechniques = [...crystalDelveTechniques, ...soulShardDelveTechniques];
