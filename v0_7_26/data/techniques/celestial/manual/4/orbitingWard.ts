import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/orbitingWard.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { moonlightToSunlight, sunlightToMoonlight } from '../../celestial';

export const celestialWard: Buff = {
  name: 'Celestial Ward',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  cantUpgrade: true,
  tooltip: 'Consume a stack to reduce the next incoming damage by <num>25%</num>.',
  damageInterceptorEffects: [
    {
      damageModifier: { kind: 'reduce', percent: 25 },
      phase: 'preBarrier',
      effects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
    },
  ],
};

export const orbitingWardBuff: Buff = {
  name: 'Orbiting Ward',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> <name>Celestial Ward</name>. At the end of each round lose a stack.',
  triggeredBuffEffects: [sunlightToMoonlight, moonlightToSunlight].map((trigger) => ({
    trigger,
    effects: [{ kind: 'buffSelf', buff: celestialWard, amount: { value: 1, stat: undefined } }],
  })),
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const orbitingWard: Technique = {
  name: 'Orbiting Ward',
  icon,
  type: 'celestial',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: orbitingWardBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', orbitingWardBuff.name, 1),
  },
};
