import type { Buff, EnemyEntity, ItemDesc, Realm, Translatable } from '.';

// reward types:
// Pillar fragments (stat upgrade, splitters (triple, double)) -- done
// Materials (2 tiers - mount, cauldron, formation parts)
// Stat upgrade items (single use) - researchable to find the 6 recipes - done
// Lifespan extension (rare) -- done
// treasure (common) -- done
export interface FallenStar {
  name: string;
  displayName?: Translatable;
  realm: Realm;
  image: string;
  monsterPool: {
    basic: EnemyEntity[];
    elite: EnemyEntity[];
  };
  rewardPool: ItemDesc[];
  raidIntervalDays: number;
  spawnCooldown: { min: number; max: number };
  spawnLocations: string[];
}

export interface FallenStarData {
  landMonth: number;
  activeDays: number;
  raids: {
    day: number;
    size: number;
    completed: boolean;
  }[];
  remainingThreatPercentage: number;
  chosenStar: string;
  chosenBuffs: Buff[];
}
