import { GameLocation } from '../../../../types';

import bg from '../../../../assets/locations/bg/TheRuinedWatchtower.png';
import iconAsset from '../../../../assets/locations/icon/TheRuinedWatchtower.png';
import { bloomsporeRoostmoth } from '../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { marrowfeatherVulture } from '../../../monsters/pillarCreation/marrowfeatherVulture';
import { theRuinedWatchtowerName } from '../../locationNames';

export const theRuinedWatchtower: GameLocation = {
  name: theRuinedWatchtowerName,
  battleArena: 'jadeRuinFloor',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  description:
    'An old patrol post from the ancient days of the Jade Serpent. Once, this marked the outer edge of the spread of the bloom, a rest point for the patrolling cultivators containing the corruption. Now it is fully taken by jade, its interior crumbling and home to bloom-touched beasts and ancient relics alike.',
  image: bg,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'Forest',
  position: { x: 7658, y: -3871 },
  size: 'normal',
  unlocks: [],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: bloomsporeRoostmoth,
      intro: [
        {
          kind: 'text',
          text: 'A dry rustle high in the broken rafters draws your eye, and a heavy shape unfolds from the dark. Dusty grey wings spread wide, six legs lift off the wood, and a fall of pale powder drifts down around you as the moth drops toward your face.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: marrowfeatherVulture,
      intro: [
        {
          kind: 'text',
          text: 'Something heavy lands on the cracked battlement above and you look up into a yellow eye set in a skull as tall as your own. Black-bronze feathers ripple, the hooked beak parts, and the bird drops from the wall in a hard rush of wind that knocks dust off every stone.',
        },
      ],
    },
  ],
};
