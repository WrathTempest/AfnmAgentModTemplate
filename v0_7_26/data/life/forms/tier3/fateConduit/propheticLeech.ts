import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/propheticLeech.png';
import portrait from '../../../../../assets/life/propheticLeechPortrait.png';
import maleImage from '../../../../../assets/life/propheticLeech-t4-male.png';
import malePortrait from '../../../../../assets/life/propheticLeech-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/propheticLeech-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/propheticLeech-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/propheticLeech-t4-male-support.png';
import femaleImage from '../../../../../assets/life/propheticLeech-t4-female.png';
import femalePortrait from '../../../../../assets/life/propheticLeech-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/propheticLeech-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/propheticLeech-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/propheticLeech-t4-female-support.png';
import hitImage from '../../../../../assets/life/propheticLeech-hit.png';
import offensiveImage from '../../../../../assets/life/propheticLeech-offensive.png';
import defensiveImage from '../../../../../assets/life/propheticLeech-defensive.png';
import utilityImage from '../../../../../assets/life/propheticLeech-utility.png';
import aggressiveImage from '../../../../../assets/life/propheticLeech-aggressive.png';
import supportImage from '../../../../../assets/life/propheticLeech-support.png';

// Import from tier 2 Fate Conduit
import { fateConduit, markOfFleeting } from '../../tier2/fatewoven/fateConduit';

// Import from tier 1 Fatewoven
import { prophecyTrigger } from '../../tier1/fatewoven';

// Placeholder icons
import essenceSiphonIcon from '../../../../../assets/techniques/omen/EssenceSiphon.png';
import greedySiphonIcon from '../../../../../assets/techniques/omen/GreedySiphon.png';
import hemophageIcon from '../../../../../assets/techniques/omen/Hemophage.png';
import sanguineOverflowIcon from '../../../../../assets/techniques/omen/SanguineOverflow.png';
import sanguineWrathIcon from '../../../../../assets/techniques/omen/SanguineWrath.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';

// ============================================================================
// PROPHETIC LEECH - SUSTAIN THROUGH PROPHECY TRIGGERS
// Heals when prophecies trigger on enemies. Stacks "Life Siphon" for increased
// healing. Turns the flooding strategy into a survival engine.
// ============================================================================

export const lifeSiphonFlag = 'Life Siphon';

// Life Siphon - Stacking buff that scales technique effects
export const lifeSiphon: Buff = {
  name: 'Life Siphon',
  icon: image,
  canStack: true,
  flag: lifeSiphonFlag,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Enhances <name>Prophetic Leech</name> techniques. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// Hemophage - Self-buff that enhances prophecy triggers
export const hemophage: Buff = {
  name: 'Hemophage',
  icon: hemophageIcon,
  canStack: true,
  stacks: 3,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers on the enemy, deal {damage.amount} damage and heal {heal.amount}. At the end of each round lose a stack.',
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
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1.0,
            stat: 'power',
          },
        },
        {
          kind: 'heal',
          amount: {
            value: 0.5,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Prophetic Drain - Passive that heals when prophecies trigger and builds Life Siphon
export const propheticDrain: Buff = {
  name: 'Prophetic Drain',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  // The heal below can cascade (overheal -> Sanguine Wrath damage -> a mark
  // crossing its threshold) into a fresh prophecy fulfilling while we are still
  // inside this buff's own reaction. Opt out of the loop guard so each genuine
  // fulfilment still grants a Life Siphon. Safe because the reaction never
  // re-fires the prophecy trigger itself.
  reactToEveryTrigger: true,
  tooltip:
    'When a <name>Prophecy</name> triggers on the enemy, heal {heal.amount} per <name>Life Siphon</name> and gain <num>1</num> <name>Life Siphon</name>. Can happen up to <num>9</num> times per round.',
  initialState: {
    triggers: '0',
  },
  stateTooltip: 'Triggers this round: <num>{triggers}</num>',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'heal',
          condition: {
            kind: 'condition',
            condition: 'triggers < 9',
          },
          amount: {
            value: 0.15,
            stat: 'power',
            scaling: lifeSiphon.name,
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: 'triggers < 9',
          },
          buff: lifeSiphon,
          amount: {
            value: 1,
            stat: undefined,
          },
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

// Sanguine Overflow - Grants overheal stat scaling with Life Siphon
export const sanguineOverflowBuff: Buff = {
  name: 'Sanguine Overflow',
  icon: sanguineOverflowIcon,
  canStack: true,
  stacks: 1,
  stats: {
    overheal: {
      value: 5,
      stat: undefined,
      scaling: lifeSiphon.name,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// Sanguine Wrath - Deal damage when overhealing
export const sanguineWrathBuff: Buff = {
  name: 'Sanguine Wrath',
  icon: sanguineWrathIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you heal while at full health, deal {damage.amount} damage per <name>Life Siphon</name> stack. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'overHeal',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.1,
            stat: 'power',
            scaling: lifeSiphon.name,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Hemophage - Grant the hemophage buff
export const hemophageTechnique: Technique = {
  name: 'Hemophage',
  icon: hemophageIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: hemophage,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 2. Sanguine Overflow - Grant overheal buff
export const sanguineOverflow: Technique = {
  name: 'Sanguine Overflow',
  icon: sanguineOverflowIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sanguineOverflowBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Sanguine Wrath - Grant damage-on-overheal buff
export const sanguineWrath: Technique = {
  name: 'Sanguine Wrath',
  icon: sanguineWrathIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sanguineWrathBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Essence Siphon - Multi-hit heal (3 heals)
export const essenceSiphon: Technique = {
  name: 'Essence Siphon',
  icon: essenceSiphonIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: 'Heal {heal.amount} three times.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Greedy Siphon - Multi-hit heal that applies marks at full health
export const greedySiphon: Technique = {
  name: 'Greedy Siphon',
  icon: greedySiphonIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip:
    'Heal {heal.amount} two times. Each heal applies <name>Mark of Fleeting</name> if you are at full health.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: {
        value: markOfFleeting.stacks,
        stat: undefined,
      },
      condition: {
        kind: 'hp',
        percentage: 100,
        mode: 'more',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: {
        value: markOfFleeting.stacks,
        stat: undefined,
      },
      condition: {
        kind: 'hp',
        percentage: 100,
        mode: 'more',
      },
    },
  ],
};

// === LIFEFORM ===

export const propheticLeech: LifeForm = {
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
  role: 'Prophetic Leech',
  species: 'Xidrai',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [propheticDrain],
  techniques: [hemophageTechnique, sanguineOverflow, sanguineWrath, essenceSiphon, greedySiphon],
  parentSpecies: fateConduit.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 30,
    },
    {
      essence: sorrowEssence.name,
      amount: 18,
    },
  ],
};
