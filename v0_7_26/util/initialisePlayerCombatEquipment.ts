import { createBuff } from '../combat/effects/createBuff';
import { CurrentCombatState } from '../types/combat';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  CombatEntity,
  MountEnchantment,
  PlayerEntity,
  TalismanEnchantment,
} from '../types';
import { evaluateScaling } from './evaluateScaling';
import { getFullItem } from './getFullItem';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { scaleFlatEquipmentBuff } from './scaleFlatEquipmentBuff';
import { applyEquipmentHealthReservation } from './applyEquipmentHealthReservation';

export const initialisePlayerCombatEquipment = (
  player: PlayerEntity,
  combatEntity: CombatEntity,
  combatState: CurrentCombatState,
) => {
  const variables = getVariablesFromEntity(combatEntity, undefined);
  const equipmentMultiplier = combatEntity.flatEquipmentMultiplier ?? 1;
  if (player.clothing) {
    const clothing = getFullItem(player.clothing);

    if (clothing.kind === 'clothing') {
      if (clothing.buffs) {
        for (const buff of clothing.buffs) {
          createBuff(
            scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
            evaluateScaling(buff.buffStacks, variables, 1),
            combatEntity,
            combatEntity,
            combatEntity.animations,
            0,
            combatState,
            false,
            [],
            undefined,
          );
        }
      }

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench.buffs) {
          for (const buff of ench.buffs) {
            createBuff(
              scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
              evaluateScaling(buff.buffStacks, variables, 1),
              combatEntity,
              combatEntity,
              combatEntity.animations,
              0,
              combatState,
              false,
              [],
              undefined,
            );
          }
        }
      }
    }
  }

  if (player.mount) {
    const mount = getFullItem(player.mount);

    if (mount.kind === 'mount') {
      if (mount.buffs) {
        for (const buff of mount.buffs) {
          createBuff(
            scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
            evaluateScaling(buff.buffStacks, variables, 1),
            combatEntity,
            combatEntity,
            combatEntity.animations,
            0,
            combatState,
            false,
            [],
            undefined,
          );
        }
      }

      if (mount.enchantment) {
        const ench = mount.enchantment as MountEnchantment;
        if (ench.buffs) {
          for (const buff of ench.buffs) {
            createBuff(
              scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
              evaluateScaling(buff.buffStacks, variables, 1),
              combatEntity,
              combatEntity,
              combatEntity.animations,
              0,
              combatState,
              false,
              [],
              undefined,
            );
          }
        }
      }
    }
  }

  for (const artefactName of player.artefacts) {
    if (!artefactName) {
      continue;
    }
    const artefact = getFullItem(artefactName);

    if (artefact.kind !== 'artefact') {
      continue;
    }

    if (artefact.buffs) {
      for (const buff of artefact.buffs) {
        createBuff(
          scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
          evaluateScaling(buff.buffStacks, variables, 1),
          combatEntity,
          combatEntity,
          combatEntity.animations,
          0,
          combatState,
          false,
          [],
          undefined,
        );
      }
    }

    if (artefact.enchantment) {
      const ench = artefact.enchantment as ArtefactEnchantment;
      if (ench.buffs) {
        for (const buff of ench.buffs) {
          createBuff(
            buff.buff,
            evaluateScaling(buff.buffStacks, variables, 1),
            combatEntity,
            combatEntity,
            combatEntity.animations,
            0,
            combatState,
            false,
            [],
            undefined,
          );
        }
      }
    }
  }

  for (const talismanName of player.talismans) {
    if (!talismanName) {
      continue;
    }
    const talisman = getFullItem(talismanName);

    if (talisman.kind !== 'talisman') {
      continue;
    }

    for (const buff of talisman.buffs) {
      createBuff(
        scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
        evaluateScaling(buff.buffStacks, variables, 1),
        combatEntity,
        combatEntity,
        combatEntity.animations,
        0,
        combatState,
        false,
        [],
        undefined,
      );
    }

    if (talisman.enchantment) {
      const ench = talisman.enchantment as TalismanEnchantment;
      if (ench.buffs) {
        for (const buff of ench.buffs) {
          createBuff(
            scaleFlatEquipmentBuff(buff.buff, equipmentMultiplier),
            evaluateScaling(buff.buffStacks, variables, 1),
            combatEntity,
            combatEntity,
            combatEntity.animations,
            0,
            combatState,
            false,
            [],
            undefined,
          );
        }
      }
    }
  }
  applyEquipmentHealthReservation(combatEntity);
};
