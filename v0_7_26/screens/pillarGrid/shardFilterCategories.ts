import { CombatDelveRoomStepKind, PendingReward } from '../../types/soulShardDelve';
import { essencePoolMap } from '../../data/soulShardDelve/rewardPools/essencePools';
import {
  CHANNELLING_SHARD_POOL_ID,
  ABSORBER_SHARD_POOL_ID,
  TECHNIQUE_SHARD_POOL_ID,
} from '../../data/soulShardDelve/rewardPools/shardPoolIds';
import { PillarShardItem } from '../../types';
import { t, tr } from '../../util/translation';
import { Realm } from '../../types/realm';
import type { Translatable } from '../../types/translatable';

const SOUL_VISCERA_POOL_ID = 'soulViscera';
const CRYSTALLINE_SHELL_POOL_ID = 'crystallineShell';

/** Step kinds that produce a combat encounter (anything in the combat step group). */
const COMBAT_STEP_KINDS: ReadonlySet<CombatDelveRoomStepKind> = new Set<CombatDelveRoomStepKind>([
  'mobCombat',
  'swarmCombat',
  'eliteCombat',
  'trioCombat',
  'hordeCombat',
  'reinforcementCombat',
  'augmentedEliteCombat',
  'dualCombat',
  'tetheredCombat',
  'penaltyCombat',
]);

/** Category labels for the encounter filter. Multi-select: empty set means no filter. */
export type EncounterCategory =
  | 'general'
  | 'combat'
  | 'crafting'
  | 'channelling'
  | 'stabilizer'
  | 'blessing'
  | 'curse'
  | 'offering';

export const pillarCategoryOrder: EncounterCategory[] = [
  'general',
  'combat',
  'crafting',
  'channelling',
  'stabilizer',
];

export const encounterCategoryOrder: EncounterCategory[] = [
  'combat',
  'blessing',
  'curse',
  'offering',
];

export const encounterCategoryLabels: Record<EncounterCategory, Translatable> = {
  general: 'General',
  crafting: tr('Crafting', undefined, 'statCategory'),
  channelling: 'Channelling',
  stabilizer: tr('Stabilizer', undefined, 'encounterCategory'),
  combat: tr('Combat', undefined, 'encounterCategory'),
  blessing: 'Blessing',
  curse: 'Curse',
  offering: 'Offering',
};

/** Reward pool categories surfaced by the reward filter. Multi-select: empty means no filter.
 *
 *  Pools are grouped by what they actually drop:
 *  - essence  → any of the nine life-essence pools (breath, devotion, etc.)
 *  - material → soul viscera / crystalline shell pools (crafting materials)
 *  - shard    → pillar-grid shards (channelling or absorber pools)
 *  - technique→ technique items (the techniqueShard pool drops technique
 *               shards/crystals, distinct from the grid shards above)
 */
export type RewardCategory = 'essence' | 'material' | 'shard' | 'technique';

export const rewardCategoryOrder: RewardCategory[] = ['essence', 'material', 'shard', 'technique'];

export const rewardCategoryLabels: Record<RewardCategory, string> = {
  essence: 'Essence',
  material: t('Material', undefined, 'rewardCategory'),
  shard: 'Shard',
  technique: 'Technique',
};

/** Returns every encounter category the shard contributes for the player's
 *  current realm. LF reads the shard's delve room steps only; PC reads the
 *  shard's pillar effects. The other realm's data is never read,
 *  so no category or result from one realm can leak into the other (issue #9486). */
export function getShardEncounterCategories(
  shard: PillarShardItem,
  playerRealm: Realm,
): EncounterCategory[] {
  const categories = new Set<EncounterCategory>();

  if (playerRealm === 'lifeFlourishing') {
    const steps = shard.delveRoomConfig?.steps ?? [];
    let hasNonReward = false;
    for (const step of steps) {
      if (step.kind === 'blessing') {
        categories.add('blessing');
        hasNonReward = true;
      } else if (step.kind === 'curse') {
        categories.add('curse');
        hasNonReward = true;
      } else if (COMBAT_STEP_KINDS.has(step.kind as CombatDelveRoomStepKind)) {
        categories.add('combat');
        hasNonReward = true;
      }
    }
    if (!hasNonReward && steps.some((s) => s.kind === 'reward')) {
      categories.add('offering');
    }
  } else if (playerRealm === 'pillarCreation') {
    if (shard.portal || (shard.inputs && shard.output)) categories.add('channelling');
    if ((shard.stability ?? 0) > 0) categories.add('stabilizer');
    for (const variant of shard.variants ?? []) {
      if (variant.combatBuffs && variant.combatBuffs.length > 0) {
        categories.add('combat');
      }
      if (variant.craftingBuffs && variant.craftingBuffs.length > 0) categories.add('crafting');
      if (
        Object.values(variant.physicalStats ?? {}).some((value) => value !== 0) ||
        Object.values(variant.socialStats ?? {}).some((value) => value !== 0) ||
        variant.dropletRegen ||
        variant.maxDroplets
      )
        categories.add('general');
    }
    // Sources and other shards without a specialized effect remain discoverable.
    if (categories.size === 0) categories.add('general');
    return pillarCategoryOrder.filter((category) => categories.has(category));
  } else {
    // Defensive fallback for any other realm context: consult both sources so
    // unrelated callers (none today) still get a non-empty classification.
    const steps = shard.delveRoomConfig?.steps ?? [];
    let hasNonReward = false;
    for (const step of steps) {
      if (step.kind === 'blessing') {
        categories.add('blessing');
        hasNonReward = true;
      } else if (step.kind === 'curse') {
        categories.add('curse');
        hasNonReward = true;
      } else if (COMBAT_STEP_KINDS.has(step.kind as CombatDelveRoomStepKind)) {
        categories.add('combat');
        hasNonReward = true;
      }
    }
    if (!categories.has('combat')) {
      for (const variant of shard.variants ?? []) {
        if (variant.combatBuffs && variant.combatBuffs.length > 0) {
          categories.add('combat');
          hasNonReward = true;
          break;
        }
      }
    }
    if (!hasNonReward && steps.some((s) => s.kind === 'reward')) {
      categories.add('offering');
    }
  }

  return encounterCategoryOrder.filter((c) => categories.has(c));
}

/** Returns every reward pool category the shard's delve room grants. A shard
 *  with multiple reward steps contributes the union of their categories. */
export function getShardRewardCategories(rewards: PendingReward[]): RewardCategory[] {
  const categories = new Set<RewardCategory>();
  const essencePoolIds = new Set(Object.values(essencePoolMap).map((p) => p.id));

  for (const reward of rewards) {
    const poolId = reward.pool;
    if (essencePoolIds.has(poolId)) {
      categories.add('essence');
    } else if (poolId === SOUL_VISCERA_POOL_ID || poolId === CRYSTALLINE_SHELL_POOL_ID) {
      categories.add('material');
    } else if (poolId === CHANNELLING_SHARD_POOL_ID || poolId === ABSORBER_SHARD_POOL_ID) {
      categories.add('shard');
    } else if (poolId === TECHNIQUE_SHARD_POOL_ID) {
      categories.add('technique');
    }
  }

  return rewardCategoryOrder.filter((c) => categories.has(c));
}
