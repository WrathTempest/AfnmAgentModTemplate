import type { Translatable } from './translatable';
import type { CombatStatistic, CraftingStatistic, Scaling } from './stat';

export interface Destiny {
  name: string;
  description: Translatable;
  combatStats?: Partial<{ [key in CombatStatistic]: Scaling }>;
  craftingStats?: Partial<{ [key in CraftingStatistic]: Scaling }>;
  qiAbsorption?: number;
  masteryPoints?: number;
  charisma?: number;
  lifespan?: number;
  locationDiscount?: Record<string, number>;
  upgradable?: {
    key: string;
    rank: number;
  };
}
