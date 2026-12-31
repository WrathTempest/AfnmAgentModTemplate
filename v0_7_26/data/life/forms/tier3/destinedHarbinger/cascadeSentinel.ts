import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/cascadeSentinel.png';
import portrait from '../../../../../assets/life/cascadeSentinelPortrait.png';
import maleImage from '../../../../../assets/life/cascadeSentinel-t4-male.png';
import malePortrait from '../../../../../assets/life/cascadeSentinel-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/cascadeSentinel-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/cascadeSentinel-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/cascadeSentinel-t4-male-support.png';
import femaleImage from '../../../../../assets/life/cascadeSentinel-t4-female.png';
import femalePortrait from '../../../../../assets/life/cascadeSentinel-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/cascadeSentinel-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/cascadeSentinel-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/cascadeSentinel-t4-female-support.png';
import hitImage from '../../../../../assets/life/cascadeSentinel-hit.png';
import offensiveImage from '../../../../../assets/life/cascadeSentinel-offensive.png';
import defensiveImage from '../../../../../assets/life/cascadeSentinel-defensive.png';
import utilityImage from '../../../../../assets/life/cascadeSentinel-utility.png';
import aggressiveImage from '../../../../../assets/life/cascadeSentinel-aggressive.png';
import supportImage from '../../../../../assets/life/cascadeSentinel-support.png';

// Import from tier 1 Fatewoven
import { prophecyTrigger, doomedFate, markOfUnraveling } from '../../tier1/fatewoven';

// Icons
import propheticResilienceIcon from '../../../../../assets/techniques/omen/PropheticResilience.png';
import vigilantWardIcon from '../../../../../assets/techniques/omen/VigilantWard.png';
import fortifyTheCascadeIcon from '../../../../../assets/techniques/omen/FortifytheCascade.png'; // TODO: replace with custom FortifyTheCascade icon
import sentinelRebukeIcon from '../../../../../assets/techniques/omen/SentinelsRebuke.png';
import fatedRetributionIcon from '../../../../../assets/techniques/omen/FatedRetribution.png';
import { destinedHarbinger } from '../../tier2/fatewoven/destinedHarbinger';
import { pulseEssence } from '../../../essence/pulseEssence';
import { growthEssence } from '../../../essence/growthEssence';
import { elationEssence } from '../../../essence/elationEssence';

// ============================================================================
// CASCADE SENTINEL - BURST TRIGGER DEFENSE SPECIALIST
// Synchronize prophecy triggers for defensive payoffs. When 3+ prophecies
// trigger in a single round, gain powerful damage reduction and regeneration.
// Build-around: Time prophecy applications so they trigger together.
// ============================================================================

// Sentinel's Aegis - Defensive buff granted when cascade threshold is met
export const sentinelAegis: Buff = {
  name: "Sentinel's Aegis",
  icon: image,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Reduce damage taken by <num>20%</num>. At the end of each round, heal {heal.amount} and lose a stack.',
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 20,
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// Sentinel's Vigil - Passive that tracks triggers and grants Aegis at threshold
export const sentinelVigil: Buff = {
  name: "Sentinel's Vigil",
  icon: image,
  canStack: false,
  stacks: 1,
  initialState: {
    cascadeCount: '0',
    triggered: '0',
  },
  stateTooltip: '<num>{cascadeCount}</num> / <num>3</num> triggers this round',
  stats: undefined,
  tooltip:
    "When <num>3</num> <name>Prophecies</name> trigger in a round, gain <num>2</num> <name>Sentinel's Aegis</name>. Can trigger once per round.",
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'cascadeCount',
      value: { value: 0, stat: undefined },
      mode: 'set',
    },
    {
      kind: 'setState',
      key: 'triggered',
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
          kind: 'setState',
          key: 'cascadeCount',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
        {
          kind: 'buffSelf',
          buff: sentinelAegis,
          amount: { value: 2, stat: undefined },
          condition: {
            kind: 'condition',
            condition: 'cascadeCount >= 3 && triggered == 0',
          },
        },
        {
          kind: 'setState',
          key: 'triggered',
          value: { value: 1, stat: undefined },
          mode: 'set',
          condition: {
            kind: 'condition',
            condition: 'cascadeCount >= 3',
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Fortify the Cascade - Barrier based on prophecy instances
export const fortifyTheCascade: Technique = {
  name: 'Fortify the Cascade',
  icon: fortifyTheCascadeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier per <name>Prophecy</name> instance on enemy.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
        eqn: 'target.instances_Prophecy',
      },
    },
  ],
};

// 2. Sentinel's Rebuke - Damage with conditional prophecy application
export const sentinelRebuke: Technique = {
  name: "Sentinel's Rebuke",
  icon: sentinelRebukeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage. If you have <name>Sentinel's Aegis</name>, apply <name>Mark of Pain</name> and <name>Mark of Unraveling</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: doomedFate,
      amount: {
        value: doomedFate.stacks,
        stat: undefined,
      },
      condition: {
        kind: 'buff',
        buff: sentinelAegis,
        count: 1,
        mode: 'more',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfUnraveling,
      amount: {
        value: markOfUnraveling.stacks,
        stat: undefined,
      },
      condition: {
        kind: 'buff',
        buff: sentinelAegis,
        count: 1,
        mode: 'more',
      },
    },
  ],
};

// 3. Vigilant Ward - Barrier when prophecies trigger
export const vigilantWardBuff: Buff = {
  name: 'Vigilant Ward',
  icon: vigilantWardIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain {barrier.amount} barrier. At the end of each round lose a stack.',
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
            value: 0.6,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

export const vigilantWard: Technique = {
  name: 'Vigilant Ward',
  icon: vigilantWardIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: vigilantWardBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Prophetic Resilience - Heal when taking damage based on prophecy instances
export const propheticResilienceBuff: Buff = {
  name: 'Prophetic Resilience',
  icon: propheticResilienceIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take health damage, heal {heal.amount} per <name>Prophecy</name> instance on the attacker. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.3,
            stat: 'power',
            eqn: 'target.instances_Prophecy',
          },
        },
      ],
    },
  ],
};

export const propheticResilience: Technique = {
  name: 'Prophetic Resilience',
  icon: propheticResilienceIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: propheticResilienceBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Fated Retribution - Counter-attack when taking damage while having Aegis
export const fatedRetributionBuff: Buff = {
  name: 'Fated Retribution',
  icon: fatedRetributionIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    "When you take health damage while you have <name>Sentinel's Aegis</name>, deal {damage.amount} damage to the attacker. At the end of each round lose a stack.",
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.8,
            stat: 'power',
          },
          condition: {
            kind: 'buff',
            buff: sentinelAegis,
            count: 1,
            mode: 'more',
          },
        },
      ],
    },
  ],
};

export const fatedRetribution: Technique = {
  name: 'Fated Retribution',
  icon: fatedRetributionIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: fatedRetributionBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const cascadeSentinel: LifeForm = {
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
  role: 'Cascade Sentinel',
  species: 'Poshiel',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [sentinelVigil],
  techniques: [
    fortifyTheCascade,
    sentinelRebuke,
    vigilantWard,
    propheticResilience,
    fatedRetribution,
  ],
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
      essence: elationEssence.name,
      amount: 18,
    },
  ],
};
