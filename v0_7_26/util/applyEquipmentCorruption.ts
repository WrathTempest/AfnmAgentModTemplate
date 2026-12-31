import { cloneDeep } from 'lodash';
import { getFullItem } from './getFullItem';
import { Buff } from '../types/buff';
import { CombatEntity, PlayerEntity } from '../types/entity';
import { CraftingEquipmentItem, Item, ItemCorruption, ItemDesc } from '../types/item';
import { getExpandedTemplate } from './translation';
import { mutateCombatEntity } from './mutateCombatEntity';

export const corruptionCounterFlag = (corruption: Pick<ItemCorruption, 'name'>): string =>
  `corruption_${getExpandedTemplate(corruption.name)}`;

const getItemFromDesc = (desc: ItemDesc | undefined): Item | undefined => {
  if (!desc) return undefined;
  return getFullItem(desc);
};

export interface CorruptionPreview {
  name: ItemCorruption['name'];
  buff: Buff;
  threshold: number;
  countAdded: number;
  beforeCounter: number;
  afterCounter: number;
  beforeStacks: number;
  afterStacks: number;
  stacksGained: number;
}

interface CorruptionApplication {
  flags: Record<string, number>;
  stacksByDebuff: Map<string, { buff: Buff; stacks: number }>;
}

const collectEquippedCorruptions = (player: PlayerEntity): ItemCorruption[] => {
  const slots: (ItemDesc | undefined)[] = [
    player.clothing,
    player.mount,
    ...(player.talismans ?? []),
    ...(player.artefacts ?? []),
  ];
  const out: ItemCorruption[] = [];
  for (const desc of slots) {
    const item = getItemFromDesc(desc);
    if (item?.corruption) {
      out.push(item.corruption);
    }
  }
  return out;
};

export interface CraftingCorruptionGrant {
  flags: Record<string, number>;
  buffs: { buff: Buff; stacks: number }[];
}

/**
 * Count corruption from crafting equipment after a completed craft. Cauldrons
 * and flames are used at the bench, so their corruption advances here rather
 * than after combat.
 */
export const computeCraftingEquipmentCorruption = (
  equipment: CraftingEquipmentItem[],
  flags: Record<string, number>,
): CraftingCorruptionGrant | undefined => {
  const corruptions = equipment.flatMap((item) =>
    item.corruption ? [item.corruption] : [],
  );
  if (corruptions.length === 0) return undefined;

  const nextFlags = { ...flags };
  const stacksByDebuff = new Map<string, { buff: Buff; stacks: number }>();
  let countedAnyCorruption = false;
  for (const corruption of corruptions) {
    const countPerCraft = corruption.countPerCraft ?? 0;
    if (countPerCraft <= 0) continue;

    countedAnyCorruption = true;
    const flagName = corruptionCounterFlag(corruption);
    const current = (nextFlags[flagName] ?? 0) + countPerCraft;
    const stacksGained = Math.floor(current / corruption.threshold);
    nextFlags[flagName] = current - stacksGained * corruption.threshold;
    if (stacksGained === 0) continue;

    const existing = stacksByDebuff.get(corruption.debuff.name);
    if (existing) existing.stacks += stacksGained;
    else stacksByDebuff.set(corruption.debuff.name, { buff: corruption.debuff, stacks: stacksGained });
  }

  if (!countedAnyCorruption) return undefined;
  return { flags: nextFlags, buffs: [...stacksByDebuff.values()] };
};

/**
 * Pure preview of the corruption that will be applied at combat end. Used by
 * the victory dialog to render the change before the writeback fires.
 * Aggregates multiple equipped items that share a corruption name.
 *
 * `isLifeformCombat` marks a solo lifeform fight (an incursion), where the
 * manifested figment fights alone and the player's gear takes no wear. The
 * victory writeback skips every player-side change for those fights, so the
 * preview must skip them too or the dialog advertises a tick that never lands.
 */
