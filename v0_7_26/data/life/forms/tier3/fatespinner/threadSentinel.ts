import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/threadSentinel.png';
import portrait from '../../../../../assets/life/threadSentinelPortrait.png';
import maleImage from '../../../../../assets/life/threadSentinel-t4-male.png';
import malePortrait from '../../../../../assets/life/threadSentinel-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/threadSentinel-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/threadSentinel-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/threadSentinel-t4-male-support.png';
import femaleImage from '../../../../../assets/life/threadSentinel-t4-female.png';
import femalePortrait from '../../../../../assets/life/threadSentinel-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/threadSentinel-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/threadSentinel-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/threadSentinel-t4-female-support.png';
import hitImage from '../../../../../assets/life/threadSentinel-hit.png';
import offensiveImage from '../../../../../assets/life/threadSentinel-offensive.png';
import defensiveImage from '../../../../../assets/life/threadSentinel-defensive.png';
import utilityImage from '../../../../../assets/life/threadSentinel-utility.png';
import aggressiveImage from '../../../../../assets/life/threadSentinel-aggressive.png';
import supportImage from '../../../../../assets/life/threadSentinel-support.png';

// Import from tier 2 Fatespinner
import { fatespinner, fateThread, fateThreadType } from '../../tier2/fatewoven/fatespinner';

// Import from tier 1 Fatewoven
import { prophecyTrigger } from '../../tier1/fatewoven';

// Placeholder icons
import guardingStrikeIcon from '../../../../../assets/techniques/omen/GuardingStrike.png';
import threadAegisIcon from '../../../../../assets/techniques/omen/ThreadAegis.png';
import fortressStanceIcon from '../../../../../assets/techniques/omen/FortressStance.png';
import reinforcedWeaveIcon from '../../../../../assets/techniques/omen/ReinforcedWeave.png';
import propheticGuardIcon from '../../../../../assets/techniques/omen/PropheticGuard.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { devotionEssence } from '../../../essence/devotionEssence';
import { marrowEssence } from '../../../essence/marrowEssence';

// ============================================================================
// THREAD SENTINEL - DEFENSIVE THREAD MASTER
// Gains barrier when prophecies trigger, scaling with thread count.
// Techniques focus on building threads while gaining defensive benefits.
// ============================================================================

// === PASSIVE ===

// Woven Bulwark - Barrier on prophecy trigger based on thread count
export const wovenBulwark: Buff = {
  name: 'Woven Bulwark',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers on the enemy, gain {barrier.amount} barrier per <name>Thread</name> instance on them.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.1,
            stat: 'power',
            eqn: `target.instances_${fateThreadType}`,
          },
        },
      ],
    },
  ],
};

// === BUFFS ===

// Thread Aegis - Barrier at start of turn based on thread count
export const threadAegis: Buff = {
  name: 'Thread Aegis',
  icon: threadAegisIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the start of your turn, gain {barrier.amount} barrier per <name>Thread</name> instance on the enemy. Then, lose a stack.',
  onRoundEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.1,
        stat: 'power',
        eqn: `target.instances_${fateThreadType}`,
      },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// Reinforced Weave - Amplifies passive barrier
export const reinforcedWeave: Buff = {
  name: 'Reinforced Weave',
  icon: reinforcedWeaveIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers on the enemy, gain additional {barrier.amount} barrier per <name>Thread</name> instance on them. At the end of each round lose a stack.',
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
          kind: 'barrier',
          amount: {
            value: 0.15,
            stat: 'power',
            eqn: `target.instances_${fateThreadType}`,
          },
        },
      ],
    },
  ],
};

// Overflowing Bulwark - While at max barrier, barrier gains spill into damage
export const overflowingBulwark: Buff = {
  name: 'Overflowing Bulwark',
  icon: propheticGuardIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'While at maximum barrier, each time you gain barrier deal {damage.amount} damage to the enemy. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'barrierGained',
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.5, stat: 'power' },
          condition: {
            kind: 'condition',
            condition: 'barrier >= maxbarrier',
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Guarding Strike - Damage + apply Fate Thread
export const guardingStrike: Technique = {
  name: 'Guarding Strike',
  displayName: 'Entangling Strike',
  icon: guardingStrikeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.0, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: fateThread,
      amount: { value: fateThread.stacks, stat: undefined },
    },
  ],
};

// 2. Activate Thread Aegis - Self-buff for barrier per turn
export const activateAegis: Technique = {
  name: 'Activate Aegis',
  icon: threadAegisIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: threadAegis,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 3. Fortress Stance - Immediate barrier based on thread count
export const fortressStance: Technique = {
  name: 'Fortress Stance',
  icon: fortressStanceIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: 'Gain {barrier.amount} barrier per <name>Thread</name> instance on the enemy.',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.25,
        stat: 'power',
        eqn: `target.instances_${fateThreadType}`,
      },
    },
  ],
};

// 4. Reinforce Weave - Amplify passive barrier for 3 rounds
export const reinforceWeave: Technique = {
  name: 'Reinforce Weave',
  icon: reinforcedWeaveIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: reinforcedWeave,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 5. Bulwark Overflow - Self-buff: at max barrier, barrier gains become damage
export const bulwarkOverflow: Technique = {
  name: 'Bulwark Overflow',
  icon: propheticGuardIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: overflowingBulwark,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const threadSentinel: LifeForm = {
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
  role: 'Thread Sentinel',
  species: 'Dunweav',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [wovenBulwark],
  techniques: [guardingStrike, activateAegis, fortressStance, reinforceWeave, bulwarkOverflow],
  parentSpecies: fatespinner.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 25,
    },
    {
      essence: devotionEssence.name,
      amount: 20,
    },
    {
      essence: marrowEssence.name,
      amount: 18,
    },
  ],
};
