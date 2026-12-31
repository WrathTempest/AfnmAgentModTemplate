import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/cryptOfTheBlossom.png';
import bg from '../../../assets/locations/bg/cryptOfTheBlossom.png';
import { blossomAncestor } from '../../monsters/bodyForging/blossomAncestor';

export const cryptOfTheBlossom: GameLocation = {
  name: 'Crypt of the Blossom',
  battleArena: 'cryptTiles',
  description:
    'A crypt marked with the sigil of a blossom. It is said that within lies the remains of many masters of blossom techniques, and some of their ghosts still roam its dark halls.',
  realm: 'bodyForging',
  realmProgress: 'Late',
  image: bg,
  screenEffect: 'smoke',
  music: 'Crypt',
  ambience: 'StoneVault',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 1656, y: 27 },
  enemies: [
    {
      enemy: blossomAncestor,
      condition: '1',
      rarity: 'mundane',
      intro: [
        {
          kind: 'text',
          text: 'The spectral form of the ancestral ghost of a powerful practitioner of the Blossom techniques greets you in the ancient crypt, corrupted qi roiling off it in waves. Facing it now will surely yield deep insights into the styles it practices.',
        },
      ],
    },
  ],
};
