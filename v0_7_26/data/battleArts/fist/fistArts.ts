import type { BattleArt } from '../../../types/battleArt';
import { advancingPalm } from './warCadence/advancingPalm';
import { meridianSealingPalm } from './goldenMarrow/meridianSealingPalm';
import { guardBreakingFist } from './warCadence/specials/guardBreakingFist';
import { goldenReprisal } from './goldenMarrow/specials/goldenReprisal';
import { gatheringPalm } from './warCadence/specials/gatheringPalm';
import { guardiansOath } from './goldenMarrow/specials/guardiansOath';
import { goldenBeastDescent } from './finisher/goldenBeastDescent';
import { goldenGuardian } from './finisher/goldenGuardian';

export const fistArts: BattleArt[] = [
  advancingPalm,
  meridianSealingPalm,
  guardBreakingFist,
  goldenReprisal,
  gatheringPalm,
  guardiansOath,
  goldenBeastDescent,
  goldenGuardian,
];
