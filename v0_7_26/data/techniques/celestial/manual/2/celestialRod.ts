import type { BuffEffect, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/celestialRod.png';
import { moonlight, sunlight, celestialRotation } from '../../celestial';
import { celestialRodVfx, heavenPiercingRodVfx } from '../../../../vfx/signatures/celestial-rod';
import rodImage from '../../../../../assets/vfx/signatures/celestial-rod.png';
import piercingRodImage from '../../../../../assets/vfx/signatures/heaven-piercing-rod.png';
import { flag } from '../../../../../util/flag';
import { heavenPiercingRodsBuff } from '../5/heavenPiercingRods';
import type { Scaling } from '../../../../../types/stat';

const rodName = 'Celestial Rod';
const rodLimit = 9;
const rodImpactStacks = 9;
const rodCastAtLimit = 'celestialRodCastAtLimit';
const rodCount = `instances_${flag(rodName)}`;
const rodDamage: Scaling = { value: 2, stat: 'power', upgradeKey: 'power' };
const rodReady = `rodWaiting == 0 && stacks >= ${rodImpactStacks - 1}`;
const piercing = flag(heavenPiercingRodsBuff.name);

// Buff effects read the charge at the start of this trigger. The last charge
// fires the rod, while earlier charges are added to the stack count.
const chargeRod: BuffEffect[] = [
  {
    kind: 'add',
    condition: {
      kind: 'condition',
      condition: `rodWaiting == 0 && stacks < ${rodImpactStacks - 1}`,
    },
    amount: { value: 1, stat: undefined },
  },
  {
    kind: 'damage',
    damageType: 'disruption',
    vfx: [heavenPiercingRodVfx],
    condition: { kind: 'condition', condition: `${rodReady} && ${piercing} > 0` },
    amount: { ...rodDamage, eqn: '1.3 * 0.5' },
  },
  {
    kind: 'damage',
    condition: { kind: 'condition', condition: `${rodReady} && ${piercing} <= 0` },
    amount: rodDamage,
  },
  {
    kind: 'damage',
    vfx: [heavenPiercingRodVfx],
    condition: { kind: 'condition', condition: `${rodReady} && ${piercing} > 0` },
    amount: { ...rodDamage, eqn: '1.3' },
  },
  {
    kind: 'consumeSelf',
    buff: 'self',
    silent: true,
    condition: { kind: 'condition', condition: rodReady },
    amount: { value: 1, stat: undefined, eqn: 'stacks - 1' },
  },
];

export const celestialRod: Technique = {
  name: rodName,
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  tooltip:
    'If you have less than <num>9</num> <name>Celestial Rods</name>, gain a <name>Celestial Rod</name>. Otherwise, return all spent rods and give each rod that is already active <num>1</num> stack. Then, convert all <name>Moonlight</name> to <name>Sunlight</name>.',
  effects: [
    {
      kind: 'trigger',
      triggerKey: rodCastAtLimit,
      condition: { kind: 'condition', condition: `${rodCount} >= ${rodLimit}` },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'condition', condition: `${rodCount} < ${rodLimit}` },
      buff: {
        name: rodName,
        icon: icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        allowMultipleInstances: true,
        maxInstances: rodLimit,
        initialState: { rodWaiting: '0' },
        iconBadgeValue: { value: 1, stat: undefined, eqn: 'rodWaiting == 0 ? stacks : 0' },
        vfx: [celestialRodVfx],
        combatImage: {
          position: 'floating',
          image: rodImage,
          flight: 'hover',
        },
        combatImageByBuff: {
          buff: heavenPiercingRodsBuff.name,
          image: { position: 'floating', image: piercingRodImage, flight: 'hover' },
        },
        combatImageByState: { key: 'rodWaiting', tiers: [{ minimum: 1 }] },
        tooltip:
          'Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain a stack. At <num>9</num> stacks, deal {triggered.[2].amount} damage. The rod returns with <num>1</num> stack at the start of the next round.',
        onRoundStartEffects: [
          {
            kind: 'setState',
            key: 'rodWaiting',
            condition: { kind: 'condition', condition: 'rodWaiting > 0' },
            value: { value: 0, stat: undefined },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              ...chargeRod,
              {
                kind: 'setState',
                key: 'rodWaiting',
                condition: { kind: 'condition', condition: rodReady },
                value: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: rodCastAtLimit,
            effects: [
              ...chargeRod,
              {
                kind: 'setState',
                key: 'rodWaiting',
                condition: { kind: 'condition', condition: `rodWaiting > 0 || (${rodReady})` },
                value: { value: 1, stat: undefined, eqn: 'rodWaiting > 0 ? 0 : 1' },
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
};
