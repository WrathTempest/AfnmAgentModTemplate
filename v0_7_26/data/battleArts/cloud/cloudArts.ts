import type { BattleArt } from '../../../types/battleArt';
import { gatheringSquall } from './stormCanopy/gatheringSquall';
import { frostShard } from './hoarfrost/frostShard';
import { chainLightning } from './stormCanopy/specials/chainLightning';
import { glacialCrush } from './hoarfrost/specials/glacialCrush';
import { lightningOrb } from './stormCanopy/specials/lightningOrb';
import { snapFreeze } from './hoarfrost/specials/snapFreeze';
import { thunderhead } from './finisher/thunderhead';
import { whiteout } from './finisher/whiteout';

export const cloudArts: BattleArt[] = [
  gatheringSquall,
  frostShard,
  chainLightning,
  glacialCrush,
  lightningOrb,
  snapFreeze,
  thunderhead,
  whiteout,
];
