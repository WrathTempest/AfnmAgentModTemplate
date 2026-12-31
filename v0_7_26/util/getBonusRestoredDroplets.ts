import { getEquippedFlames } from './equippedFlames';
import { realms } from '../types';
import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  CondensationArtEnchantment,
  ItemDesc,
  TalismanEnchantment,
} from '../types/item';
import { getFullItem } from './getFullItem';
import { getPillarCreationStats } from './getPillarCreationStats';

const getSharedBonusRestoredDroplets = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): number => {
  let bonus = 0;

  const art = breakthrough.qiCondensation?.art
    ? getFullItem(breakthrough.qiCondensation.art)
    : undefined;
  if (art && art.kind === 'condensation_art') {
    bonus += art.restoredDroplets ?? 0;
    if (art.enchantment) {
      const ench = art.enchantment as CondensationArtEnchantment;
      bonus += ench.restoredDroplets ?? 0;
    }
  }

  if (realms.indexOf(player.realm) > realms.indexOf('pillarCreation')) {
    const pillarStats = getPillarCreationStats(breakthrough);
    bonus += pillarStats.dropletRegen ?? 0;
  }

  return bonus;
};

const getCombatEquipmentBonusRestoredDroplets = (player: PlayerEntity): number => {
  let bonus = 0;

  const clothing = player.clothing ? getFullItem(player.clothing) : undefined;
  if (clothing && clothing.kind === 'clothing') {
    if (clothing.enchantment) {
      const ench = clothing.enchantment as ClothingEnchantment;
      bonus += ench.restoredDroplets ?? 0;
    }
  }

  const talismans = (player.talismans ?? [])
    .map(getFullItem)
    .filter((t) => t && t.kind === 'talisman');
  for (const talisman of talismans) {
    if (talisman.enchantment) {
      const ench = talisman.enchantment as TalismanEnchantment;
      bonus += ench.restoredDroplets ?? 0;
    }
  }

  const artefacts = (player.artefacts ?? [])
    .map(getFullItem)
    .filter((t) => t && t.kind === 'artefact');
  for (const artefact of artefacts) {
    if (artefact.enchantment) {
      const ench = artefact.enchantment as ArtefactEnchantment;
      bonus += ench.restoredDroplets ?? 0;
    }
  }

  return bonus;
};

const getEquipmentDropletRegen = (equipment: Array<ItemDesc | undefined>): number => {
  let bonus = 0;
  for (const itemDesc of equipment) {
    if (itemDesc) {
      bonus += getFullItem(itemDesc)?.dropletRegen ?? 0;
    }
  }
  return bonus;
};

/** Droplet regeneration after combat. Universal sources and worn combat gear apply. */
export const getBonusRestoredDroplets = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): number => {
  if (!breakthrough.qiCondensation?.vessel) {
    return 0;
  }

  return (
    getSharedBonusRestoredDroplets(player, breakthrough) +
    getCombatEquipmentBonusRestoredDroplets(player) +
    getEquipmentDropletRegen([
      player.clothing,
      ...(player.talismans ?? []),
      ...(player.artefacts ?? []),
      player.mount,
    ])
  );
};

/** Droplet regeneration after a craft. Universal sources and crafting gear apply. */
export const getCraftingBonusRestoredDroplets = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): number => {
  if (!breakthrough.qiCondensation?.vessel) {
    return 0;
  }

  return (
    getSharedBonusRestoredDroplets(player, breakthrough) +
    getEquipmentDropletRegen([player.cauldron, ...getEquippedFlames(player)])
  );
};
