import type { EquipmentAttunement, Item, ItemKind, ItemDesc } from '../types/item';
import { craftingTechniqueMap } from '../data/crafting/allActions';
import { craftingAttunementGem } from '../data/items/attunementGems';
import { createSelector } from '@reduxjs/toolkit';
import type { RootState, GameDataState } from '../types/reduxState';
import { chooseWithCombatBias } from './combatUsageBias';
import type { Technique } from '../types/technique';
import { getTechniqueTypes } from './techniqueTypes';
import { techniqueMap } from '../data/techniques/techniques';
import { realms } from '../types/realm';
import type { CraftingTechnique } from '../types/craftingTechnique';
import { getAttunementKey } from './attunements';
import type { RewardPool } from '../types/item';
import { getFullItem } from './getFullItem';

export type SocketEquipmentKind =
  'clothing' | 'talisman' | 'artefact' | 'mount' | 'cauldron' | 'flame';
export interface GemEquipmentSlot {
  kind: SocketEquipmentKind;
  index?: number;
}
export const isSocketEquipmentKind = (kind: ItemKind): kind is SocketEquipmentKind =>
  kind === 'clothing' ||
  kind === 'talisman' ||
  kind === 'artefact' ||
  kind === 'mount' ||
  kind === 'cauldron' ||
  kind === 'flame';

const isEligibleMastery = (technique: Technique | CraftingTechnique, key: string): boolean => {
  const mastery = technique.upgradeMasteries?.[key]?.incandescent;
  return mastery?.kind === 'upgrade' || mastery?.kind === 'overwriteEffects';
};

/** Applying a gem replaces the equipment's attunements, independently of its enchantment. */
export const canSocketAttunementGem = (equipment: Item, gem: Item): boolean =>
  isSocketEquipmentKind(equipment.kind) &&
  gem.attunementGem === true &&
  !!gem.attunements?.length &&
  gem.attunements.every(
    (entry) =>
      Boolean(entry.crafting) === (equipment.kind === 'cauldron' || equipment.kind === 'flame'),
  );

export const hasApplicableAttunementGem = (
  equipment: Item,
  inventory: readonly ItemDesc[],
): boolean =>
  inventory.some(
    (entry) => (entry.stacks ?? 0) > 0 && canSocketAttunementGem(equipment, getFullItem(entry)),
  );

type Usage = Pick<GameDataState, 'combatUsageBias' | 'craftingActionUses'>;

// Older saves can have a complete loadout and no lifetime action counts.
export const selectGemUsage = createSelector(
  [
    (state: RootState) => state.gameData.combatUsageBias,
    (state: RootState) => state.gameData.craftingActionUses,
    (state: RootState) => state.player.player.craftingLoadout,
  ],
  (combatUsageBias, history, loadout): Usage => ({
    combatUsageBias,
    craftingActionUses: {
      ...Object.fromEntries((loadout ?? []).map((name) => [name, 1])),
      ...history,
    },
  }),
);

export function getGemPoolScore(pool: RewardPool, usage?: Usage): number {
  const roll = pool.rewards[0]?.item.dropAttunements;
  if (roll?.school) return usage?.combatUsageBias?.schools[roll.school] ?? 0;
  if (!roll?.craftingType) return 0;
  const uses = Object.entries(usage?.craftingActionUses ?? {});
  const total = uses.reduce((sum, [, count]) => sum + count, 0);
  return total
    ? uses.reduce(
        (sum, [name, count]) =>
          sum + (craftingTechniqueMap[name]?.type === roll.craftingType ? count : 0),
        0,
      ) / total
    : 0;
}

function getGemCandidates(item: ItemDesc, roll: NonNullable<ItemDesc['dropAttunements']>) {
  const crafting = item.name === craftingAttunementGem.name;
  const candidates = crafting
    ? Object.values(craftingTechniqueMap).filter(
        (action) => !roll.craftingType || action.type === roll.craftingType,
      )
    : Object.values(techniqueMap).filter(
        (technique) => !roll.school || getTechniqueTypes(technique).includes(roll.school),
      );
  return candidates.flatMap((technique) => {
    if (!technique.realm || realms.indexOf(technique.realm) > realms.indexOf(roll.realm)) return [];
    const masteries = Object.keys(technique.upgradeMasteries ?? {}).filter((key) =>
      isEligibleMastery(technique, key),
    );
    return masteries.length ? [{ name: technique.name, masteries }] : [];
  });
}

