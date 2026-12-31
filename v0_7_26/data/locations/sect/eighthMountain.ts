import { GameLocation } from '../../../types';
import { nineMountainSectName, eighthMountainName } from '../locationNames';
import eighthMountainImageAsset from '../../../assets/locations/bg/eighthMountain.png';
import eighthMountainIconAsset from '../../../assets/locations/icon/eighthMountain.png';
import { aberrantEnemies, grotesqueAberrant } from '../../monsters/bodyForging/grotesqueAberrant';
import { aberrantDefeated } from '../../quests/questFlags';

export const eighthMountain: GameLocation = {
  name: eighthMountainName,
  battleArena: 'starstone',
  description:
    'The eighth mountain of the Nine Mountain Sect. Few venture into the heights of this place, as reality has grown thin at the height of its slopes. It is said that from its peak one can almost touch the firmament, as it has sunken lower than almost anywhere else in Linghe. Stars twinkle in the air, and the eternal depths of the great beyond cascade thick down its slopes, producing wonders and horrors alike.',
  image: eighthMountainImageAsset,
  icon: eighthMountainIconAsset,
  screenEffect: 'aurora',
  music: 'Sect',
  ambience: 'Space',
  position: { x: 62, y: -258 },
  size: 'small',
  unlocks: [],
  buildings: [],
  mapEvents: [
    {
      event: [
        {
          kind: 'text',
          text: `You follow the report the disciples at the base of the mountain gave you to find a circular grove. Cutting your way through boldly, you find yourself face to face with a disgusting amalgamation. You ready your artefact and prepare to fight.`,
        },
        {
          kind: 'combat',
          enemies: [],
          enemyBuilders: [
            {
              kind: 'randomPhases',
              options: [...aberrantEnemies, grotesqueAberrant],
              phaseCount: 3,
              firstPool: [grotesqueAberrant],
            },
          ],
          victory: [
            {
              kind: 'text',
              text: `With one final blow, the beast shudders and stills. You slowly approach and circle it a few times to check if it is waiting to strike, but after close inspection you realize it is truly dead.`,
            },
            {
              kind: 'text',
              text: `Pulling out a vial you drain the beast of its blood, before turning and heading back down the mountain.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The creature proves too much and you are forced to flee.`,
            },
          ],
        },
      ],
      name: grotesqueAberrant.name,
      realm: 'bodyForging',
      condition: `${aberrantDefeated} == 1 && realm == bodyForging`,
      image: grotesqueAberrant.image,
      persist: 4,
      cooldown: { min: 6, max: 16 },
    },
  ],
  reputationName: nineMountainSectName,
};
