import { defaultProgressState, defaultRecipeStats } from '../store/slices/crafting/statics';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import { realms, type Realm } from '../types';
import { BreakthroughState } from '../types/breakthrough';
import { CombatEntity, CraftingEntity, PlayerEntity } from '../types/entity';
import { modHooksRegistry } from '../mod/modHooks';
import { evaluateScaling } from './evaluateScaling';
import { getMaxQiDroplets } from './getMaxQiDroplets';
import { getActivePlayerPosePack } from './getPlayerImages';
import { getCurrentRelDef } from './getRelationshipArray';
import { getActivePartyMembers } from './isCharacterInParty';
import { getPlayerCompanionProgression } from './companionProgression';
import { getCharacterVisuals } from './getCharacterVisuals';
import { t } from './translation';
import { characterMap } from '../data/characters/characters';
import { CharactersState } from '../types/reduxState';
import { getFirmamentBreachCraftingBuff } from './getEffectivePhysicalStats';
import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import {
  buildCombatEntitySkeleton,
  buildCraftingEntitySkeleton,
} from './buildPlayerEntitySkeletons';
import { applyBreakthroughDynamicStats } from './applyBreakthroughDynamicStats';

export const createPlayerCraftingEntity = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  characters?: CharactersState,
  options?: { noCompanionBuff?: boolean; includeEquipmentBuffsForPreview?: boolean },
  gameFlags: Record<string, number> = {},
): CraftingEntity => {
  // Build the counterpart skeleton only if a dynamicStats callback reads it.
  // The callback still receives the live combat state (issue #10246), while
  // ordinary crafting stat queries avoid preparing every combat stance.
  // Building skeletons in a shared module breaks
  // the circular import that would otherwise result from each builder
  // needing the other for its dynamic-stats args.
  let combatSkeleton: CombatEntity | undefined;
  let entity = buildCraftingEntitySkeleton(player, breakthrough, gameFlags);

  // Apply crafting buffs earned from prior breakthroughs via
  // applyBreakthroughDynamicStats so each breakthrough's `dynamicStats`
  // callback runs with both skeletons as args, exactly the same shape the
  // CultivationChamberScreen preview uses. PillarCreation and qiCondensation
  // are skipped because their buffs are already applied by direct blocks
  // inside `buildCraftingEntitySkeleton` (pillar shard buffs and condensation
  // art buffs); running `dynamicStats` for them would re-emit the same buffs
  // a second time.
  const variables = getVariablesFromCraftingEntity(
    entity,
    defaultRecipeStats,
    defaultProgressState,
  );
  const playerRealmIndex = realms.indexOf(player.realm);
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
      get combatEntity() {
        return (combatSkeleton ??= buildCombatEntitySkeleton(player, breakthrough, gameFlags));
      },
      craftingEntity: entity,
      breakthrough,
    });
    for (const cb of merged.craftingBuffs ?? []) {
      entity.buffs.push({
        ...cb.buff,
        stacks: evaluateScaling(cb.buffStacks, variables, 1),
      });
    }
  }

  const companionProgression = getPlayerCompanionProgression(player, breakthrough);
  if (characters && !options?.noCompanionBuff) {
    for (const member of getActivePartyMembers(characters, companionProgression.capacity)) {
      const character = characterMap[member.character];
      if (!character) continue;
      const characterData = characters.characterData[character.name];
      if (!characterData) continue;
      const relDef = getCurrentRelDef(character, characterData);
      const followDef = relDef?.followCharacter ?? character.followInteraction;
      if (followDef?.craftingBuff) {
        const visuals = getCharacterVisuals(character, {});
        entity.buffs.push({
          ...followDef.craftingBuff,
          name: t("{characterName}'s Assistance", {
            characterName: character.displayName ?? character.name,
          }),
          icon: visuals.portrait,
          stacks: 1,
          displayLocation: 'companion',
          companionImage: visuals.image,
        });
      }
    }
  }

  entity.stats.pool = entity.stats.maxpool;

  // Seed Qi Droplets from the player's persistent pool, mirroring combat
  // (createPlayerCombatEntity). getMaxQiDroplets returns 0 unless the player
  // has opened the Qi Condensation vessel, in which case droplet-cost actions
  // are simply unusable, the same gating as combat droplet techniques.
  entity.stats.qiDroplets = player.qiDroplets ?? 0;
  entity.stats.maxqiDroplets = getMaxQiDroplets(player, breakthrough);

  // Surface the accumulated incursion penalty as a display-only debuff so
  // the player can see what's eating their stats. The actual numerical
  // reduction is already baked into `physicalStats` above.
  const breachBuff = getFirmamentBreachCraftingBuff(breakthrough);
  if (breachBuff) entity.buffs.push(breachBuff);

  // Apply mod hooks
  const hooks = modHooksRegistry.getHooks();
  for (const interceptor of hooks.onCreatePlayerCraftingEntity) {
    entity = interceptor(player, entity, breakthrough, characters, gameFlags);
  }

  // Recipe screens need the same quality preview before initCrafting runs.
  // Materialize equipment buffs onto this read-only preview entity so the
  // quality helpers still have one source (`entity.buffs`). The real craft
  // continues to materialize equipment buffs in initCrafting, where initial
  // state and crafting-start effects are available.
  if (options?.includeEquipmentBuffsForPreview) {
    const previewVariables = getVariablesFromCraftingEntity(
      entity,
      defaultRecipeStats,
      defaultProgressState,
    );
    for (const equipment of entity.equipment) {
      for (const entry of equipment.buffs ?? []) {
        entity.buffs.push({
          ...entry.buff,
          stacks: evaluateScaling(entry.buffStacks, previewVariables, 1),
        });
      }
    }
  }

  // Re-resolve the active pose variant with the entity's live crafting
  // variables merged on top of the game flags. `getCraftingVariables`
  // computes the same context the UI exposes: pool, control, intensity,
  // completion, perfection, stability, every active buff name, etc. If a
  // different variant matches we refresh the entity's portrait and crafting
  // pose images.
  const liveVariables = getVariablesFromCraftingEntity(
    entity,
    defaultRecipeStats,
    defaultProgressState,
  );
  const livePosePack = getActivePlayerPosePack(
    player.sex,
    player.imageIndex,
    player.customImagePath,
    player.customImages,
    gameFlags,
    liveVariables,
    player.imageId,
  );
  // The resolver already fills each crafting slot, falling back to the matching
  // combat pose when no dedicated crafting image is supplied.
  entity.image = livePosePack.idle;
  if (player.customImages || player.customImagePath) {
    const { idleScale, idleOffset, flipX } = livePosePack;
    entity.customPortraitFrame = { idleScale, idleOffset, flipX };
  }
  entity.supportImage = livePosePack.craftingSupport;
  entity.defensiveImage = livePosePack.craftingStabilize;
  entity.utilityImage = livePosePack.craftingRefine;
  entity.aggressiveImage = livePosePack.craftingFusion;

  return entity;
};