/** Sample complete gems without replacement. Prefer techniques missing from earlier options. */
export function rollAttunementGemChoices<T extends ItemDesc>(
  item: T,
  limit: number,
  usage?: Usage,
  random: () => number = Math.random,
  previous: readonly ItemDesc[] = [],
): T[] {
  const roll = item.dropAttunements;
  if (!roll || item.attunements?.length)
    return [roll ? { ...item, dropAttunements: undefined } : item];
  const crafting = item.name === craftingAttunementGem.name;
  const weights = crafting ? usage?.craftingActionUses : usage?.combatUsageBias?.techniques;
  const candidates = getGemCandidates(item, roll);
  const baseCount = Math.min(candidates.length, roll.count);
  const appearances = new Map<string, number>();
  function countAppearances(entries: EquipmentAttunement[] = []) {
    for (const { technique } of entries) {
      appearances.set(technique, (appearances.get(technique) ?? 0) + 1);
    }
  }
  for (const gem of previous) countAppearances(gem.attunements);
  const offered = new Set(previous.map((gem) => getAttunementKey(gem.attunements)));
  const results: T[] = [];

  function draw(entries: EquipmentAttunement[], count: number): EquipmentAttunement[] | undefined {
    if (entries.length === count) {
      return offered.has(getAttunementKey(entries)) ? undefined : entries;
    }
    const remaining = candidates.filter(
      (candidate) => !entries.some((entry) => entry.technique === candidate.name),
    );
    while (remaining.length) {
      // Spread unfamiliar actions across the chest. Used actions stay eligible
      // with diminishing weight so another mastery or pairing can still appear.
      const preferred = remaining.filter(
        ({ name }) => !appearances.has(name) || (weights?.[name] ?? 0) > 0,
      );
      const technique = chooseWithCombatBias(
        preferred.length ? preferred : remaining,
        ({ name }) => (weights?.[name] ?? 0) / (1 + (appearances.get(name) ?? 0)),
        random,
      );
      if (!technique) break;
      remaining.splice(remaining.indexOf(technique), 1);
      const masteries = [...technique.masteries];
      while (masteries.length) {
        const mastery = chooseWithCombatBias(masteries, () => 0, random);
        if (!mastery) break;
        masteries.splice(masteries.indexOf(mastery), 1);
        const result = draw(
          [...entries, { technique: technique.name, mastery, ...(crafting && { crafting: true }) }],
          count,
        );
        if (result) return result;
      }
    }
    return undefined;
  }

  while (baseCount > 0 && results.length < limit) {
    const bonus =
      candidates.length > baseCount && roll.bonusSlotChance && random() < roll.bonusSlotChance;
    const attunements = (bonus ? draw([], baseCount + 1) : undefined) ?? draw([], baseCount);
    if (!attunements) break;
    offered.add(getAttunementKey(attunements));
    countAppearances(attunements);
    results.push({ ...item, attunements, dropAttunements: undefined });
  }
  return results;
}

/** Materialise before displaying or granting a drop. Existing rolls are never replaced. */
export const rollAttunementGemDrop = <T extends ItemDesc>(
  item: T,
  bias?: Usage,
  random: () => number = Math.random,
): T =>
  rollAttunementGemChoices(item, 1, bias, random)[0] ?? {
    ...item,
    attunements: [],
    dropAttunements: undefined,
  };

export const materializeAttunementGemDrops = <T extends ItemDesc & { stacks: number }>(
  item: T,
  bias?: Pick<GameDataState, 'combatUsageBias' | 'craftingActionUses'>,
  random: () => number = Math.random,
): T[] => {
  if (!item.dropAttunements) return [item];
  if (item.attunements?.length) return [rollAttunementGemDrop(item, bias, random)];
  return Array.from({ length: Math.max(0, Math.floor(item.stacks)) }, () =>
    rollAttunementGemDrop({ ...item, stacks: 1 }, bias, random),
  );
};
