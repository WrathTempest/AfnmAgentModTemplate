import { fateVfx } from '../../../../vfx/techniques/fate';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/cascadeProphet.png';
import portrait from '../../../../../assets/life/cascadeProphetPortrait.png';
import maleImage from '../../../../../assets/life/cascadeProphet-t4-male.png';
import malePortrait from '../../../../../assets/life/cascadeProphet-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/cascadeProphet-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/cascadeProphet-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/cascadeProphet-t4-male-support.png';
import femaleImage from '../../../../../assets/life/cascadeProphet-t4-female.png';
import femalePortrait from '../../../../../assets/life/cascadeProphet-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/cascadeProphet-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/cascadeProphet-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/cascadeProphet-t4-female-support.png';
import hitImage from '../../../../../assets/life/cascadeProphet-hit.png';
import defensiveImage from '../../../../../assets/life/cascadeProphet-defensive.png';
import utilityImage from '../../../../../assets/life/cascadeProphet-utility.png';
import aggressiveImage from '../../../../../assets/life/cascadeProphet-aggressive.png';
import supportImage from '../../../../../assets/life/cascadeProphet-support.png';

// Import from tier 2 Fate Conduit
import { fateConduit, markOfFleeting } from '../../tier2/fatewoven/fateConduit';

// Import from tier 1 Fatewoven
import { prophecyTrigger, prophecyType } from '../../tier1/fatewoven';

// Icons
import markOfLingeringIcon from '../../../../../assets/techniques/omen/MarkofLingering.png';
import floodSurgeIcon from '../../../../../assets/techniques/omen/FloodSurge.png';
import cascadingTorrentIcon from '../../../../../assets/techniques/omen/CascadingTorrent.png';
import torrentsWrathIcon from '../../../../../assets/techniques/omen/TorrentsWrath.png';
import torrentThresholdIcon from '../../../../../assets/techniques/omen/TorrentThreshold.png';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// CASCADE PROPHET - CASCADING TRIGGER SPECIALIST
// Triggers spawn more prophecies, creating chain reactions. Flood the enemy
// with marks, trigger them, and watch the cascade multiply.
// Build-around: Maximize prophecy triggers to fuel endless cascades.
// ============================================================================

// === PASSIVE ===

// Cascade Initiation - Passive that spawns Mark of Fleeting on first trigger each round
export const cascadeInitiation: Buff = {
  name: 'Cascade Initiation',
  icon: image,
  canStack: false,
  stacks: 1,
  initialState: {
    triggeredThisRound: '0',
  },
  stats: undefined,
  tooltip:
    'Once per round, when a <name>Prophecy</name> triggers, apply a <name>Mark of Fleeting</name> to the target.',
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'triggeredThisRound',
      value: { value: 0, stat: undefined },
      mode: 'set',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffTarget',
          buff: markOfFleeting,
          amount: {
            value: markOfFleeting.stacks,
            stat: undefined,
          },
          condition: {
            kind: 'condition',
            condition: 'triggeredThisRound < 1',
          },
        },
        {
          kind: 'setState',
          key: 'triggeredThisRound',
          value: { value: 1, stat: undefined },
          mode: 'set',
          condition: {
            kind: 'condition',
            condition: 'triggeredThisRound < 1',
          },
        },
      ],
    },
  ],
};

// === BUFFS ===

// Cascading Torrent - Stack-limited cascade (consume stack to spawn mark)
export const cascadingTorrentBuff: Buff = {
  name: 'Cascading Torrent',
  icon: cascadingTorrentIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, consume a stack to apply a <name>Mark of Fleeting</name> to the target.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffTarget',
          buff: markOfFleeting,
          amount: {
            value: markOfFleeting.stacks,
            stat: undefined,
          },
        },
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
    },
  ],
};

