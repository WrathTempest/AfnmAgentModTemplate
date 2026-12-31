import { Technique } from '../../../../types';
import { eternalMoonlight, eternalSunlight, moonlight, sunlight } from '../celestial';
import iconAsset from '../../../../assets/techniques/celestial/EternalSunlight.png';

export const eternalHeavens: Technique = {
  name: 'Eternal Heavens',
  icon: iconAsset,
  type: 'celestial',
  realm: 'lifeFlourishing',
  tooltip:
    'Convert half your <name>Sunlight</name> into <name>Eternal Sunlight</name> and half your <name>Moonlight</name> into <name>Eternal Moonlight</name>.',
  effects: [
    {
      kind: 'convertSelf',
      source: sunlight,
      target: eternalSunlight,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: sunlight.name,
      },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: eternalMoonlight,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: moonlight.name,
      },
    },
  ],
};
