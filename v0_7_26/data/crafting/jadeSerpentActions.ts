import { CraftingTechnique } from '../../types/craftingTechnique';

// TODO: placeholder icon paths; drop bespoke art at these names.
import serpentsFoundationIcon from '../../assets/techniques/crafting/SerpentsFoundation.png';
import coiledStrikeIcon from '../../assets/techniques/crafting/CoiledStrike.png';
import volatileFusionIcon from '../../assets/techniques/crafting/VolatileFusion.png';
import volatileRefinementIcon from '../../assets/techniques/crafting/VolatileRefinement.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

/**
 * Concept: a foundation that can only be laid on the very first action of a craft.
 * You commit your opening turn to a boost that then runs for the whole craft.
 * Nothing else gates on the first action.
 */
// Icon prompt (Stable Diffusion): a jade serpent coiled protectively around the base of an alchemy cauldron, laying a warded foundation, purple qi sigils; xianxia alchemy support icon, purple glow, ornate emblem, dark background, painterly, centered.
export const serpentsFoundation: CraftingTechnique = {
  name: "Serpent's Foundation",
  icon: serpentsFoundationIcon,
  poolCost: 90,
  stabilityCost: 20,
  successChance: 1,
  cooldown: 0,
  firstActionOnly: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: "Serpent's Foundation",
        icon: serpentsFoundationIcon,
        canStack: false,
        stats: {
          intensity: {
            value: 0.3,
            stat: 'intensity',
            upgradeKey: 'buffPower',
          },
          control: {
            value: 0.3,
            stat: 'control',
            upgradeKey: 'buffPower',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity and control gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 0.05,
        resplendent: 0.1,
        incandescent: 0.15,
        transcendent: 0.2,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

/**
 * Concept: a high-multiplier fusion that can only be unleashed while holding a
 * stability buffer (current stability above 30), and which spends that buffer.
 * Rewards stabilising up, then striking. Nothing else gates on a stability threshold.
 */
// Icon prompt (Stable Diffusion): a jade serpent lunging to strike an alchemy crucible, completion bursting from the impact in jade-green qi; xianxia alchemy skill icon, jade-green glow, ornate emblem, dark background, painterly, centered.
export const coiledStrike: CraftingTechnique = {
  name: 'Coiled Strike',
  icon: coiledStrikeIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  minStability: 45,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 3,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  type: 'fusion',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

// Unstable techniques: base success chance of 0. They can only ever land once the
// crafter has stacked enough successChanceBonus (Precise Fusing/Refining, Controlled
// Forging, High Pressure Forging, Harmonious Precision) or the Fortuitous condition to
// push the chance above zero. A failed attempt still pays the full pool and stability
// cost, so the payoff is enormous to match the investment and risk.
// Icon prompt (Stable Diffusion): an overpressurised alchemy retort boiling violently, glass straining and cracking, unstable jade-green qi venting; xianxia alchemy skill icon, jade-green glow, ornate emblem, dark background, painterly, centered.
export const volatileFusion: CraftingTechnique = {
  name: 'Volatile Fusion',
  icon: volatileFusionIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 8,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'lifeFlourishing',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

// Icon prompt (Stable Diffusion): a crystalline alchemy pill held in tongs, fracturing under overcharged teal-cyan qi, splintering light; xianxia alchemy skill icon, teal-cyan glow, ornate emblem, dark background, painterly, centered.
export const volatileRefinement: CraftingTechnique = {
  name: 'Volatile Refinement',
  icon: volatileRefinementIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 6,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'lifeFlourishing',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const jadeSerpentActions = [
  serpentsFoundation,
  coiledStrike,
  volatileFusion,
  volatileRefinement,
];
