import type { BattleEncounter } from '../types/battle';

/** Mission Hall payment is deferred, while encounter treasure drops settle with the battle. */
export function eventBattleRewards(
  rewards: BattleEncounter['rewards'],
): NonNullable<BattleEncounter['rewards']> {
  return {
    victory: { items: rewards?.victory?.items ?? [] },
    defeat: { items: rewards?.defeat?.items ?? [] },
    mutualDefeat: { items: rewards?.mutualDefeat?.items ?? [] },
  };
}
