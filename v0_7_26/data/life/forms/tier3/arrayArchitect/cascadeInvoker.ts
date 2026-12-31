import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/cascadeInvoker.png';
import portrait from '../../../../../assets/life/cascadeInvokerPortrait.png';
import maleImage from '../../../../../assets/life/cascadeInvoker-t4-male.png';
import malePortrait from '../../../../../assets/life/cascadeInvoker-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/cascadeInvoker-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/cascadeInvoker-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/cascadeInvoker-t4-male-support.png';
import femaleImage from '../../../../../assets/life/cascadeInvoker-t4-female.png';
import femalePortrait from '../../../../../assets/life/cascadeInvoker-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/cascadeInvoker-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/cascadeInvoker-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/cascadeInvoker-t4-female-support.png';
import hitImage from '../../../../../assets/life/cascadeInvoker-hit.png';
import offensiveImage from '../../../../../assets/life/cascadeInvoker-offensive.png';
import defensiveImage from '../../../../../assets/life/cascadeInvoker-defensive.png';
import utilityImage from '../../../../../assets/life/cascadeInvoker-utility.png';
import aggressiveImage from '../../../../../assets/life/cascadeInvoker-aggressive.png';
import supportImage from '../../../../../assets/life/cascadeInvoker-support.png';

// Import from tier 1 and tier 2
import { strikeInscription, wardInscription, empoweredBrush } from '../../tier1/enlightened';
import { arrayArchitect, jadeArray } from '../../tier2/enlightened/arrayArchitect';

// Placeholder icons
import empowerCascadeIcon from '../../../../../assets/techniques/scholar/EmpowerCascade.png';
import cascadingStrikeIcon from '../../../../../assets/techniques/scholar/CascadingStrike.png';
import cascadingWardIcon from '../../../../../assets/techniques/scholar/CascadingWard.png';
import cascadeMomentumIcon from '../../../../../assets/techniques/scholar/CascadeMomentum.png'; // TODO: replace with custom CascadeMomentum icon
import cascadeCrescendoIcon from '../../../../../assets/techniques/scholar/ExtendMomentum.png'; // TODO: replace with custom Cascade Crescendo icon
import { growthEssence } from '../../../essence/growthEssence';
import { elationEssence } from '../../../essence/elationEssence';

// ============================================================================
// CASCADE INVOKER - TEMPO SPECIALIST
// After invoking while Jade Array active, gain Array Cascade which doubles
// inscription creation. Enables rapid invoke → build → invoke cycles.
// ============================================================================

// Array Cascade - Doubles inscription creation, removed at round end
export const arrayCascade: Buff = {
  name: 'Array Cascade',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you create an <name>Inscription</name>, create <num>1</num> extra. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  buffAmplifierEffects: [
    {
      target: 'Inscription',
      modifier: { kind: 'add', value: 1 },
      effects: [],
    },
  ],
};

// Cascade Mastery - Passive that grants Array Cascade on invoke
export const cascadeMastery: Buff = {
  name: 'Cascade Mastery',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  condition: {
    kind: 'buff',
    buff: jadeArray,
    count: 1,
    mode: 'more',
  },
  tooltip:
    'While <name>Jade Array</name> is active, when you invoke gain <name>Array Cascade</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: arrayCascade,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Cascade Momentum - Stacking buff that grants power, removed at round end
export const cascadeMomentum: Buff = {
  name: 'Cascade Momentum',
  icon: cascadeMomentumIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
};

// Momentum Surge - Temporary buff that grants Cascade Momentum on invoke
export const momentumSurge: Buff = {
  name: 'Momentum Surge',
  icon: cascadeMomentumIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke, gain <num>1</num> <name>Cascade Momentum</name>. At the end of each round lose a stack.',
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
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: cascadeMomentum,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Activate Momentum - Grants Momentum Surge for 3 rounds
export const activateMomentum: Technique = {
  name: 'Activate Momentum',
  icon: cascadeMomentumIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Gain <num>3</num> stacks of <name>Momentum Surge</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: momentumSurge,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 2. Cascade Crescendo - Double momentum
export const cascadeCrescendo: Technique = {
  name: 'Cascade Crescendo',
  icon: cascadeCrescendoIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: 'Double your <name>Cascade Momentum</name>.',
  effects: [
    {
      kind: 'buffSelf',
      buff: cascadeMomentum,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cascadeMomentum.name,
      },
    },
  ],
};

// 3. Cascading Strike - Requires Ward, creates Strike
export const cascadingStrike: Technique = {
  name: 'Cascading Strike',
  icon: cascadingStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: arrayCascade,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Deal {damage.amount} damage and create <num>2</num> <name>Strike Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: strikeInscription,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// 4. Cascading Ward - Requires Strike, creates Ward
export const cascadingWard: Technique = {
  name: 'Cascading Ward',
  icon: cascadingWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: arrayCascade,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Gain {barrier.amount} barrier and create <num>2</num> <name>Ward Inscription</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: wardInscription,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// 5. Empower Cascade - Grants Empowered Brush after invoking
export const empowerCascade: Technique = {
  name: 'Empower Cascade',
  icon: empowerCascadeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: arrayCascade,
      amount: 1,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: empoweredBrush,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const cascadeInvoker: LifeForm = {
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
  role: 'Cascade Invoker',
  species: 'Chainzhen',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [cascadeMastery],
  techniques: [activateMomentum, cascadeCrescendo, cascadingStrike, cascadingWard, empowerCascade],
  parentSpecies: arrayArchitect.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 30,
    },
    {
      essence: elationEssence.name,
      amount: 18,
    },
  ],
};
