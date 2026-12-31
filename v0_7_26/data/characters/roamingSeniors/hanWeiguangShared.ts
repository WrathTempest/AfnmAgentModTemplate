import { Buff } from '../../../types/buff';
import { CraftingBuff } from '../../../types/craftingBuff';
import portraitAsset from '../../../assets/npc/HanWeiguangPortrait.png';

export const hanWeiguangName = 'Han Weiguang';

const surveyedOpening: Buff = {
  name: 'Surveyed Opening',
  icon: portraitAsset,
  canStack: false,
  stats: { vulnerability: { value: 20, stat: undefined } },
  stacks: 1,
};

const coveringCut: Buff = {
  name: 'Covering Cut',
  icon: portraitAsset,
  canStack: true,
  stats: undefined,
  tooltip: `Reduce incoming damage by <num>100%</num> and deal {damage.amount} damage. Then, lose <num>1</num> stack.`,
  damageInterceptorEffects: [
    {
      damageModifier: { kind: 'reduce', percent: 100 },
      effects: [
        { kind: 'damage', amount: { value: 0.4, stat: 'power' } },
        { kind: 'add', amount: { value: -1, stat: undefined } },
      ],
    },
  ],
  stacks: 1,
};

export const hanWeiguangCombatBuff: Omit<Buff, 'name' | 'icon'> = {
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    { kind: 'buffTarget', buff: surveyedOpening, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: coveringCut, amount: { value: 2, stat: undefined } },
  ],
  stacks: 1,
};

export const hanWeiguangCraftingBuff: Omit<CraftingBuff, 'name' | 'icon'> = {
  canStack: false,
  stats: {
    intensity: { value: 0.1, stat: 'intensity' },
    control: { value: 0.1, stat: 'control' },
  },
  tooltip: 'Prevent the first <num>2</num> times you would lose stability.',
  effects: [],
  additionalVariables: { preventedStabilityLosses: 0, preventionLimit: 2 },
  craftingEffectInterceptors: [
    {
      scope: 'resource',
      appliesTo: ['stability'],
      trigger: {
        kind: 'condition',
        condition: 'amount < 0 && preventedStabilityLosses < preventionLimit',
      },
      modifier: { kind: 'multiply', value: 0 },
      effects: [
        {
          kind: 'setState',
          key: 'preventedStabilityLosses',
          mode: 'add',
          value: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};
