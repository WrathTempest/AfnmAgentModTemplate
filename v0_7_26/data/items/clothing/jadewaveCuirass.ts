import { Buff } from '../../../types/buff';
import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

// TODO: replace placeholder asset with bespoke jadewave cuirass art
import iconAsset from '../../../assets/item/clothing/JadewaveCuirassV.png';

const description =
  'Heavy jade plate over a lattice of bloom-infested formations. When qi is passed through their filigree it resonates with the corruption, drawing down the cultivators own protective qi to fuel its deadly aggression.';

const makeBuff = (name: string, powerScale: number): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip:
    'Each time you attack, if you have at least <num>10%</num> barrier deal an additional <num>{damage.amount}</num> damage and take an equal amount as <name>Disruption Damage</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'damage',
          condition: {
            kind: 'condition',
            condition: 'barrier / maxbarrier > 0.1',
          },
          amount: { value: powerScale, stat: 'power', upgradeKey: 'powerScale' },
        },
        {
          kind: 'damageSelf',
          amount: { value: powerScale, stat: 'power', upgradeKey: 'powerScale' },
          condition: {
            kind: 'condition',
            condition: 'barrier / maxbarrier > 0.1',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

// One harmony per upgradeable field. `powerScale` drives the extra damage and
// the matching self-damage in lockstep, so its tooltip names both halves. The
// last three are undeclared and resolve to their own signature clothing stat.
const jadewaveCuirassHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
  inscription: harmonyStatUpgrade('powerScale', 'Jadewave Damage', {
      tooltip: 'Increase the <name>Jadewave</name> damage dealt and taken by <num>{change}%</num>',
    }),
};

export const jadewaveCuirassV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.7),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.0),
    barrierMitigation: 12,
    barrierBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Jadewave Cuirass', 0.15),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadewave Cuirass (V)',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  hiddenPotential: 10,
  upgradeHarmonies: jadewaveCuirassHarmonies,
};

export const jadewaveCuirassVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.05),
    barrierMitigation: 15,
    barrierBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Jadewave Cuirass', 0.2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadewave Cuirass (VI)',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  hiddenPotential: 12,
  upgradeHarmonies: jadewaveCuirassHarmonies,
};

export const jadewaveCuirasses = [jadewaveCuirassV, jadewaveCuirassVI];
