import type { BattleArt } from '../../../types/battleArt';
import { omenNeedle } from './doom/omenNeedle';
import { hexNeedle } from './affliction/hexNeedle';
import { reckoningBrand } from './doom/reckoningBrand';
import { tormentingOmen } from './doom/tormentingOmen';
import { spreadingMisfortune } from './affliction/spreadingMisfortune';
import { direOmen } from './affliction/direOmen';
import { fateStitch } from './substitution/fateStitch';
import { borrowedLife } from './substitution/borrowedLife';
import { scapegoat } from './substitution/scapegoat';
import { finalReckoning } from './finisher/finalReckoning';
import { webOfInevitability } from './finisher/webOfInevitability';

export const fateArts: BattleArt[] = [
  omenNeedle,
  hexNeedle,
  reckoningBrand,
  tormentingOmen,
  spreadingMisfortune,
  direOmen,
  fateStitch,
  borrowedLife,
  scapegoat,
  finalReckoning,
  webOfInevitability,
];
