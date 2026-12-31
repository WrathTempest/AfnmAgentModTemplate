import { worldAspectMap } from '../data/life/worldAspects';
import type { SoulShardDelveConfig } from '../types/soulShardDelve';
import { statToName } from '../types/stat';
import { t } from './translation';

type IntensityReward = SoulShardDelveConfig['intensityRewards'][number];

/**
 * Resolve the display label for a soul-shard intensity reward entry (the thing it
 * grants). Shared by the intensity-rewards list on the source cell and the boss-node
 * tooltip so every reward kind renders the same way.
 */
export function getIntensityRewardLabel(entry: IntensityReward): string {
  if ('minorAspectId' in entry) {
    const aspect = worldAspectMap[entry.minorAspectId];
    return aspect ? t(aspect.displayName) : entry.minorAspectId;
  }
  if ('reward' in entry) return t(entry.reward.name);
  if ('unlockTechnique' in entry) return t(entry.unlockTechnique);
  if ('unlockCraftingTechnique' in entry) return t(entry.unlockCraftingTechnique);
  if ('physicalStat' in entry) return t(statToName[entry.physicalStat]);
  return t(statToName[entry.socialStat]);
}
