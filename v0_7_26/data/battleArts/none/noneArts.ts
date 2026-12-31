import type { BattleArt } from '../../../types/battleArt';
import { flankingStep } from './utility/flankingStep';
import { disruptingThrow } from './utility/disruptingThrow';
import { retreatingStep } from './utility/retreatingStep';
import { cleansingBreath } from './utility/cleansingBreath';
import { finalDetonation } from './lifesaving/finalDetonation';
import { soaringLeap } from './utility/soaringLeap';
import { fieldDressing } from './utility/fieldDressing';
import { guardingBreath } from './utility/guardingBreath';
import { unitedResolve } from './utility/unitedResolve';
import { lastBreath } from './lifesaving/lastBreath';
import { desperateEvasion } from './lifesaving/desperateEvasion';
import { formationStrike } from './formationStrike';

export const noneArts: BattleArt[] = [
  formationStrike,
  flankingStep,
  disruptingThrow,
  retreatingStep,
  cleansingBreath,
  finalDetonation,
  soaringLeap,
  fieldDressing,
  guardingBreath,
  unitedResolve,
  lastBreath,
  desperateEvasion,
];
