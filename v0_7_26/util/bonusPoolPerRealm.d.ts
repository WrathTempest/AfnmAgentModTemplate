import { Realm, RealmProgress } from '../types/realm';
import { CraftingStatistic } from '../types/stat';
interface BonusPool {
  cauldron: number;
  flame: number;
}
export declare const bonusPoolPerReam: {
  [key in Realm]: BonusPool;
};
interface EquipmentFactors {
  pool: number;
  control: number;
  intensity: number;
}
export declare const getCraftingEquipmentStats: (
  realm: Realm,
  realmProgress: RealmProgress,
  factors: EquipmentFactors,
  type: 'cauldron' | 'flame',
) => Partial<{ [key in CraftingStatistic]: number }>;
export {};
