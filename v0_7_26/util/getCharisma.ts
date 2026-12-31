import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  CondensationArtEnchantment,
  MountEnchantment,
  TalismanEnchantment,
} from '../types/item';
import { getDestinies } from './getDestinies';
import { getFullItem } from './getFullItem';
import { getBackgrounds } from './getBackgrounds';

export const getCharisma = (player: PlayerEntity, breakthrough: BreakthroughState): number => {
  let charisma = player.socialStats.charisma;

  if (player.monthBuffs) {
    for (const buff of player.monthBuffs) {
      if (buff.charisma) {
        charisma +=
          buff.charisma *
          (buff.charismaScalesWithRoomEffectiveness
            ? 1 + (buff.additionalVariables?.roomEffectiveness ?? 0) / 100
            : 1);
      }
    }
  }

  if (player.clothing) {
    const clothing = getFullItem(player.clothing);
    if (clothing.kind === 'clothing') {
      charisma += clothing.charisma;

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench.charisma) {
          charisma += ench.charisma;
        }
      }
    }
  }

  for (const talismanName of player.talismans) {
    if (!talismanName) {
      continue;
    }

    const talisman = getFullItem(talismanName);
    if (talisman.kind === 'talisman') {
      if (talisman.charisma) {
        charisma += talisman.charisma;
      }

      if (talisman.enchantment) {
        const ench = talisman.enchantment as TalismanEnchantment;
        if (ench.charisma) {
          charisma += ench.charisma;
        }
      }
    }
  }

  for (const artefactName of player.artefacts) {
    if (!artefactName) {
      continue;
    }

    const artefact = getFullItem(artefactName);
    if (artefact.kind === 'artefact') {
      if (artefact.charisma) {
        charisma += artefact.charisma;
      }

      if (artefact.enchantment) {
        const ench = artefact.enchantment as ArtefactEnchantment;
        if (ench.charisma) {
          charisma += ench.charisma;
        }
      }
    }
  }

  if (player.mount) {
    const mount = getFullItem(player.mount);
    if (mount.kind === 'mount') {
      if (mount.charisma) {
        charisma += mount.charisma;
      }

      if (mount.enchantment) {
        const ench = mount.enchantment as MountEnchantment;
        if (ench.charisma) {
          charisma += ench.charisma;
        }
      }
    }
  }

  if (breakthrough.qiCondensation?.art?.enchantment) {
    const item = getFullItem(breakthrough.qiCondensation?.art);
    if (item.enchantment) {
      const ench = item.enchantment as CondensationArtEnchantment;
      if (ench.charisma) {
        charisma += ench.charisma;
      }
    }
  }

  for (const destiny of getDestinies(player)) {
    if (destiny?.charisma) {
      charisma += destiny.charisma;
    }
  }

  let charismaMultiplier = 1;
  for (const background of getBackgrounds(player)) {
    charismaMultiplier *= background.charismaMultiplier ?? 1;
  }

  return charisma * charismaMultiplier;
};
