import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/harmonicPulse.png';
import { flag } from '../../../../../util/flag';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { moonlight, sunlight } from '../../celestial';

const sun = flag(sunlight.name);
const moon = flag(moonlight.name);
const baseDamageBonus = 0.2;

export const harmonicPulseBuff: Buff = {
  name: 'Harmonic Pulse',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'While you have both <name>Sunlight</name> and <name>Moonlight</name>, deal {amplifier.[1].percent} more <name>Celestial</name> damage. Double this bonus while their stacks are equal. At the end of each round lose a stack.',
  techniqueAmplifierEffects: [
    {
      appliesTo: ['damage'],
      techniqueElements: ['celestial'],
      includeUnscaledDamage: true,
      trigger: { kind: 'condition', condition: `${sun} > 0 && ${sun} == ${moon}` },
      amplifier: {
        value: baseDamageBonus,
        stat: undefined,
        eqn: '2',
        additiveEqn: '1',
        upgradeKey: 'power',
      },
    },
    {
      appliesTo: ['damage'],
      techniqueElements: ['celestial'],
      includeUnscaledDamage: true,
      trigger: { kind: 'condition', condition: `${sun} > 0 && ${moon} > 0` },
      amplifier: { value: baseDamageBonus, stat: undefined, additiveEqn: '1', upgradeKey: 'power' },
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const harmonicPulse: Technique = {
  name: 'Harmonic Pulse',
  icon,
  type: 'celestial',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: harmonicPulseBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    power: createUpgradeMapSimple(
      'power',
      'empowered',
      'Increase the Celestial damage bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.04,
        resplendent: 0.06,
        incandescent: 0.08,
        transcendent: 0.1,
      },
      (change) => Math.round(change * 100),
    ),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', harmonicPulseBuff.name, 1),
  },
};
