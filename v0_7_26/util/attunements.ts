import { getEquippedFlames } from './equippedFlames';
import type { PlayerEntity } from '../types/entity';
import type { EquipmentAttunement } from '../types/item';
import type {
  Technique,
  UpgradeTechniqueMastery,
  OverwriteEffectsTechniqueMastery,
} from '../types/technique';

export const getAttunementMastery = (
  technique: Technique,
  masteryKey: string,
): UpgradeTechniqueMastery | OverwriteEffectsTechniqueMastery | undefined => {
  const mastery = technique.upgradeMasteries?.[masteryKey]?.incandescent;
  if (mastery?.kind === 'upgrade' || mastery?.kind === 'overwriteEffects') return mastery;
  return undefined;
};

export const getAttunementEquipment = (player: PlayerEntity, crafting = false) =>
  crafting
    ? [player.cauldron, ...getEquippedFlames(player)]
    : [player.clothing, ...player.talismans, ...player.artefacts, player.mount];

/** The first equipped source wins for each technique. */
export const getEquippedAttunements = (
  player: PlayerEntity,
  crafting = false,
): EquipmentAttunement[] => {
  const seen = new Set<string>();
  return getAttunementEquipment(player, crafting)
    .flatMap((item) => item?.attunements ?? [])
    .filter(({ technique, crafting: craftingEntry }) => {
      if (Boolean(craftingEntry) !== crafting) return false;
      if (seen.has(technique)) return false;
      seen.add(technique);
      return true;
    });
};

/** Order within a technique determines its active attunement and is part of item identity. */
export const getAttunementKey = (attunements: EquipmentAttunement[] | undefined): string =>
  attunements?.length
    ? JSON.stringify(
        attunements
          .slice()
          .sort((a, b) => (a.technique < b.technique ? -1 : a.technique > b.technique ? 1 : 0))
          .map(({ technique, mastery, crafting }) =>
            JSON.stringify(crafting ? [technique, mastery, 'crafting'] : [technique, mastery]),
          ),
      )
    : '';
