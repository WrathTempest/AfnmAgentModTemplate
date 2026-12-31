import { Buff } from '../../../types/buff';

import icon from '../../../assets/techniques/blood/bloodCorruption.png';

import bloodReservoirIcon from '../../../assets/techniques/blood/BloodReservoir.png';
import bloodReinforcementIcon from '../../../assets/techniques/blood/bloodReinforcement.png';
import lifeforceCorruptionIcon from '../../../assets/techniques/blood/lifeforceCorruption.png';
import { flag } from '../../../util/flag';

export const bloodReinforcement: Buff = {
  name: 'Blood Reinforcement',
  icon: bloodReinforcementIcon,
  canStack: true,
  tooltip:
    'At the end of the round prevent the health loss from <num>1</num> stack of <name>Blood Corruption</name> per stack and remove all stacks. This triggers before <name>Blood Reservoir</name>.',
  stats: {},
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  priority: -2,
  cantUpgrade: true,
};

export const bloodReservoir: Buff = {
  name: 'Blood Reservoir',
  icon: bloodReservoirIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of the round, consume <num>5</num> stacks to prevent the health loss from <num>1</num> stack of <name>Blood Corruption</name>.',
};

const bloodCorruptionName = 'Blood Corruption';
export const bloodCorruption: Buff = {
  name: bloodCorruptionName,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  tooltip:
    '<br/>At the end of each round, lose <num>5%</num> health per stack as <name>True Damage</name>.<br/><br/>For every <num>3%</num> health you deal to yourself as <name>True Damage</name>, gain <num>1</num> stack of <name>Blood Reservoir</name>.',
  onRoundEffects: [
    {
      kind: 'damageSelf',
      // Skip the tick (and its trigger) when reinforcement + reservoir already cover the corruption damage.
      // Listeners like Hemostatic Ward rely on `bloodCorruptionTick` firing to gate their own cooldown.
      condition: {
        kind: 'condition',
        condition: `${flag(bloodCorruptionName)} - ${flag(bloodReinforcement.name)} - floor(${flag(bloodReservoir.name)} / 5) > 0`,
      },
      amount: {
        value: 0.05,
        stat: 'maxhp',
        eqn: `max(0, ${flag(bloodCorruptionName)} - ${flag(bloodReinforcement.name)} - floor(${flag(bloodReservoir.name)} / 5))`,
      },
      damageType: 'true',
      triggerKey: 'bloodCorruptionTick',
    },
    {
      kind: 'consumeSelf',
      buff: bloodReservoir,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `min(${flag(bloodCorruptionName)} - ${flag(bloodReinforcement.name)}, floor(${flag(bloodReservoir.name)} / 5)) * 5`,
      },
    },
    // Consume the Blood Reinforcement spent reducing this round's corruption.
    // Blood Reinforcement removes itself via its own onRound negate, but the
    // round-buff list is snapshotted at the start of resolution, so reinforcement
    // generated mid-resolution (e.g. by Symbiotic Parasite at priority -1) is not
    // in that list and its negate never runs. Blood Corruption is in the list and
    // resolves after those generators, so it removes the reinforcement here.
    // Silent so the normal case (negate fires) still shows one removal message.
    {
      kind: 'consumeSelf',
      buff: bloodReinforcement,
      hideBuff: true,
      silent: true,
      amount: {
        value: 1,
        stat: undefined,
        scaling: bloodReinforcement.name,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage-true',
      // Bypass the source-side parent cycle guard so the listener fires on
      // Blood Corruption's own end-of-round tick. The listener only grants
      // Blood Reservoir stacks (which has no takeDamage listener), so it does
      // not re-fire its own trigger. Required by the tooltip: "For every 3%
      // health you deal to yourself as True Damage, gain 1 stack of Blood
      // Reservoir."
      triggerOnSelfTick: true,
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodReservoir,
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'ceil(damagePercent / 3)',
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'healthOrb',
    max: `${flag(bloodCorruptionName)} * 5`,
    segments: [
      {
        amount: `${flag(bloodReinforcement.name)} * 5`,
        colour: 'rgb(48, 104, 3)',
        label: 'Damage blocked by Blood Reinforcement',
        valueSuffix: '%',
      },
      {
        // Reservoir consumes 5 stacks per 1 stack of corruption blocked (5% damage),
        // so divide by 5 and floor to multiples of 5 to express its fill in the
        // same %-damage units as the orb max and the reinforcement segment.
        amount: `floor(${flag(bloodReservoir.name)} / 5) * 5`,
        colour: 'rgba(200,0,0,1)',
        label: 'Damage blocked by Blood Reservoir',
        valueSuffix: '%',
      },
    ],
    colour: 'rgba(120,0,0,1)',
    variables: {
      bcRawDam: `${flag(bloodCorruptionName)} * 5`,
      remainingDam: `max(0, ${flag(bloodCorruptionName)} * 5 - ${flag(bloodReinforcement.name)} * 5 - floor(${flag(bloodReservoir.name)} / 5) * 5)`,
      requiredReservoir: `ceil(max(0, ${flag(bloodCorruptionName)} * 5 - ${flag(bloodReinforcement.name)} * 5) / 5) * 5`,
    },
    tooltip: `Incoming damage from <name>Blood Corruption</name>: <num>{bcRawDam}%</num>
      <br/>
      Damage after <name>Reinforcement</name> and <name>Reservoir</name>: <num>{remainingDam}%</num>
      <br/>
      <name>Blood Reservoir</name> stacks required to block all damage: <num>{requiredReservoir}</num>`,
  },
  priority: -1,
  cantUpgrade: true,
};

export const lifeforceCorruption: Buff = {
  name: 'Lifeforce Corruption',
  icon: lifeforceCorruptionIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.11,
      stat: 'power',
      scaling: 'stacks',
    },
    bloodBoost: {
      value: 11,
      stat: undefined,
      scaling: 'stacks',
    },
    maxhp: {
      value: -0.11,
      stat: 'maxhp',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  cantUpgrade: true,
};

export const ritualType = 'Ritual';
export const ritualEndedTrigger = 'ritualEnded';

export const amplificationType = 'Amplification';
