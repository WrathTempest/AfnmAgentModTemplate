import type { Buff } from '../../types/buff';
import type { CraftingBuff } from '../../types/craftingBuff';
import icon from '../../assets/npc/zhiwuPortrait.png';

export const zhiwuSap: Buff = {
  name: 'Sap',
  icon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Increase your next barrier gain by {amplifier.percent} per stack, then consume all <name>Sap</name>.',
  techniqueAmplifierEffects: [
    {
      amplifier: { value: 0.03, stat: undefined, scaling: 'stacks', additiveEqn: '1' },
      appliesTo: ['barrier'],
      effects: [{ kind: 'negate' }],
    },
  ],
  stacks: 1,
};

export const zhiwuCombatFollowBuff: Omit<Buff, 'name' | 'icon'> = {
  canStack: false,
  stats: undefined,
  tooltip:
    'Each time you deal damage, gain {triggered.[0].buffSelf.amount} of <name>Sap</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [{ kind: 'buffSelf', buff: zhiwuSap, amount: { value: 1, stat: undefined } }],
    },
  ],
  stacks: 1,
};

export const zhiwuCraftingFollowBuff: Omit<CraftingBuff, 'name' | 'icon'> = {
  canStack: false,
  stats: undefined,
  tooltip:
    'Each Fusion action gains <num>1</num> <name>Sap</name>. On Stabilize actions, consume all <name>Sap</name> to restore <num>1</num> stability per Sap.',
  initialState: { sap: '0' },
  stateTooltip: '<name>Sap</name>: <num>{sap}</num>',
  effects: [],
  onFusion: [{ kind: 'setState', key: 'sap', mode: 'add', value: { value: 1, stat: undefined } }],
  onStabilize: [
    { kind: 'stability', amount: { value: 1, stat: undefined, eqn: 'sap' } },
    { kind: 'setState', key: 'sap', value: { value: 0, stat: undefined } },
  ],
  stacks: 1,
  displayLocation: 'none',
};
