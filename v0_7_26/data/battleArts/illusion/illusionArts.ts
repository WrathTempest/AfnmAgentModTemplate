import type { BattleArt } from '../../../types/battleArt';
import { mirrorShard } from './facetEchoes/mirrorShard';
import { veiledNeedle } from './veilFolds/veiledNeedle';
import { prismaticHost } from './facetEchoes/specials/prismaticHost';
import { shatteringChorus } from './facetEchoes/specials/shatteringChorus';
import { layeredRefuge } from './veilFolds/specials/layeredRefuge';
import { mirageShelter } from './veilFolds/specials/mirageShelter';
import { reflectingTouch } from './resonantPrism/reflectingTouch';
import { resonantDouble } from './resonantPrism/specials/resonantDouble';
import { echoedIntent } from './resonantPrism/specials/echoedIntent';
import { hallOfMirrors } from './finisher/hallOfMirrors';
import { palaceOfFalseBodies } from './finisher/palaceOfFalseBodies';

export const illusionArts: BattleArt[] = [
  mirrorShard,
  veiledNeedle,
  prismaticHost,
  shatteringChorus,
  layeredRefuge,
  mirageShelter,
  reflectingTouch,
  resonantDouble,
  echoedIntent,
  hallOfMirrors,
  palaceOfFalseBodies,
];
