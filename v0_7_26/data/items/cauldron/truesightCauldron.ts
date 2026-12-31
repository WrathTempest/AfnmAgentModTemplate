import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/truesightCauldron.png';

export const truesightCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Early',
      { pool: 0, control: 0.13, intensity: 0.14 },
      'cauldron',
    ),
    successChanceBonus: 0.15,
  },
  name: `Truesight Cauldron`,
  description:
    'It is only through the strength of Eon Glass that this cauldron is possible to create. With almost fully transparent walls, the crafter can fully observe every part of the fusion process, allowing them to make even the most minute adjustments to their qi flow.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const truesightCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Early',
      { pool: 0, control: 0.23, intensity: 0.2 },
      'cauldron',
    ),
    successChanceBonus: 0.17,
  },
  name: `Truesight Cauldron+`,
  description:
    'It is only through the strength of Eon Glass that this cauldron is possible to create. With almost fully transparent walls, the crafter can fully observe every part of the fusion process, allowing them to make even the most minute adjustments to their qi flow.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const truesightCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Early',
      { pool: 0, control: 0.33, intensity: 0.26 },
      'cauldron',
    ),
    successChanceBonus: 0.2,
  },
  name: `Truesight Cauldron S`,
  description:
    'It is only through the strength of Eon Glass that this cauldron is possible to create. With almost fully transparent walls, the crafter can fully observe every part of the fusion process, allowing them to make even the most minute adjustments to their qi flow.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    resonance: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatUpgrade('stats_successChanceBonus', 'Action Success Chance'),
  },
};

export const truesightCauldronUVI: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'lifeFlourishing',
      'Early',
      { pool: 0, control: 0.33, intensity: 0.26 },
      'cauldron',
    ),
    successChanceBonus: 0.26,
  },
  name: `Truesight Cauldron U (VI)`,
  description:
    'It is only through the strength of Eon Glass that this cauldron is possible to create. With almost fully transparent walls, the crafter can fully observe every part of the fusion process, allowing them to make even the most minute adjustments to their qi flow.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: truesightCauldronS,
  upgradeHarmonies: truesightCauldronS.upgradeHarmonies,
};

export const truesightCauldrons = [
  truesightCauldron,
  truesightCauldronPlus,
  truesightCauldronS,
  truesightCauldronUVI,
];
