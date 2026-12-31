import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/cryptOfTheFist.png';
import bg from '../../../assets/locations/bg/cryptOfTheFist.png';
import { fistAncestor } from '../../monsters/bodyForging/fistAncestor';

export const cryptOfTheFist: GameLocation = {
  name: 'Crypt of the Fist',
  battleArena: 'cryptTiles',
  description:
    'A crypt marked with the sigil of a fist. It is said that within lies the remains of many masters of fist techniques, and some of their ghosts still roam its dark halls.',
  realm: 'bodyForging',
  realmProgress: 'Late',
  image: bg,
  screenEffect: 'smoke',
  music: 'Crypt',
  ambience: 'StoneVault',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 1856, y: 148 },
  enemies: [
    {
      enemy: fistAncestor,
      condition: '1',
      rarity: 'mundane',
      intro: [
        {
          kind: 'text',
          text: 'The spectral form of the ancestral ghost of a powerful practitioner of the Fist techniques greets you in the ancient crypt, corrupted qi roiling off it in waves. Facing it now will surely yield deep insights into the styles it practices.',
        },
      ],
    },
  ],
};
