import { CraftingBuff, CraftingTechnique } from '../../../types';
import stablizingCircuitIconAsset from '../../../assets/techniques/support/StablizingCircuit.png';

export const stabilizingCircuitBuff: CraftingBuff = {
  name: 'Stabilizing Circuit',
  icon: stablizingCircuitIconAsset,
  iconSegments: [
    { stateKey: 'fusionC', litAt: 0, color: 'lime' },
    { stateKey: 'stabC', litAt: 0, color: 'yellow' },
    { stateKey: 'supportC', litAt: 0, color: '#c71ec1' },
    { stateKey: 'refineC', litAt: 0, color: 'cyan' },
  ],
  canStack: false,
  stats: undefined,
  initialState: {
    fusionC: '0',
    refineC: '0',
    supportC: '0',
    stabC: '0',
  },
  tooltip: `Each time you use all <num>4</num> crafting action types, restore {maxStability.amount} <name>Max Stability</name>.`,
  stateTooltip:
    '<fusion>Fusion</fusion>: {fusionC}/1<br><refine>Refine</refine>: {refineC}/1<br><support>Support</support>: {supportC}/1<br><stability>Stability</stability>: {stabC}/1<br>',
  effects: [
    {
      kind: 'maxStability',
      condition: {
        kind: 'condition',
        condition: `fusionC == 1 && refineC == 1 && supportC == 1 && stabC == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'maxRestore',
      },
    },
    {
      kind: 'setState',
      key: 'fusionC',
      keys: ['refineC', 'supportC', 'stabC'],
      mode: 'set',
      condition: {
        kind: 'condition',
        condition: `fusionC == 1 && refineC == 1 && supportC == 1 && stabC == 1`,
      },
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  onFusion: [
    {
      kind: 'setState',
      key: 'fusionC',
      mode: 'set',
      value: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRefine: [
    {
      kind: 'setState',
      key: 'refineC',
      mode: 'set',
      value: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onSupport: [
    {
      kind: 'setState',
      key: 'supportC',
      mode: 'set',
      value: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onStabilize: [
    {
      kind: 'setState',
      key: 'stabC',
      mode: 'set',
      value: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 0,
  displayLocation: 'avatar',
};

export const stabilizingCircuit: CraftingTechnique = {
  name: 'Stablizing Circuit',
  displayName: 'Stabilizing Circuit',
  icon: stablizingCircuitIconAsset,
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 9999999,
  dropletCost: 3,
  effects: [
    {
      kind: 'createBuff',
      buff: stabilizingCircuitBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
};
