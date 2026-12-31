import { Buff } from '../../../types/buff';
import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

// TODO: replace placeholder asset with bespoke jadespark seal art
import icon from '../../../assets/item/talisman/JadesparkSealV.png';

const description =
  'As with many of the relics pulled from the depths of Yu Mai mine, the formations that once powered them have been twisted and warped by the bloom. This corruption leaves most items as worthless jade husks, but in some cases it produces enhancements that elevate the item far above its humble origins.';

const makeChargeBuff = (name: string, damageAmp: number): Buff => ({
  name,
  icon,
  canStack: true,
  stats: undefined,
  stacks: 1,
  techniqueAmplifierEffects: [
    {
      amplifier: { stat: undefined, value: damageAmp, upgradeKey: 'damageAmp' },
      effects: [
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
      appliesTo: ['damage'],
    },
  ],
});

const makeSealBuff = (name: string, ampValue: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  initialState: { charge: '0' },
  tooltip:
    'For every <num>3%</num> of health you heal, gain <num>1</num> stack of {buffSelf.buff}.',
  triggeredBuffEffects: [
    {
      trigger: 'healthHealed',
      effects: [
        {
          kind: 'setState',
          key: 'charge',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'healAmount' },
        },
        {
          kind: 'buffSelf',
          buff: makeChargeBuff(`${name} Charge`, ampValue),
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'floor(charge * 100 / (maxhp * 3))',
          },
        },
        {
          kind: 'setState',
          key: 'charge',
          mode: 'set',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'charge - floor(charge * 100 / (maxhp * 3)) * maxhp * 3 / 100',
          },
        },
      ],
    },
  ],

  stacks: 1,
});

const sealV = makeSealBuff('Jadespark Seal (V)', 1.2);

const sealVI = makeSealBuff('Jadespark Seal (VI)', 1.4);

// The charge multiplier is the seal's one upgradeable field, so one harmony
// claims it. The other five are undeclared and resolve to their own signature
// talisman stat. The forge bonus is halved from the default 20% to 10% per
// threshold: the seal's damageAmp stacks multiplicatively with itself, so the
// default bonus pushed the unique bucket to ~124% at 12 stars.
const jadesparkSealHarmonies: TalismanItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('damageAmp', 'Damage Multiplier', { percent: 10 }),
};

export const jadesparkSealV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sealV,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadespark Seal (V)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  hiddenPotential: 10,
  upgradeHarmonies: jadesparkSealHarmonies,
};

export const jadesparkSealVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sealVI,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadespark Seal (VI)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  hiddenPotential: 12,
  upgradeHarmonies: jadesparkSealHarmonies,
};

export const jadesparkSeals = [jadesparkSealV, jadesparkSealVI];
