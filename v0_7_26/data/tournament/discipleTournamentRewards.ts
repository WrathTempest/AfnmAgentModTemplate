import type { TournamentRewardTier } from '../../types/event';
import type { Realm } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { enhancementDust } from '../items/technique/dust';

interface DiscipleTournamentRewardTierDefinition {
  placementMin: number;
  multiplier: number;
  elixirs: number;
}

const tiers: DiscipleTournamentRewardTierDefinition[] = [
  { placementMin: 8, multiplier: 1, elixirs: 0 },
  { placementMin: 4, multiplier: 2, elixirs: 1 },
  { placementMin: 2, multiplier: 3, elixirs: 2 },
  { placementMin: 1, multiplier: 5, elixirs: 3 },
];

const FAVOUR_BASE = 500;

export const discipleTournamentRewards = (realm: Realm): TournamentRewardTier[] =>
  tiers.map((tier) => ({
    placementMin: tier.placementMin,
    favour: getNumericReward(FAVOUR_BASE, realm, 'Early') * tier.multiplier,
    items: [
      { name: enhancementDust.name, stacks: tier.multiplier * 2 },
      ...(tier.elixirs > 0
        ? [{ name: condensedQiElixirMap[realm].name, stacks: tier.elixirs }]
        : []),
    ],
  }));
