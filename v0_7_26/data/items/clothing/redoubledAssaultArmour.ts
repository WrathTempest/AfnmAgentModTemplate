import { Buff, ClothingItem, Realm, expectedPowerPerMuscle, realms } from '../../../types';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/RedoubledAssaultArmour.png';

const makeAssaultBuff = (bonus: number): Buff => {
  const preparedAssault: Buff = {
    name: 'Prepared Assault',
    tooltip:
      'Increase the next damage you deal by {amplifier.percent} per stack, then remove all stacks. Maximum of <num>3</num> stacks.',
    icon,
    canStack: true,
    stacks: 1,
    maxStacks: 3,
    stats: undefined,
    techniqueAmplifierEffects: [
      {
        appliesTo: ['damage'],
        trigger: { kind: 'condition', condition: 'amount > 0' },
        amplifier: { value: bonus, stat: undefined, scaling: 'stacks', additiveEqn: '1' },
        effects: [{ kind: 'negate' }],
      },
    ],
  };
  const preparedGuard: Buff = {
    ...preparedAssault,
    name: 'Prepared Guard',
    tooltip:
      'Increase the next barrier, temporary health, or healing you gain by {amplifier.percent} per stack, then remove all stacks. Maximum of <num>3</num> stacks.',
    techniqueAmplifierEffects: [
      {
        appliesTo: ['barrier', 'tempHealth', 'heal'],
        trigger: { kind: 'condition', condition: 'amount > 0' },
        amplifier: { value: bonus, stat: undefined, scaling: 'stacks', additiveEqn: '1' },
        effects: [{ kind: 'negate' }],
      },
    ],
  };
  return {
    name: 'Redoubled Assault',
    icon,
    canStack: false,
    stacks: 1,
    stats: undefined,
    tooltip:
      'Each time you gain barrier, temporary health, or healing, gain <num>1</num> stack of <name>Prepared Assault</name>. Each time you deal damage, gain <num>1</num> stack of <name>Prepared Guard</name>.',
    triggeredBuffEffects: [
      ...['barrierGained', 'temporaryHealthGained', 'healthHealed'].map<
        NonNullable<Buff['triggeredBuffEffects']>[number]
      >((trigger) => ({
        trigger,
        effects: [
          { kind: 'buffSelf', buff: preparedAssault, amount: { value: 1, stat: undefined } },
        ],
      })),
      {
        trigger: 'use.damage',
        effects: [{ kind: 'buffSelf', buff: preparedGuard, amount: { value: 1, stat: undefined } }],
      },
    ],
  };
};

export const redoubledAssaultArmour: ClothingItem & { realm: Realm } = {
  kind: 'clothing',
  name: 'Redoubled Assault Armour',
  description:
    'Overlapping red plates leave your shoulders free to turn. Copper channels run from the spine to the wrists, warming against your arms each time you draw them back to strike.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  charisma: getClothingCharisma('bodyForging', 1),
  stats: {
    defense: getClothingDefense('bodyForging', 1.8),
    power: Math.floor(getScaledStat('bodyForging', 'Early', expectedPowerPerMuscle) * 0.15),
  },
  buffs: [{ buff: makeAssaultBuff(0.1), buffStacks: { value: 1, stat: undefined } }],
  valueTier: 0,
};

const upgradeArmour = (
  previous: ClothingItem,
  realm: Realm,
  suffix: string,
  bonus: number,
): ClothingItem & { realm: Realm } => ({
  ...previous,
  name: `Redoubled Assault Armour (${suffix})`,
  realm,
  upgradedFrom: previous,
  minimumPotential: realms.indexOf(realm) + 1,
  charisma: getClothingCharisma(realm, 1),
  stats: {
    defense: getClothingDefense(realm, 1.8),
    power: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.15),
  },
  buffs: [{ buff: makeAssaultBuff(bonus), buffStacks: { value: 1, stat: undefined } }],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  },
});

export const redoubledAssaultArmourII = upgradeArmour(
  redoubledAssaultArmour,
  'meridianOpening',
  'II',
  0.15,
);
export const redoubledAssaultArmourIII = upgradeArmour(
  redoubledAssaultArmourII,
  'qiCondensation',
  'III',
  0.2,
);
export const redoubledAssaultArmourIV = upgradeArmour(
  redoubledAssaultArmourIII,
  'coreFormation',
  'IV',
  0.25,
);
export const redoubledAssaultArmourV = upgradeArmour(
  redoubledAssaultArmourIV,
  'pillarCreation',
  'V',
  0.3,
);
export const redoubledAssaultArmourVI = upgradeArmour(
  redoubledAssaultArmourV,
  'lifeFlourishing',
  'VI',
  0.35,
);

export const redoubledAssaultArmours = [
  redoubledAssaultArmour,
  redoubledAssaultArmourII,
  redoubledAssaultArmourIII,
  redoubledAssaultArmourIV,
  redoubledAssaultArmourV,
  redoubledAssaultArmourVI,
];
