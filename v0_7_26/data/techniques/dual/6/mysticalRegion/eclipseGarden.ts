import { Technique } from '../../../../../types/technique';
import { moonlight, sunlight } from '../../../celestial/celestial';
import { rot } from '../../../blossom/blossom';
import { flag } from '../../../../../util/flag';

import icon from '../../../../../assets/techniques/dual/EclipseGarden.png';

export const eclipseGarden: Technique = {
  name: 'Eclipse Garden',
  icon,
  type: ['celestial', 'blossom'],
  realm: 'lifeFlourishing',
  tooltip:
    'Gain <num>1</num> stack of <name>Sunlight</name> and <name>Moonlight</name> for every <num>3</num> <name>Rot</name>, consuming it.',
  requirements: [
    {
      buff: rot,
      amount: 3,
    },
    {
      buff: sunlight,
      amount: 1,
    },
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(rot.name)} / 3)`,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(rot.name)} / 3)`,
      },
    },
    {
      kind: 'consumeSelf',
      buff: rot,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(rot.name)} / 3) * 3`,
      },
    },
  ],
};