export const previewEquipmentCorruption = (
  player: PlayerEntity,
  flags: Record<string, number>,
  isLifeformCombat: boolean,
): CorruptionPreview[] => {
  if (isLifeformCombat) return [];

  const corruptions = collectEquippedCorruptions(player);
  if (corruptions.length === 0) return [];

  const perCorruption = new Map<
    string,
    {
      name: ItemCorruption['name'];
      buff: Buff;
      threshold: number;
      countAdded: number;
      beforeCounter: number;
      beforeStacks: number;
    }
  >();

  for (const corruption of corruptions) {
    const key = getExpandedTemplate(corruption.name);
    const existing = perCorruption.get(key);
    if (existing) {
      existing.countAdded += corruption.countPerCombat;
    } else {
      perCorruption.set(key, {
        name: corruption.name,
        buff: corruption.debuff,
        threshold: corruption.threshold,
        countAdded: corruption.countPerCombat,
        beforeCounter: flags[corruptionCounterFlag(corruption)] ?? 0,
        beforeStacks:
          player.monthBuffs?.find((b) => b.name === corruption.debuff.name)?.stacks ?? 0,
      });
    }
  }

  const out: CorruptionPreview[] = [];
  for (const entry of perCorruption.values()) {
    const newCounter = entry.beforeCounter + entry.countAdded;
    const stacksGained = Math.floor(newCounter / entry.threshold);
    out.push({
      name: entry.name,
      buff: entry.buff,
      threshold: entry.threshold,
      countAdded: entry.countAdded,
      beforeCounter: entry.beforeCounter,
      afterCounter: newCounter - stacksGained * entry.threshold,
      beforeStacks: entry.beforeStacks,
      afterStacks: entry.beforeStacks + stacksGained,
      stacksGained,
    });
  }
  return out;
};

/**
 * Compute the post-combat flag deltas and per-debuff stack additions from
 * equipped corruption items. Pure; does not touch player or combat state.
 */
const computeCorruptionApplication = (
  player: PlayerEntity,
  flags: Record<string, number>,
): CorruptionApplication => {
  const corruptions = collectEquippedCorruptions(player);
  const nextFlags = { ...flags };
  const stacksByDebuff = new Map<string, { buff: Buff; stacks: number }>();

  for (const corruption of corruptions) {
    const flagName = corruptionCounterFlag(corruption);
    const current = (nextFlags[flagName] ?? 0) + corruption.countPerCombat;
    const stacksGained = Math.floor(current / corruption.threshold);
    nextFlags[flagName] = current - stacksGained * corruption.threshold;
    if (stacksGained > 0) {
      const existing = stacksByDebuff.get(corruption.debuff.name);
      if (existing) {
        existing.stacks += stacksGained;
      } else {
        stacksByDebuff.set(corruption.debuff.name, {
          buff: corruption.debuff,
          stacks: stacksGained,
        });
      }
    }
  }

  return { flags: nextFlags, stacksByDebuff };
};

/**
 * Fold equipment corruption into the combat entity's buffs in place via
 * `mutateCombatEntity`, and return the updated flag map.
 *
 * Mutating the in-combat buff (rather than the player's `monthBuffs` directly)
 * matters because the downstream `applyPersistentCombatBuffs` writeback uses
 * the combat-entity buff as the authoritative post-combat value. If we left
 * the combat buff alone and only edited `monthBuffs`, that writeback would
 * overwrite our increment with the pre-corruption stack count.
 *
 * For corruption debuffs that don't yet exist on the player, a fresh buff is
 * pushed onto the combat entity so the writeback creates it in `monthBuffs`
 * for the first time.
 */
export const applyEquipmentCorruption = (
  player: PlayerEntity,
  combatEntity: CombatEntity,
  flags: Record<string, number>,
): Record<string, number> => {
  const { flags: nextFlags, stacksByDebuff } = computeCorruptionApplication(player, flags);
  if (stacksByDebuff.size === 0) {
    return nextFlags;
  }

  mutateCombatEntity(combatEntity, (e) => {
    for (const { buff, stacks } of stacksByDebuff.values()) {
      const idx = e.buffs.findIndex((b) => b.name === buff.name);
      if (idx !== -1) {
        // Mutate stacks in place (do not swap the object) so the buff index's
        // direct references stay valid, matching mutateCombatEntity's set guard.
        e.buffs[idx].stacks += stacks;
      } else {
        const fresh = cloneDeep(buff);
        fresh.stacks = stacks;
        e.buffs.push(fresh);
      }
    }
  });

  return nextFlags;
};
