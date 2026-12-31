import type { BattleArt } from '../../../types/battleArt';
import { sunweavingRay } from './solarCrown/sunweavingRay';
import { nightweavingRay } from './lunarShroud/nightweavingRay';
import { solarLance } from './solarCrown/specials/solarLance';
import { supernova } from './solarCrown/specials/supernova';
import { nightfall } from './lunarShroud/specials/nightfall';
import { moonMirror } from './lunarShroud/specials/moonMirror';
import { daystarAscension } from './finisher/daystarAscension';
import { eclipseDominion } from './finisher/eclipseDominion';

export const celestialArts: BattleArt[] = [
  sunweavingRay,
  nightweavingRay,
  solarLance,
  supernova,
  nightfall,
  moonMirror,
  daystarAscension,
  eclipseDominion,
];
