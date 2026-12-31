import { ClothingItem, expectedDefensePerSkin, expectedPowerPerMuscle } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import icon from '../../../assets/item/clothing/inscriptionRobe.png';

export const inscriptionRobeII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.55),
  stats: {
    power: -Math.floor(getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) * 0.15),
    defense: Math.floor(getScaledStat('meridianOpening', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 15,
  },
  name: 'Inscription Robe',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const inscriptionRobeIIPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.6),
  stats: {
    power: -Math.floor(getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) * 0.12),
    defense: Math.floor(getScaledStat('meridianOpening', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 17,
  },
  name: 'Inscription Robe+',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const inscriptionRobeIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.6),
  stats: {
    power: -Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.15),
    defense: Math.floor(getScaledStat('qiCondensation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 20,
  },
  name: 'Inscription Robe (III)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const inscriptionRobeIIIPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.65),
  stats: {
    power: -Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.12),
    defense: Math.floor(getScaledStat('qiCondensation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 23,
  },
  name: 'Inscription Robe+ (III)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const inscriptionRobeIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.65),
  stats: {
    power: -Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.15),
    defense: Math.floor(getScaledStat('coreFormation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 25,
  },
  name: 'Inscription Robe (IV)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const inscriptionRobeIVPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.7),
  stats: {
    power: -Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.12),
    defense: Math.floor(getScaledStat('coreFormation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 28,
  },
  name: 'Inscription Robe+ (IV)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const inscriptionRobeIVS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.75),
  stats: {
    power: -Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.08),
    defense: Math.floor(getScaledStat('coreFormation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 31,
  },
  name: 'Inscription Robe S (IV)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    alchemical: harmonyStatUpgrade('stats_power', 'Power', {
        threshold: 5,
        percent: -25,
        tooltip: 'Reduce <name>Power</name> penalty by <num>25%</num>',
      }),
  },
};

export const inscriptionRobeVU: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.75),
  stats: {
    power: -Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 0.08),
    defense: Math.floor(getScaledStat('pillarCreation', 'Early', expectedDefensePerSkin) * 0.5),
    itemEffectiveness: 35,
  },
  name: 'Inscription Robe U (V)',
  description: `A robe flashing with runic inscriptions. The wearer is blessed with guidance of the heavens, enhancing the potency of their pills, concoctions, and items. This robe is typically a piece exclusive to the elite reserve powers of a sect and their formation masters and maintainers. It submerges the wearer within a portion of the power of the heavens, assisting them in following the ebb and flow of energy, allowing them to guide and 'borrow' a scrap of that power.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: inscriptionRobeIVS,
  upgradeHarmonies: inscriptionRobeIVS.upgradeHarmonies,
};

export const inscriptionRobes = [
  inscriptionRobeII,
  inscriptionRobeIIPlus,
  inscriptionRobeIII,
  inscriptionRobeIIIPlus,
  inscriptionRobeIV,
  inscriptionRobeIVPlus,
  inscriptionRobeIVS,
  inscriptionRobeVU,
];
