import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/celestialMagnification.png';
import { flag } from '../../../../../util/flag';
import { moonlight, sunlight } from '../../celestial';

export const celestialMagnificationBuff: Buff = {
  name: 'Celestial Magnification',
  icon,
  type: 'celestial',
  canStack: false,
  stacks: 1,
  stats: {
    celestialBoost: {
      value: 0.5,
      stat: undefined,
      multiplier: {
        value: 1,
        stat: undefined,
        eqn: `${flag(sunlight.name)} + ${flag(moonlight.name)}`,
      },
      max: { value: 300, stat: undefined },
    },
  },
  statsTooltip:
    'Celestial Boost: <num>+0.5%</num> per stack of <name>Sunlight</name> or <name>Moonlight</name> (maximum of <num>+300%</num>)',
  onRoundEffects: [{ kind: 'negate' }],
};

export const celestialMagnification: Technique = {
  name: 'Celestial Magnification',
  icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: celestialMagnificationBuff,
      amount: { value: 1, stat: undefined },
      cantUpgrade: true,
    },
  ],
};
