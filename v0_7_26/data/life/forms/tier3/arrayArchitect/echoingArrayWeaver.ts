import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/echoingArrayweaver.png';
import portrait from '../../../../../assets/life/echoingArrayweaverPortrait.png';
import maleImage from '../../../../../assets/life/echoingArrayweaver-t4-male.png';
import malePortrait from '../../../../../assets/life/echoingArrayweaver-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/echoingArrayweaver-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/echoingArrayweaver-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/echoingArrayweaver-t4-male-support.png';
import femaleImage from '../../../../../assets/life/echoingArrayweaver-t4-female.png';
import femalePortrait from '../../../../../assets/life/echoingArrayweaver-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/echoingArrayweaver-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/echoingArrayweaver-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/echoingArrayweaver-t4-female-support.png';
import hitImage from '../../../../../assets/life/echoingArrayweaver-hit.png';
import offensiveImage from '../../../../../assets/life/echoingArrayweaver-offensive.png';
import defensiveImage from '../../../../../assets/life/echoingArrayweaver-defensive.png';
import utilityImage from '../../../../../assets/life/echoingArrayweaver-utility.png';
import aggressiveImage from '../../../../../assets/life/echoingArrayweaver-aggressive.png';
import supportImage from '../../../../../assets/life/echoingArrayweaver-support.png';

// Import from tier 1 and tier 2
import { jadeArray, arrayDischarge, arrayArchitect } from '../../tier2/enlightened/arrayArchitect';

// Placeholder icons
import acceleratedAccumulationIcon from '../../../../../assets/techniques/scholar/AcceleratedAccumulation.png';
import echoInscriptionIcon from '../../../../../assets/techniques/scholar/EchoInscription.png';
import inscriptionAmplificationIcon from '../../../../../assets/techniques/scholar/InscriptionAmplification.png'; // TODO: replace with custom InscriptionAmplification icon
import arrayStrikeIcon from '../../../../../assets/techniques/scholar/ArrayStrike.png';
import resonantWardIcon from '../../../../../assets/techniques/scholar/ResonantWard.png';
import acceleratingWeaveIcon from '../../../../../assets/techniques/scholar/AcceleratingWeave.png';
import { growthEssence } from '../../../essence/growthEssence';

// ============================================================================
// ECHOING ARRAY WEAVER - INSCRIPTION CHARGING SPECIALIST
// While Jade Array is active, all inscriptions gain +1 stack each round.
// The longer you maintain the array, the more powerful your inscriptions become
// when finally invoked. Patient cultivation yields explosive release.
// ============================================================================

// Echo Inscription - New inscription type that stores delayed power
export const echoInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Echo Inscription',
  icon: echoInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to deal {damage.amount} damage per stack and grant {barrier.amount} barrier per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1.5,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'barrier',
          amount: {
            value: 1.0,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: echoInscriptionIcon,
  },
};

// Resonant Patience - Stacks each round, consumed for power
export const resonantPatience: Buff = {
  name: 'Resonant Patience',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'Used to empower Echoing Array Weaver techniques.',
  onRoundStartEffects: [],
};

// Accelerated Accumulation - Temporary buff that adds extra inscription stacks
export const acceleratedAccumulation: Buff = {
  name: 'Accelerated Accumulation',
  icon: acceleratedAccumulationIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of each round add <num>1</num> stack to all <name>Inscriptions</name> and lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
    {
      kind: 'modifyBuffGroup',
      group: 'Inscription',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Array Accumulation - Passive that adds stacks to all inscriptions each round
export const arrayAccumulation: Buff = {
  name: 'Array Accumulation',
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
    'At the start of the round, if <name>Jade Array</name> is active add <num>1</num> stack to all <name>Inscriptions</name> and gain <num>1</num> stack of <name>Resonant Patience</name>.',
  onRoundStartEffects: [
    {
      kind: 'modifyBuffGroup',
      group: 'Inscription',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: resonantPatience,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// === TECHNIQUES ===

// 1. Inscribe Echo - Setup: Create the new Echo Inscription type
export const inscribeEcho: Technique = {
  name: 'Inscribe Echo',
  icon: echoInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Create <num>2</num> <name>Echo Inscription</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: echoInscription,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// 2. Resonant Ward - Survival: Barrier scaling with patience
export const resonantWard: Technique = {
  name: 'Resonant Ward',
  icon: resonantWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier plus <num>20%</num> per <name>Resonant Patience</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
        eqn: `1 + 0.2 * ${flag(resonantPatience.name)}`,
      },
    },
  ],
};

// 3. Echo Amplification - Timing: Reward patience with bonus stacks
export const echoAmplification: Technique = {
  name: 'Inscription Amplification',
  icon: inscriptionAmplificationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: jadeArray,
      amount: 1,
      mode: 'more',
    },
  ],
  maxInstances: 1,
  tooltip: `Add <num>1</num> stack to all <name>Inscriptions</name>. If you have at least <num>5</num> <name>Resonant Patience</name>, add <num>1</num> more stack to all <name>Inscriptions</name>.`,
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: 'Inscription',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'modifyBuffGroup',
      condition: {
        kind: 'buff',
        buff: resonantPatience,
        count: 5,
        mode: 'more',
      },
      group: 'Inscription',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 4. Array Strike - Damage + resource gain + forced invoke
export const arrayStrike: Technique = {
  name: 'Array Strike',
  icon: arrayStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: jadeArray,
      amount: 1,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: resonantPatience,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: arrayDischarge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 5. Accelerating Weave - Double passive charging temporarily
export const acceleratingWeave: Technique = {
  name: 'Accelerating Weave',
  icon: acceleratingWeaveIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: jadeArray,
      amount: 1,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: acceleratedAccumulation,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const echoingArrayWeaver: LifeForm = {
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
  role: 'Echoing Array Weaver',
  species: 'Zhenecho',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [arrayAccumulation],
  techniques: [inscribeEcho, resonantWard, echoAmplification, arrayStrike, acceleratingWeave],
  parentSpecies: arrayArchitect.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 40,
    },
  ],
};
