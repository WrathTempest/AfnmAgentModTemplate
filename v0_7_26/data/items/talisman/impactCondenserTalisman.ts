import { Buff, TalismanItem } from '../../../types';
import icon from '../../../assets/item/talisman/impactCondenserTalisman.png';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

const description =
  'A palm-sized black-metal plate holds a blue glass reservoir beneath a lattice of spring-mounted silver pins. Each blow makes the pins strike the formation beneath them, sending a pulse of qi into the reservoir. As the pulses accumulate, the liquid condenses into a measured vial charge.';

const makeImpactCharge = (name: string, talismanName: string): Buff => ({
  name,
  icon,
  canStack: true,
  stats: undefined,
  tooltip: `Consumed by <name>${talismanName}</name> to generate <name>${qiVial.name}</name>`,
  stacks: 1,
});

const makeCondenserBuff = (name: string, charge: Buff, threshold: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you take damage, gain <num>1</num> stack of <name>${charge.name}</name>. At <num>${threshold}</num> stacks, consume {triggered.[2].amount} of <name>${charge.name}</name> to gain <num>1</num> <name>${qiVial.name}</name>.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: charge,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: qiVial,
          condition: {
            kind: 'buff',
            buff: charge,
            mode: 'more',
            count: threshold,
          },
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'consumeSelf',
          buff: charge,
          condition: {
            kind: 'buff',
            buff: charge,
            mode: 'more',
            count: threshold,
          },
          amount: { value: threshold, stat: undefined, upgradeKey: 'chargeGain' },
        },
      ],
    },
  ],
  stacks: 1,
});

const makeTalisman = (
  name: string,
  rarity: TalismanItem['rarity'],
  chargeName: string,
  threshold: number,
  upgradeHarmonies?: TalismanItem['upgradeHarmonies'],
): TalismanItem => {
  const charge = makeImpactCharge(chargeName, name);

  return {
    kind: 'talisman',
    buffs: [
      {
        buff: makeCondenserBuff(name, charge, threshold),
        buffStacks: { value: 1, stat: undefined },
      },
    ],
    name,
    description,
    icon,
    stacks: 1,
    rarity,
    realm: 'lifeFlourishing',
    ...(upgradeHarmonies ? { upgradeHarmonies } : {}),
  };
};

export const impactCondenserTalisman = makeTalisman(
  'Impact Condenser Talisman',
  'empowered',
  'Impact Charge',
  9,
);

export const impactCondenserTalismanPlus = makeTalisman(
  'Impact Condenser Talisman+',
  'resplendent',
  'Impact Charge+',
  8,
);

export const impactCondenserTalismanS = makeTalisman(
  'Impact Condenser Talisman S',
  'incandescent',
  'Impact Charge S',
  7,
  {
    forge: harmonyStatStep('chargeGain', 'Charge Consumed', 6, {
        step: -1,
        tooltip: 'Reduce the <name>Impact Charge</name> consumed per cycle by <num>1</num>',
      }),
  },
);

export const impactCondenserTalismans = [
  impactCondenserTalisman,
  impactCondenserTalismanPlus,
  impactCondenserTalismanS,
];
