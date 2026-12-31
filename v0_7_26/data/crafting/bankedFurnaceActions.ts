import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingTechnique } from '../../types/craftingTechnique';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createStabilityUpgradeMap,
} from './mastery/createUpgradeMap';
import heatIcon from '../../assets/techniques/crafting/BankedHeat.png';
import bankTheFurnaceIcon from '../../assets/techniques/crafting/BanktheFurnace.png';
import fuseIcon from '../../assets/techniques/crafting/StokeandFuse.png';
import refineIcon from '../../assets/techniques/crafting/DrawtheTemper.png';
import quenchIcon from '../../assets/techniques/crafting/QuenchtheFurnace.png';
import releaseIcon from '../../assets/techniques/crafting/EmptytheFurnace.png';

export const bankedHeat: CraftingBuff = {
  name: 'Banked Heat',
  icon: heatIcon,
  canStack: true,
  maxStacks: 6,
  stats: undefined,
  effects: [],
  onFusion: [{ kind: 'addStack', stacks: { value: 1, stat: undefined } }],
  stacks: 1,
  displayLocation: 'avatar',
};

export const stokeAndFuse: CraftingTechnique = {
  name: 'Stoke and Fuse',
  icon: fuseIcon,
  realm: 'qiCondensation',
  type: 'fusion',
  poolCost: 50,
  stabilityCost: 15,
  successChance: 1,
  cooldown: 0,
  currentCooldown: 0,
  showCreatesBuff: true,
  effects: [
    { kind: 'completion', amount: { value: 2, stat: 'intensity', upgradeKey: 'completion' } },
    { kind: 'createBuff', buff: bankedHeat, stacks: { value: 1, stat: undefined } },
  ],
  upgradeMasteries: { completion: createCompletionUpgradeMap('completion', 'empowered') },
};

export const bankTheFurnace: CraftingTechnique = {
  name: 'Bank the Furnace',
  icon: bankTheFurnaceIcon,
  realm: 'qiCondensation',
  type: 'support',
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  currentCooldown: 0,
  noMaxStabilityLoss: true,
  buffCost: { buff: bankedHeat, amount: 2 },
  effects: [{ kind: 'pool', amount: { value: 25, stat: undefined, upgradeKey: 'pool' } }],
  upgradeMasteries: { pool: createPoolUpgradeMap('pool', 'empowered') },
};

export const drawTheTemper: CraftingTechnique = {
  name: 'Draw the Temper',
  icon: refineIcon,
  realm: 'qiCondensation',
  type: 'refine',
  poolCost: 18,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  currentCooldown: 0,
  noMaxStabilityLoss: true,
  buffCost: { buff: bankedHeat, amount: 1 },
  effects: [
    { kind: 'perfection', amount: { value: 2, stat: 'control', upgradeKey: 'perfection' } },
  ],
  upgradeMasteries: { perfection: createPerfectionUpgradeMap('perfection', 'empowered') },
};

export const quenchTheFurnace: CraftingTechnique = {
  name: 'Quench the Furnace',
  icon: quenchIcon,
  realm: 'qiCondensation',
  type: 'stabilize',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  currentCooldown: 0,
  buffCost: { buff: bankedHeat, amount: 3 },
  noMaxStabilityLoss: true,
  effects: [{ kind: 'stability', amount: { value: 30, stat: undefined, upgradeKey: 'stability' } }],
  upgradeMasteries: { stability: createStabilityUpgradeMap('stability', 'empowered') },
};

export const emptyTheFurnace: CraftingTechnique = {
  name: 'Empty the Furnace',
  icon: releaseIcon,
  realm: 'qiCondensation',
  type: 'support',
  poolCost: 25,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  currentCooldown: 0,
  noMaxStabilityLoss: true,
  buffRequirement: { buff: bankedHeat, amount: 1 },
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.75,
        stat: 'intensity',
        scaling: bankedHeat.name,
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: { value: 0.75, stat: 'control', scaling: bankedHeat.name, upgradeKey: 'perfection' },
    },
    {
      kind: 'consumeBuff',
      buff: bankedHeat,
      stacks: { value: 1, stat: undefined, scaling: bankedHeat.name },
    },
  ],
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const bankedFurnaceActions = [
  bankTheFurnace,
  stokeAndFuse,
  drawTheTemper,
  quenchTheFurnace,
  emptyTheFurnace,
];
