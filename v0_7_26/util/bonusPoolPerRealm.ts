import { Realm, RealmProgress } from '../types/realm';
import {
  CraftingStatistic,
  expectedControlPerMeridian,
  expectedIntensityPerMuscle,
} from '../types/stat';
import { getScaledStat } from './entityUtils';

interface BonusPool {
  cauldron: number;
  flame: number;
}

export const bonusPoolPerReam: { [key in Realm]: BonusPool } = {
  mundane: {
    cauldron: 0,
    flame: 0,
  },
  bodyForging: {
    cauldron: 20,
    flame: 5,
  },
  meridianOpening: {
    cauldron: 40,
    flame: 20,
  },
  qiCondensation: {
    cauldron: 60,
    flame: 30,
  },
  coreFormation: {
    cauldron: 80,
    flame: 40,
  },
  pillarCreation: {
    cauldron: 100,
    flame: 50,
  },
  lifeFlourishing: {
    cauldron: 120,
    flame: 60,
  },
  worldShaping: {
    cauldron: 140,
    flame: 70,
  },
  innerGenesis: {
    cauldron: 160,
    flame: 80,
  },
  soulAscension: {
    cauldron: 180,
    flame: 90,
  },
};

// 1 step = 30 pool = 10 control/intensity
interface EquipmentFactors {
  pool: number;
  control: number;
  intensity: number;
}

export const getCraftingEquipmentStats = (
  realm: Realm,
  realmProgress: RealmProgress,
  factors: EquipmentFactors,
  type: 'cauldron' | 'flame',
): Partial<{ [key in CraftingStatistic]: number }> => {
  const bonusPool = bonusPoolPerReam[realm][type];
  const rawControl = getScaledStat(realm, realmProgress, expectedControlPerMeridian) * 10;
  const rawIntensity = getScaledStat(realm, realmProgress, expectedIntensityPerMuscle) * 10;

  const poolSteps = bonusPool / 29;
  const poolProgress = poolSteps / 7;

  const scaledControl = Math.ceil(poolProgress * rawControl * factors.control);
  const scaledIntensity = Math.ceil(poolProgress * rawIntensity * factors.intensity);

  return {
    maxpool: Math.ceil(bonusPool * factors.pool),
    control: scaledControl,
    intensity: scaledIntensity,
  };
};
