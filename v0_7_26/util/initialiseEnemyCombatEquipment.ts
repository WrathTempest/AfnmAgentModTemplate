import { createBuff } from '../combat/effects/createBuff';
import { CurrentCombatState } from '../types/combat';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  CombatEntity,
  EnemyEntity,
  TalismanEnchantment,
} from '../types';
import { evaluateScaling } from './evaluateScaling';
import { getFullItem } from './getFullItem';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { applyEquipmentHealthReservation } from './applyEquipmentHealthReservation';

export const initialiseEnemyCombatEquipment = (
  enemy: EnemyEntity,
  combatEntity: CombatEntity,
  combatState: CurrentCombatState,
) => {
  const variables = getVariablesFromEntity(combatEntity, undefined);
  const hasPreinitializedChallengerTalisman =
    enemy.name.startsWith('challenger_') &&
    (enemy.talismans ?? []).some((talismanName) => {
      if (!talismanName) return false;
      const talisman = getFullItem(talismanName);
      if (talisman.kind !== 'talisman') return false;
      return talisman.buffs.some((entry) => {
        const existing = combatEntity.buffs.find((buff) => buff.name === entry.buff.name);
        return (
          existing !== undefined &&
          existing.stacks >= evaluateScaling(entry.buffStacks, variables, 1)
        );
      });
    });

  // Challenge seal entities pre-apply equipment effects so their preview stats
  // are complete. Old saves do not carry equipmentInitialized, so recognize an
  // already-applied talisman buff when loading those saves into combat.
  if (combatEntity.equipmentInitialized || hasPreinitializedChallengerTalisman) {
    combatEntity.equipmentInitialized = true;
    return;
  }

  if (enemy.clothing) {
    const clothing = getFullItem(enemy.clothing);

    if (clothing.kind === 'clothing') {
      if (clothing.buffs) {
        for (const buff of clothing.buffs) {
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

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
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
  }

  if (enemy.artefacts) {
    for (const artefactName of enemy.artefacts) {
      if (!artefactName) {
        continue;
      }
      const artefact = getFullItem(artefactName);

      if (artefact.kind !== 'artefact') {
        continue;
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
  }

  if (enemy.talismans) {
    for (const talismanName of enemy.talismans) {
      if (!talismanName) {
        continue;
      }
      const talisman = getFullItem(talismanName);

      if (talisman.kind !== 'talisman') {
        continue;
      }

      for (const buff of talisman.buffs) {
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

      if (talisman.enchantment) {
        const ench = talisman.enchantment as TalismanEnchantment;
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
  }
  applyEquipmentHealthReservation(combatEntity);
  combatEntity.equipmentInitialized = true;
};
