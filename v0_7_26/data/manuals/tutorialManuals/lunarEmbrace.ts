import icon from '../../../assets/manual/celestialManual.png';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { ManualItem } from '../../../types';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';

export const lunarEmbraceManual: ManualItem = {
  name: 'Lunar Embrace',
  icon: icon,
  realm: 'bodyForging',
  style: {
    name: 'Lunar Embrace',
    stances: [
      {
        name: 'Deep Veil',
        stance: [moonrise.name, deepenShadows.name, moonveil.name],
      },
    ],
  },
  kind: 'manual',
  highlightTechnique: moonveil.name,
  description:
    'Among the lunar arts of the Heavenly Sword Sect, the Deep Veil is one of the first entrusted to an outer disciple. The moon the disciple raises casts a shadow across his opponent. Whilst that shadow deepens, he draws the light about his own body. By the time his opponent can return the blow, there is a veil of moonlight between them.',
  stacks: 1,
  rarity: 'qitouched',
};
