import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon1 from '../../../assets/item/clothing/fadedSilkRobes.png';
import icon2 from '../../../assets/item/clothing/restoredSilkRobes.png';
import icon3 from '../../../assets/item/clothing/concordSilkRobes.png';

const silkWard = (barrier: number): Buff => ({
  name: 'Silk Ward',
  icon: icon1,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'barrier',
      amount: { value: barrier, stat: 'maxbarrier', upgradeKey: 'silkWard' },
    },
  ],
  stacks: 1,
});

const robeHarmonies: ClothingItem['upgradeHarmonies'] = {
  alchemical: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  inscription: harmonyStatUpgrade('silkWard', 'Opening Barrier'),
};

export const fadedSilkRobes: ClothingItem = {
  kind: 'clothing',
  name: 'Faded Silk Robes',
  description:
    'The silk falls neatly from your shoulders despite the faded dye and fraying cuffs. Silver stitches catch the light along the collar, where a faint film of qi presses against your fingers. Enough of the embroidered pattern remains to guide a careful repair.',
  icon: icon1,
  charisma: getClothingCharisma('bodyForging', 2.5),
  stats: {
    defense: getClothingDefense('bodyForging', 0.3),
    barrierMitigation: 2,
  },
  buffs: [{ buff: silkWard(0.1), buffStacks: { value: 1, stat: undefined } }],
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
};

export const restoredSilkRobes: ClothingItem = {
  ...fadedSilkRobes,
  name: 'Restored Silk Robes',
  description:
    'Fresh silk closes the worn cuffs, and silver embroidery runs continuously around your collar and sleeves. When you draw qi through the stitches, a thin barrier settles over the cloth. The lining has room for further embroidery.',
  charisma: getClothingCharisma('bodyForging', 2.5),
  stats: {
    defense: getClothingDefense('bodyForging', 0.5),
    barrierMitigation: 5,
  },
  icon: icon2,
  buffs: [{ buff: silkWard(0.2), buffStacks: { value: 1, stat: undefined } }],
  rarity: 'incandescent',
  realm: 'bodyForging',
  upgradedFrom: fadedSilkRobes,
  minimumPotential: 2,
  upgradeHarmonies: robeHarmonies,
};

export const restoredSilkRobesII: ClothingItem = {
  ...restoredSilkRobes,
  name: 'Restored Silk Robes (II)',
  charisma: getClothingCharisma('meridianOpening', 2.5),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.5),
    barrierMitigation: 6,
  },
  buffs: [{ buff: silkWard(0.3), buffStacks: { value: 1, stat: undefined } }],
  realm: 'meridianOpening',
  upgradedFrom: restoredSilkRobes,
  minimumPotential: 3,
};

export const concordSilkRobes: ClothingItem = {
  ...restoredSilkRobesII,
  name: 'Concord Silk Robes',
  icon: icon3,
  description:
    'Paired silver threads cross the deep blue silk from collar to hem. As your companions channel qi beside you, the embroidery brightens in matching pulses, and you feel each pulse through the smooth lining against your skin.',
  charisma: getClothingCharisma('qiCondensation', 2.5),
  companionCharismaScaling: 10,
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    barrierMitigation: 7,
  },
  realm: 'qiCondensation',
  upgradedFrom: restoredSilkRobesII,
  minimumPotential: 4,
};

export const concordSilkRobesIV: ClothingItem = {
  ...concordSilkRobes,
  name: 'Concord Silk Robes (IV)',
  charisma: getClothingCharisma('coreFormation', 2.5),
  companionCharismaScaling: 15,
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    barrierMitigation: 8,
  },
  realm: 'coreFormation',
  upgradedFrom: concordSilkRobes,
  minimumPotential: 5,
  upgradeHarmonies: {
    ...robeHarmonies,
    forge: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_companionCharismaScaling', 'Charisma Scaling of Companion Effects'),
  },
};

export const concordSilkRobesV: ClothingItem = {
  ...concordSilkRobesIV,
  name: 'Concord Silk Robes (V)',
  charisma: getClothingCharisma('pillarCreation', 2.5),
  companionCharismaScaling: 20,
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 9,
  },
  realm: 'pillarCreation',
  upgradedFrom: concordSilkRobesIV,
  minimumPotential: 6,
};

export const concordSilkRobesVI: ClothingItem = {
  ...concordSilkRobesV,
  name: 'Concord Silk Robes (VI)',
  charisma: getClothingCharisma('lifeFlourishing', 2.5),
  companionCharismaScaling: 25,
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 10,
  },
  realm: 'lifeFlourishing',
  upgradedFrom: concordSilkRobesV,
  minimumPotential: 7,
};

export const silkRobes = [
  fadedSilkRobes,
  restoredSilkRobes,
  restoredSilkRobesII,
  concordSilkRobes,
  concordSilkRobesIV,
  concordSilkRobesV,
  concordSilkRobesVI,
];
