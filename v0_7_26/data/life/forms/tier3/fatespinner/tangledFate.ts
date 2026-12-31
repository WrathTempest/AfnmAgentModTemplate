import { unravellingVfx } from '../../../../vfx/signatures/unravelling';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/tangledFate.png';
import portrait from '../../../../../assets/life/tangledFatePortrait.png';
import maleImage from '../../../../../assets/life/tangledFate-t4-male.png';
import malePortrait from '../../../../../assets/life/tangledFate-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/tangledFate-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/tangledFate-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/tangledFate-t4-male-support.png';
import femaleImage from '../../../../../assets/life/tangledFate-t4-female.png';
import femalePortrait from '../../../../../assets/life/tangledFate-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/tangledFate-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/tangledFate-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/tangledFate-t4-female-support.png';
import hitImage from '../../../../../assets/life/tangledFate-hit.png';
import offensiveImage from '../../../../../assets/life/tangledFate-offensive.png';
import defensiveImage from '../../../../../assets/life/tangledFate-defensive.png';
import utilityImage from '../../../../../assets/life/tangledFate-utility.png';
import aggressiveImage from '../../../../../assets/life/tangledFate-aggressive.png';
import supportImage from '../../../../../assets/life/tangledFate-support.png';

// Import from tier 2 Fatespinner
import { fatespinner, fateThread, fateThreadType } from '../../tier2/fatewoven/fatespinner';

// Import from tier 1 Fatewoven
import { prophecyTrigger, doomedFate, markOfUnraveling } from '../../tier1/fatewoven';

// Placeholder icons
import activateResonanceIcon from '../../../../../assets/techniques/omen/ActivateResonance.png';
import entanglingWeaveIcon from '../../../../../assets/techniques/omen/EntanglingWeave.png';
import resonatingThreadsIcon from '../../../../../assets/techniques/omen/ResonatingThreads.png';
import tightenTheLoopIcon from '../../../../../assets/techniques/omen/TightentheLoop.png'; // TODO: replace with custom TightenTheLoop icon
import cascadingDoomIcon from '../../../../../assets/techniques/omen/CascadingDoom.png';
import infiniteRecursionIcon from '../../../../../assets/techniques/omen/InfiniteRecursion.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { devotionEssence } from '../../../essence/devotionEssence';

// ============================================================================
// TANGLED FATE - FEEDBACK LOOP SPECIALIST
// Creates chain reactions between threads and prophecies. When prophecies
// trigger, new prophecy marks are applied, causing threads to react again
// and again. Rewards building up both systems for explosive cascades.
// ============================================================================

// === PASSIVE ===

// Fate Entanglement - When prophecies trigger, apply more prophecy marks
export const fateEntanglement: Buff = {
  name: 'Fate Entanglement',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: {
    triggers: '0',
  },
  stateTooltip: 'Triggers this round: <num>{triggers}</num>',
  tooltip:
    'When a <name>Prophecy</name> triggers on the enemy, apply <name>Mark of Pain</name> to them. Can occur up to <num>3</num> times per round.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffTarget',
          condition: {
            kind: 'condition',
            condition: 'triggers < 3',
          },
          buff: doomedFate,
          amount: { value: doomedFate.stacks, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'triggers',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'triggers + 1',
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'triggers',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
};

// === BUFFS ===

// Resonating Threads - Bonus damage when prophecies trigger based on thread count
export const resonatingThreads: Buff = {
  name: 'Resonating Threads',
  icon: resonatingThreadsIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, deal {damage.amount} damage per <name>Thread</name> instance on the enemy. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.3,
            stat: 'power',
            eqn: `target.instances_${fateThreadType}`,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Entangling Weave - Apply thread + prophecy together (combo starter)
export const entanglingWeave: Technique = {
  name: 'Entangling Weave',
  icon: entanglingWeaveIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: fateThread,
      amount: { value: fateThread.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: doomedFate,
      amount: { value: doomedFate.stacks, stat: undefined },
    },
  ],
};

// 2. Tighten the Loop - Extend both threads and prophecies
export const tightenTheLoop: Technique = {
  name: 'Tighten the Loop',
  icon: tightenTheLoopIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  maxInstances: 1,
  tooltip:
    'Extend all <name>Threads</name> and <name>Prophecies</name> on the enemy by <num>1</num> round.',
  effects: [
    {
      kind: 'modifyBuffGroup',
      onTarget: true,
      group: fateThreadType,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'modifyBuffGroup',
      onTarget: true,
      group: 'Prophecy',
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Cascading Doom - Apply TWO copies of Mark of Unraveling (chains on other prophecy triggers)
export const cascadingDoom: Technique = {
  name: 'Cascading Doom',
  icon: cascadingDoomIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: 'Inflict <num>2</num> <name>Mark of Unraveling</name>, each with <num>3</num> stacks.',
  effects: [
    {
      kind: 'buffTarget',
      buff: markOfUnraveling,
      amount: { value: markOfUnraveling.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: markOfUnraveling,
      amount: { value: markOfUnraveling.stacks, stat: undefined },
    },
  ],
};

// 4. Resonating Threads - Gain buff that deals damage per thread on prophecy trigger
export const activateResonance: Technique = {
  name: 'Activate Resonance',
  icon: activateResonanceIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: resonatingThreads,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 5. Infinite Recursion - Finisher scaling with combined thread + prophecy instances
export const infiniteRecursion: Technique = {
  vfx: [unravellingVfx],
  name: 'Infinite Recursion',
  icon: infiniteRecursionIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  tooltip:
    'Deal {damage.amount} damage per combined <name>Thread</name> and <name>Prophecy</name> instance on the enemy.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        eqn: `target.instances_${fateThreadType} + target.instances_Prophecy`,
      },
    },
  ],
};

// === LIFEFORM ===

export const tangledFate: LifeForm = {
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
  role: 'Tangled Fate',
  species: 'Knowei',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [fateEntanglement],
  techniques: [
    entanglingWeave,
    tightenTheLoop,
    cascadingDoom,
    activateResonance,
    infiniteRecursion,
  ],
  parentSpecies: fatespinner.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 30,
    },
    {
      essence: devotionEssence.name,
      amount: 25,
    },
  ],
};
