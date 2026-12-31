import { MineChamber } from '../../types/mine';
import { Realm, RealmProgress } from '../../types/realm';
import { iiEarly, iiMid, iiLate } from './ii';
import { iiiEarly, iiiLate, iiiMid } from './iii';
import { ivEarly, ivLate, ivMid } from './iv';
import { vEarly, vLate, vMid } from './v';
import { viEarly, viLate, viMid } from './vi';

export const mineChambers: { [key in Realm]: { [key in RealmProgress]: MineChamber[] } } = {
  mundane: {} as { [key in RealmProgress]: MineChamber[] },
  bodyForging: {} as { [key in RealmProgress]: MineChamber[] },
  meridianOpening: {
    Early: iiEarly,
    Middle: iiMid,
    Late: iiLate,
  },
  qiCondensation: {
    Early: iiiEarly,
    Middle: iiiMid,
    Late: iiiLate,
  },
  coreFormation: {
    Early: ivEarly,
    Middle: ivMid,
    Late: ivLate,
  },
  pillarCreation: {
    Early: vEarly,
    Middle: vMid,
    Late: vLate,
  },
  lifeFlourishing: {
    Early: viEarly,
    Middle: viMid,
    Late: viLate,
  },
  worldShaping: {} as { [key in RealmProgress]: MineChamber[] },
  innerGenesis: {} as { [key in RealmProgress]: MineChamber[] },
  soulAscension: {} as { [key in RealmProgress]: MineChamber[] },
};
