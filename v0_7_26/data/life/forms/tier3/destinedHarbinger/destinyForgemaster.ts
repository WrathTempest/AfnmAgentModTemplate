import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/destinyForgemaster.png';
import portrait from '../../../../../assets/life/destinyForgemasterPortrait.png';
import maleImage from '../../../../../assets/life/destinyForgemaster-t4-male.png';
import malePortrait from '../../../../../assets/life/destinyForgemaster-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/destinyForgemaster-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/destinyForgemaster-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/destinyForgemaster-t4-male-support.png';
import femaleImage from '../../../../../assets/life/destinyForgemaster-t4-female.png';
import femalePortrait from '../../../../../assets/life/destinyForgemaster-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/destinyForgemaster-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/destinyForgemaster-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/destinyForgemaster-t4-female-support.png';
import hitImage from '../../../../../assets/life/destinyForgemaster-hit.png';
import offensiveImage from '../../../../../assets/life/destinyForgemaster-offensive.png';
import defensiveImage from '../../../../../assets/life/destinyForgemaster-defensive.png';
import utilityImage from '../../../../../assets/life/destinyForgemaster-utility.png';
import aggressiveImage from '../../../../../assets/life/destinyForgemaster-aggressive.png';
import supportImage from '../../../../../assets/life/destinyForgemaster-support.png';

// Import from tier 2 Destined Harbinger
import { destinedHarbinger, fulfilledOmen } from '../../tier2/fatewoven/destinedHarbinger';

// Import from tier 1 Fatewoven
import { doomedFate, markOfUnraveling, prophecyTrigger } from '../../tier1/fatewoven';

// Placeholder icons
import forgedMarkOfPainIcon from '../../../../../assets/techniques/omen/ForgedMarkofPain.png';
import forgeStabilizationIcon from '../../../../../assets/techniques/omen/ForgeStabilization.png';
import moltenDoomIcon from '../../../../../assets/techniques/omen/MoltenDoom.png';
import forgedMarkOfUnravelingIcon from '../../../../../assets/techniques/omen/ForgedMarkofUnraveling.png';
import fateAegisIcon from '../../../../../assets/techniques/omen/FateAegis.png'; // TODO: replace with custom FateAegis icon
import { pulseEssence } from '../../../essence/pulseEssence';
import { growthEssence } from '../../../essence/growthEssence';
import { devotionEssence } from '../../../essence/devotionEssence';

// ============================================================================
// DESTINY FORGEMASTER - OMEN SPENDING SPECIALIST
// Spend omens to create enhanced prophecies and gain temporary Forge Heat power.
// Trading permanent scaling for modified fate effects and burst damage windows.
// ============================================================================

export const forgeHeatFlag = 'Forge Heat';

// Forge Stabilization - Prevents Forge Heat decay
export const forgeStabilization: Buff = {
  name: 'Forge Stabilization',
  icon: forgeStabilizationIcon,
  canStack: true,
  stacks: 2,
  stats: undefined,
  tooltip:
    '<name>Forge Heat</name> does not decay while active. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  priority: -10,
};

// Forge Heat - Temporary power buff, stronger than omens but decays
export const forgeHeat: Buff = {
  name: 'Forge Heat',
  icon: image,
  canStack: true,
  flag: forgeHeatFlag,
  stacks: 1,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1.5,
        stat: 'power',
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      condition: {
        kind: 'buff',
        buff: forgeStabilization,
        mode: 'equal',
        count: 0,
      },
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
};

