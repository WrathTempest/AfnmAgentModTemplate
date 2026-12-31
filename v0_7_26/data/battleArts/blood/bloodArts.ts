import type { BattleArt } from '../../../types/battleArt';
import { sacrificialRend } from './vitalReserve/sacrificialRend';
import { corruptingCut } from './crimsonBurden/corruptingCut';
import { coagulatingMend } from './crimsonBurden/specials/coagulatingMend';
import { bloodforgeMantle } from './crimsonBurden/specials/bloodforgeMantle';
import { purgingLance } from './vitalReserve/specials/purgingLance';
import { bloodFrenzy } from './vitalReserve/specials/bloodFrenzy';
import { crimsonApotheosis } from './finisher/crimsonApotheosis';
import { scarletCitadel } from './finisher/scarletCitadel';

export const bloodArts: BattleArt[] = [
  sacrificialRend,
  corruptingCut,
  coagulatingMend,
  bloodforgeMantle,
  purgingLance,
  bloodFrenzy,
  crimsonApotheosis,
  scarletCitadel,
];
