import type { CombatCultivation } from './battleLengthToTTK';
import { BreakthroughState, realms, type Realm } from '../types';
import { CombatEntity, CraftingEntity, PlayerEntity } from '../types/entity';
import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import { modHooksRegistry } from '../mod/modHooks';
import { invalidateEntityHash } from './combatEntityHash';
import { evaluateScaling } from './evaluateScaling';
import { getActivePlayerPosePack } from './getPlayerImages';
import { playerCombatImages } from './playerCombatImages';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { figmentToPartyMember } from './figmentToPartyMember';
import { createPartyMemberEntity } from './createPartyMemberEntity';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getFirmamentBreachBuff } from './getEffectivePhysicalStats';
import { Buff } from '../types/buff';
import { getDebugImmortal } from './debugImmortal';
import {
  buildCombatEntitySkeleton,
  buildCraftingEntitySkeleton,
} from './buildPlayerEntitySkeletons';
import { applyBreakthroughDynamicStats } from './applyBreakthroughDynamicStats';

const buildPlayerCombatEntity = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number>,
  deferStances = false,
  cultivation?: CombatCultivation,
): CombatEntity => {
  // Build the counterpart skeleton only if a dynamicStats callback reads it.
  // The callback still receives the live crafting state (issue #10246), while
  // ordinary stat queries avoid preparing an unused crafting loadout.
  // Building skeletons in a shared module breaks
  // the circular import that would otherwise result from each builder
  // needing the other for its dynamic-stats args.
  let craftingSkeleton: CraftingEntity | undefined;
  let entity = buildCombatEntitySkeleton(player, breakthrough, gameFlags, deferStances, cultivation);

  // Apply combat buffs earned from prior breakthroughs via
  // applyBreakthroughDynamicStats so each breakthrough's `dynamicStats`
  // callback runs with both skeletons as args, exactly the same shape the
  // CultivationChamberScreen preview uses. PillarCreation and qiCondensation
  // are skipped because their buffs are already applied by direct blocks
  // inside `buildCombatEntitySkeleton` (pillar shard buffs and condensation
  // art buffs); running `dynamicStats` for them would re-emit the same buffs
  // a second time.
  const variables = getVariablesFromEntity(entity).asRecord();
  const playerRealmIndex = realms.indexOf(player.realm);
  const previousBreakthroughBuffs: Buff[] = [];
  for (const [realmStr, stored] of Object.entries(breakthrough.previous ?? {})) {
    if (realmStr === 'pillarCreation' || realmStr === 'qiCondensation') continue;
    const realmIdx = realms.indexOf(realmStr as Realm);
    if (realmIdx < 0 || realmIdx > playerRealmIndex) continue;
    const liveBreakthrough = breakthroughMap[realmStr as Realm]?.find(
      (b) => b.name === stored.name,
    );
    if (!liveBreakthrough) continue;
    const merged = applyBreakthroughDynamicStats(liveBreakthrough, {
      player,
      combatEntity: entity,
      get craftingEntity() {
        return (craftingSkeleton ??= buildCraftingEntitySkeleton(player, breakthrough, gameFlags));
      },
      breakthrough,
    });
    for (const cb of merged.combatBuffs ?? []) {
      previousBreakthroughBuffs.push({
        ...cb.buff,
        stacks: evaluateScaling(cb.buffStacks, variables, getTechniqueSlots(player.realm)),
      });
    }
  }
  if (previousBreakthroughBuffs.length > 0) {
    entity.buffs.push(...previousBreakthroughBuffs);
    invalidateEntityHash(entity);
  }

  // Add the evoked figment as a party member if one is evoked. It appears
  // beside the player even with no stances configured (a stanceless companion
  // simply takes no actions; updatePartyMemberStance no-ops on empty stances).
  const lifeFlourishing = breakthrough.lifeFlourishing;
  const evokedFigmentId = lifeFlourishing?.evokedFigmentId;
  const storedFigment = evokedFigmentId
    ? lifeFlourishing?.storedFigments?.find((f) => f.id === evokedFigmentId)
    : undefined;
  if (storedFigment) {
    const buildParty = () => {
      const config = figmentToPartyMember(
        storedFigment,
        player,
        lifeFlourishing?.figmentUpgrades,
        undefined,
        undefined,
        gameFlags,
      );
      return config ? [createPartyMemberEntity(config, 0, {}, 'player')] : undefined;
    };
    if (deferStances) {
      // Stat previews during event advancement and HP writeback rarely inspect
      // the party. Hooks and party-dependent stats can still read or replace it.
      let party: CombatEntity['party'];
      let resolved = false;
      entity.partyCount = 1;
      Object.defineProperty(entity, 'party', {
        enumerable: true,
        configurable: true,
        get() {
          if (!resolved) {
            party = buildParty();
            resolved = true;
            delete entity.partyCount;
            invalidateEntityHash(entity);
          }
          return party;
        },
        set(value: CombatEntity['party']) {
          party = value;
          resolved = true;
          delete entity.partyCount;
          invalidateEntityHash(entity);
        },
      });
    } else {
      const party = buildParty();
      if (party) entity.party = party;
    }
    entity._cachedHash = undefined;
  }

  // Recompute variables after the dynamic buff push so hp reads the live
  // maxhp. Without this the cached structural hash captures the pre-buff
  // maxhp and downstream consumers see a stale value.
  const liveVariables = getVariablesFromEntity(entity).asRecord();
  entity.stats.hp = Math.min(player.hp, liveVariables.maxhp);
  // The earlier getVariablesFromEntity call hashed the entity while hp was
  // still 0, so the cached variables and entity._cachedHash both reflect
  // hp=0. Invalidate the entity hash here so the live re-resolve (and any
  // later getVariablesFromEntity call from consumers like EventPlayerComponent)
  // recomputes with the real current hp. Without this, a variant condition
  // like `hp <= 0` falsely matches in dialogue scenes and the wounded pose is
  // applied even when the player is at full health.
  entity._cachedHash = undefined;

  // Surface the accumulated incursion penalty as a display-only debuff so
  // the player can see what's eating their stats. The actual numerical
  // reduction is already baked into `physicalStats` above.
  const breachBuff = getFirmamentBreachBuff(breakthrough);
  if (breachBuff) {
    entity.buffs.push(breachBuff);
    // Same reasoning as the pillar/cond-art branches above: this push
    // mutates entity.buffs, so the cached byStat index must be dropped or
    // getActualStat will skip the new buff's contributions.
    invalidateEntityHash(entity);
  }

  // Debug immortality toggle (set via the debug menu, session-only global).
  // Grants a buff with 100% damage reduction so every incoming hit is fully
  // negated. dr is clamped to 100% in the damage pipeline, so a single stack
  // makes the player unkillable.
  if (getDebugImmortal()) {
    entity.buffs.push({
      name: 'Immortal (Debug)',
      icon: '',
      canStack: false,
      stats: {
        dr: { value: 100, stat: undefined },
      },
      stacks: 1,
    });
    invalidateEntityHash(entity);
  }

  // Apply mod hooks
  const hooks = modHooksRegistry.getHooks();
  for (const interceptor of hooks.onCreatePlayerCombatEntity) {
    entity = interceptor(player, entity, breakthrough, gameFlags);
    entity._cachedHash = undefined;
  }

  // Re-resolve the active pose variant with the entity's live combat
  // variables (hp, maxhp, barrier, every active buff name, etc.) merged on
  // top of the game flags. This is the second pass mentioned above: variants
  // can now react to combat state (e.g. wounded when `hp * 100 < maxhp * 30`)
  // in addition to world flags. If a different variant matches, refresh the
  // entity's portrait and combat pose images.
  const finalVariables = getVariablesFromEntity(entity).asRecord();
  const livePosePack = getActivePlayerPosePack(
    player.sex,
    player.imageIndex,
    player.customImagePath,
    player.customImages,
    gameFlags,
    finalVariables,
    player.imageId,
  );
  Object.assign(entity, playerCombatImages(livePosePack));

  return entity;
};

export const createPlayerCombatEntity = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number> = {},
  cultivation?: CombatCultivation,
): CombatEntity => buildPlayerCombatEntity(player, breakthrough, gameFlags, false, cultivation);

/** UI tooltips use immutable Redux inputs and only resolve stances if inspected.
 * Reducers use createPlayerCombatPreview, which returns plain stats and buffs. */
export const createPlayerCombatTooltipEntity = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number> = {},
): CombatEntity => buildPlayerCombatEntity(player, breakthrough, gameFlags, true);

/** Run the same stat, buff and mod calculations without preparing unused combat stances. */
export const createPlayerCombatPreview = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number> = {},
): Pick<CombatEntity, 'stats' | 'buffs'> => {
  const entity = buildPlayerCombatEntity(player, breakthrough, gameFlags, true);
  return { stats: entity.stats, buffs: entity.buffs };
};
