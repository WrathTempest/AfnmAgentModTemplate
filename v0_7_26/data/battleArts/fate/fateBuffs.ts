import type { BattleBuff } from '../../../types/battleArt';
import { foreboding } from './doom/foreboding';
import { reckoningBrandStatus } from './buffs/reckoningBrand';
import { tormentingOmenStatus } from './doom/tormentingOmen';
import { fateThreads } from './substitution/fateThreads';
import { malice } from './affliction/malice';
import { misfortune, direMisfortune } from './affliction/misfortune';
import { finalReckoningStatus } from './buffs/finalReckoning';
import { webOfInevitabilityStatus } from './buffs/webOfInevitability';

export const fateBuffs: BattleBuff[] = [
  foreboding,
  reckoningBrandStatus,
  tormentingOmenStatus,
  fateThreads,
  malice,
  misfortune,
  direMisfortune,
  finalReckoningStatus,
  webOfInevitabilityStatus,
];
