import sanguineFlowIcon from '../../../assets/techniques/pulse/PulsingVitality.png';
import bloodPulseIcon from '../../../assets/techniques/pulse/BloodPulse.png';
import crimsonSacrificeIcon from '../../../assets/techniques/pulse/CrimsonSacrifice.png';
import transfusionIcon from '../../../assets/techniques/pulse/Transfusion.png';
import pulsingVitalityIcon from '../../../assets/techniques/pulse/DeadlyPulse.png';
// Placeholder art: reuses PulsingVitality.png until dedicated Crimson Tide art exists.
import crimsonTideIcon from '../../../assets/techniques/pulse/CrimsonTide.png';
import icon from '../../../assets/item/life_essence/PulseEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

const crimsonTideName = 'Crimson Tide';

// Core pulse resource - healing deals damage, taking damage builds stacks
export const sanguineFlow: Buff = {
  name: 'Pulsing Vitality',
  icon: sanguineFlowIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'After each technique, deal {damage.amount} damage per stack. Every time you take damage to your health or heal, gain <num>1</num> stack (up to a maximum of <num>3</num> per technique). At the end of the round, lose half the stacks.',
  onRoundEffects: [
    {
      kind: 'multiply',
      condition: {
        kind: 'condition',
        condition: `${flag(crimsonTideName)} < 1`,
      },
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
    {
      kind: 'multiply',
      condition: {
        kind: 'condition',
        condition: `${flag(crimsonTideName)} >= 1`,
      },
      amount: {
        value: -0.2,
        stat: undefined,
      },
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'setState',
      key: 'count',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.heal',
      effects: [
        {
          kind: 'add',
          condition: {
            kind: 'condition',
            condition: 'count < 3',
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'count',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'count + 1',
          },
        },
      ],
    },
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          condition: {
            kind: 'condition',
            condition: 'count < 3',
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'count',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'count + 1',
          },
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

// Foundation healing technique - converts vitality to offense
export const bloodPulse: Technique = {
  name: 'Blood Pulse',
  icon: bloodPulseIcon,
  type: 'none',
  noneType: 'Pulse',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'heal',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

// === TIER 2 TECHNIQUES ===

// Self-damage to gain stacks immediately
export const crimsonSacrifice: Technique = {
  name: 'Crimson Sacrifice',
  icon: crimsonSacrificeIcon,
  type: 'none',
  noneType: 'Pulse',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Crimson Sacrifice',
        icon: crimsonSacrificeIcon,
        canStack: true,
        stacks: 1,
        stats: {
          power: {
            value: 0.5,
            stat: 'power',
          },
        },
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: { value: 0.03, stat: 'maxhp' },
            damageType: 'true',
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
        triggeredBuffEffects: [],
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Powerful heal that scales with current stacks
export const transfusion: Technique = {
  name: 'Transfusion',
  icon: transfusionIcon,
  type: 'none',
  noneType: 'Pulse',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: sanguineFlow.name,
      },
    },
  ],
};

// === TIER 3 BUFFS & TECHNIQUES ===

// Opener - overheal becomes damage
export const pulsingVitality: Technique = {
  name: 'Deadly Pulse',
  icon: pulsingVitalityIcon,
  type: 'none',
  noneType: 'Pulse',
  realm: 'lifeFlourishing',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Deadly Pulse',
        icon: pulsingVitalityIcon,
        canStack: false,
        stats: undefined,
        tooltip:
          'For the rest of the round, each time you heal while at full health, deal {damage.amount} damage.',
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'overHeal',
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 3,
                  stat: 'power',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// === TIER 4 BUFFS ===

// Apex passive - the blood never fully recedes between rounds
export const crimsonTide: Buff = {
  name: crimsonTideName,
  icon: crimsonTideIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of each round, your <name>Pulsing Vitality</name> loses only a fifth of its stacks instead of half.',
};

// Pulse Essence Item Definition
export const pulseEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Pulse Essence',
  description: 'The driving force that animates the flesh.',
  icon: icon,
  color: '#ff2323',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [sanguineFlow],
      techniques: [bloodPulse],
    },
    {
      level: 2,
      buffs: [],
      techniques: [crimsonSacrifice, transfusion],
    },
    {
      level: 3,
      buffs: [],
      techniques: [pulsingVitality],
    },
    {
      level: 4,
      buffs: [crimsonTide],
      techniques: [],
    },
  ],
};
