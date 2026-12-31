import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import iconAsset from '../../../assets/item/clothing/Sinew-BoundWraps.png';
import { combatStatToName } from '../../../types';

const description =
  "Ying Meihua taught that a technique is a living thing, and never more so than in the hands of someone willing to refine it under fire. Wraps of this make put that lesson in the wearer's hands: spirit sinew sewn through the leather echoes each blow the wearer lands, gathers those echoes in the strands, and looses them through their knuckles between exchanges as one uncoiling strike.";

const fistDamageTrigger = 'damageHp-fist';

const makeBuff = (name: string, conversion: number): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  type: 'fist',
  initialState: { storedDamage: '0' },
  stateTooltip: 'Stored damage: <num>{storedDamage}</num>',
  tooltip: `Each time you deal damage with a <name>Fist</name> technique, store <num>${conversion * 100}%</num> of it. At the end of the round, deal the stored damage. This damage has <num>+10%</num> <name>Overcrit</name>.`,
  triggeredBuffEffects: [
    {
      trigger: fistDamageTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'storedDamage',
          mode: 'add',
          value: { value: 0, stat: undefined, additiveEqn: `damage * ${conversion}` },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: 'storedDamage > 0' },
      amount: { value: 1, stat: undefined, eqn: 'storedDamage' },
      // The release amount is the stored damage (no power multiplier), but the
      // buff still grants +10% Overcrit on this hit and should roll crit.
      scalesCrit: true,
      statChanges: {
        overcrit: { value: 10, stat: undefined, cantUpgrade: true },
      },
    },
    {
      kind: 'setState',
      key: 'storedDamage',
      mode: 'set',
      value: { value: 0, stat: undefined },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
});

export const sinewBoundWraps: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    dr: 3,
    fistBoost: 20,
  },
  buffs: [
    {
      buff: makeBuff('Sinew-Bound Wraps', 0.05),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sinew-Bound Wraps',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const sinewBoundWrapsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    dr: 5,
    fistBoost: 25,
  },
  buffs: [
    {
      buff: makeBuff('Sinew-Bound Wraps+', 0.075),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sinew-Bound Wraps+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const sinewBoundWrapsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    dr: 9,
    fistBoost: 30,
  },
  buffs: [
    {
      buff: makeBuff('Sinew-Bound Wraps S', 0.1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sinew-Bound Wraps S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_dr', combatStatToName.dr),
    forge: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
    resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const sinewBoundWrapsList = [sinewBoundWraps, sinewBoundWrapsPlus, sinewBoundWrapsS];