// Torrent Threshold - Track triggers, burst at threshold
export const torrentThresholdBuff: Buff = {
  name: 'Torrent Threshold',
  icon: torrentThresholdIcon,
  canStack: true,
  stacks: 1,
  initialState: {
    triggerCount: '0',
    roundCount: '0',
  },
  stateTooltip: '<num>{triggerCount}</num> / <num>3</num> triggers',
  stats: undefined,
  tooltip:
    'After each <num>3</num> times <name>Prophecies</name> trigger, deal {damage.amount} damage and inflict a <name>Mark of Fleeting</name>. Can trigger up to <num>9</num> times per round. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'setState',
      key: 'roundCount',
      value: {
        value: 0,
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
          kind: 'setState',
          key: 'triggerCount',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
        {
          kind: 'damage',
          amount: {
            value: 1.5,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'triggerCount >= 3',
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
            kind: 'condition',
            condition: 'triggerCount >= 3 && roundCount < 9',
          },
        },
        {
          kind: 'setState',
          key: 'roundCount',
          value: { value: 1, stat: undefined, eqn: 'roundCount + 1' },
          mode: 'set',
          condition: {
            kind: 'condition',
            condition: 'triggerCount >= 3',
          },
        },
        {
          kind: 'setState',
          key: 'triggerCount',
          value: { value: 0, stat: undefined },
          mode: 'set',
          condition: {
            kind: 'condition',
            condition: 'triggerCount >= 3',
          },
        },
      ],
    },
  ],
};

// Torrent's Wrath - Damage per trigger
export const torrentsWrathBuff: Buff = {
  name: "Torrent's Wrath",
  icon: torrentsWrathIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, deal {damage.amount} damage. At the end of each round lose a stack.',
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
            value: 0.6,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Mark of Lingering - A prophecy that spawns Mark of Fleeting when it triggers
export const markOfLingering: Buff = {
  vfx: [fateVfx],
  name: 'Mark of Lingering',
  icon: markOfLingeringIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 2, // Lasts 2 rounds (lingering)
  allowMultipleInstances: true,
  initialState: {
    damageAccumulated: '0',
    // Originally 8% max health, ~half of Mark of Pain's 15%, so half its 3x multiplier: 1.5x this 1.5 payoff.
    damageThreshold: 'power * 1.5 * 1.5',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  stats: undefined,
  tooltip:
    'Tracks the damage you take before any reductions. When that total reaches <num>{damageThreshold}</num>, this triggers, you take {damageSelf.amount} damage, and a <name>Mark of Fleeting</name> is applied to you. Removed when triggered. Lasts <num>2</num> rounds.',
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
            value: 1.5,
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
          buff: markOfFleeting,
          amount: {
            value: markOfFleeting.stacks,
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
    image: markOfLingeringIcon,
  },
};

// === TECHNIQUES ===

// 1. Cascading Torrent - Grant stack-limited cascade buff
export const cascadingTorrent: Technique = {
  name: 'Cascading Torrent',
  icon: cascadingTorrentIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: cascadingTorrentBuff,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// 2. Torrent Threshold - Grant threshold-based burst buff
export const torrentThreshold: Technique = {
  name: 'Torrent Threshold',
  icon: torrentThresholdIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: torrentThresholdBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Torrent's Wrath - Grant damage-per-trigger buff
export const torrentsWrath: Technique = {
  name: "Torrent's Wrath",
  icon: torrentsWrathIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: torrentsWrathBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Flood Surge - Apply marks scaling with existing prophecy count
export const floodSurge: Technique = {
  name: 'Flood Surge',
  icon: floodSurgeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Apply <num>1</num> <name>Mark of Fleeting</name> per <num>2</num> <name>${prophecyType}</name> instances on enemy, (maximum of <num>9</num>).`,
  effects: [
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: {
        value: markOfFleeting.stacks,
        stat: undefined,
        eqn: 'floor(target.instances_Prophecy / 2)',
        max: {
          value: 9,
          stat: undefined,
        },
      },
    },
  ],
};

// 5. Lingering Cascade - Apply the self-cascading prophecy
export const lingeringCascade: Technique = {
  name: 'Lingering Cascade',
  icon: markOfLingeringIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: 'Apply <num>2</num> <name>Mark of Lingering</name> to the enemy.',
  effects: [
    {
      kind: 'buffTarget',
      buff: markOfLingering,
      amount: {
        value: markOfLingering.stacks,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfLingering,
      amount: {
        value: markOfLingering.stacks,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const cascadeProphet: LifeForm = {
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
  role: 'Cascade Prophet',
  species: 'Tidling',
  image,

  portrait,
  hitImage: { image: hitImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [cascadeInitiation],
  techniques: [cascadingTorrent, torrentThreshold, torrentsWrath, floodSurge, lingeringCascade],
  parentSpecies: fateConduit.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 40,
    },
  ],
};
