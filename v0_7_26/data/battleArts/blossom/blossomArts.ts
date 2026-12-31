import type { BattleArt } from '../../../types/battleArt';
import { nourishingPetals } from './bloomSap/nourishingPetals';
import { sporeBearingThorn } from './graveMulch/sporeBearingThorn';
import { fullBloom } from './bloomSap/specials/fullBloom';
import { seedbed } from './bloomSap/specials/seedbed';
import { blightColony } from './graveMulch/specials/blightColony';
import { deathbloomColony } from './graveMulch/specials/deathbloomColony';
import { returningSpring } from './finisher/returningSpring';
import { spreadingHost } from './finisher/spreadingHost';

export const blossomArts: BattleArt[] = [
  nourishingPetals,
  sporeBearingThorn,
  fullBloom,
  seedbed,
  blightColony,
  deathbloomColony,
  returningSpring,
  spreadingHost,
];