// Fate Anvil - Passive that grants Forge Heat when spending omens
export const fateAnvil: Buff = {
  name: 'Fate Anvil',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you spend <name>Fulfilled Omens</name>, gain <num>1</num> <name>Forge Heat</name> per omen spent.',
  triggeredBuffEffects: [
    {
      trigger: `consume.${fulfilledOmen.name}`,
      effects: [
        {
          kind: 'buffSelf',
          buff: forgeHeat,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Forged Mark of Pain - Enhanced Mark of Pain that cascades
export const forgedMarkOfPain: Buff = {
  name: 'Forged Mark of Pain',
  icon: forgedMarkOfPainIcon,
  canStack: true,
  buffType: 'Prophecy',
  stacks: 3,
  allowMultipleInstances: true,
  initialState: {
    damageAccumulated: '0',
    // Originally 15% max health, same as Mark of Pain, so the same 3x multiplier on this 4.5 payoff.
    damageThreshold: 'power * 4.5 * 3',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  stats: undefined,
  tooltip:
    'When the damage you take before reductions reaches <num>{damageThreshold}</num> in total, deals {damageSelf.amount} damage and applies <name>Mark of Pain</name>. Lasts <num>3</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'damageAccumulated',
          value: {
            value: 0,
            stat: undefined,
            additiveEqn: 'incomingDamage',
          },
          mode: 'add',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated < damageThreshold',
          },
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 4.5,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'buffSelf',
          buff: doomedFate,
          amount: {
            value: doomedFate.stacks,
            stat: undefined,
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: forgedMarkOfPainIcon,
  },
};

// Forged Mark of Unraveling - Enhanced Mark of Unraveling that cascades
export const forgedMarkOfUnraveling: Buff = {
  name: 'Forged Mark of Unraveling',
  icon: forgedMarkOfUnravelingIcon,
  canStack: true,
  buffType: 'Prophecy',
  stacks: 4,
  allowMultipleInstances: true,
  initialState: {
    damageAccumulated: '0',
    // Originally 20% max health, 4/3 of Mark of Pain's 15%, so 4/3 of its 3x multiplier: 4x this 5.25 payoff.
    damageThreshold: 'power * 5.25 * 4',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  stats: undefined,
  tooltip:
    'When the damage you take before reductions reaches <num>{damageThreshold}</num> in total, deals {damageSelf.amount} damage and applies <name>Mark of Unraveling</name>. Removed when triggered. Lasts <num>4</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'damageAccumulated',
          value: {
            value: 0,
            stat: undefined,
            additiveEqn: 'incomingDamage',
          },
          mode: 'add',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated < damageThreshold',
          },
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 5.25,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'buffSelf',
          buff: markOfUnraveling,
          amount: {
            value: markOfUnraveling.stacks,
            stat: undefined,
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: forgedMarkOfUnravelingIcon,
  },
};

// === TECHNIQUES ===

// 1. Forge Destiny - Spend omens to apply Forged Mark of Pain
export const forgeDestiny: Technique = {
  name: 'Forge Destiny',
  icon: forgedMarkOfPainIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  costs: [
    {
      buff: fulfilledOmen,
      amount: 2,
    },
  ],
  tooltip: `Deal {damage.amount} damage and apply <name>Forged Mark of Pain</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: forgedMarkOfPain,
      amount: {
        value: forgedMarkOfPain.stacks,
        stat: undefined,
      },
    },
  ],
};

// 2. Temper Fate - Stabilize Forge Heat to extend burst window
export const temperFate: Technique = {
  vfxPriority: 'featured',
  name: 'Temper Fate',
  icon: forgeStabilizationIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  costs: [
    {
      buff: fulfilledOmen,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: forgeStabilization,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// 3. Molten Doom - High damage that scales with Forge Heat
export const moltenDoom: Technique = {
  name: 'Molten Doom',
  icon: moltenDoomIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  costs: [
    {
      buff: fulfilledOmen,
      amount: 2,
    },
  ],
  tooltip: `Deal {damage.amount} damage per <name>Forge Heat</name> and apply <name>Mark of Pain</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: forgeHeat.name,
      },
    },
    {
      kind: 'buffTarget',
      buff: doomedFate,
      amount: {
        value: doomedFate.stacks,
        stat: undefined,
      },
    },
  ],
};

// 4. Forge Unraveling - Apply the Forged Mark of Unraveling
export const forgeUnraveling: Technique = {
  name: 'Forge Unraveling',
  icon: forgedMarkOfUnravelingIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  costs: [
    {
      buff: fulfilledOmen,
      amount: 3,
    },
  ],
  tooltip: `Deal {damage.amount} damage and apply <name>Forged Mark of Unraveling</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: forgedMarkOfUnraveling,
      amount: {
        value: forgedMarkOfUnraveling.stacks,
        stat: undefined,
      },
    },
  ],
};

// Fate Aegis buff - Self-buff that grants barrier when spending omens
export const fateAegisBuff: Buff = {
  name: 'Fate Aegis',
  icon: fateAegisIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you spend <name>Fulfilled Omens</name>, gain {barrier.amount} barrier per <name>Fulfilled Omens</name> spent. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: `consume.${fulfilledOmen.name}`,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.2,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// 5. Fate Aegis - Gain barrier when spending omens
export const fateAegis: Technique = {
  name: 'Fate Aegis',
  icon: fateAegisIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  costs: [
    {
      buff: fulfilledOmen,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: fateAegisBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const destinyForgemaster: LifeForm = {
  worldImages: {
    male: {
      image: maleImage,
      portrait: malePortrait,
      hitImage: { image: maleHitImage },
      offensiveImage: { image: maleOffensiveImage },
      supportImage: { image: maleSupportImage },
    },
    female: {
      image: femaleImage,
      portrait: femalePortrait,
      hitImage: { image: femaleHitImage },
      offensiveImage: { image: femaleOffensiveImage },
      supportImage: { image: femaleSupportImage },
    },
  },
  role: 'Destiny Forgemaster',
  species: 'Forglin',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [fateAnvil],
  techniques: [forgeDestiny, temperFate, moltenDoom, forgeUnraveling, fateAegis],
  parentSpecies: destinedHarbinger.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 25,
    },
    {
      essence: growthEssence.name,
      amount: 20,
    },
    {
      essence: devotionEssence.name,
      amount: 18,
    },
  ],
};
