import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/TheJadeTrunkWoods.png';
import iconAsset from '../../../../assets/locations/icon/TheJadeTrunkWoods.png';
import { boneCanopy } from './boneCanopy';
import { hollowbackBeetle } from '../../../monsters/lifeFlourishing/hollowbackBeetle';
import { mireveilDoe } from '../../../monsters/lifeFlourishing/mireveilDoe';

export const theJadeTrunkWoods: GameLocation = {
  name: 'Jade Trunk Woods',
  battleArena: 'jadeLeafFloor',
  description:
    'The deeper one ventures into the forest, the more one sees how deeply the bloom has taken hold. The trees here are twisted and crystalline, their jade surface refracting the light into eerie patterns that dance across the forest floor. It is easy to get lost in the lights of the woods, and many have wandered in and never found their way out again.',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'JadeCanopy',
  position: { x: 9408, y: -3554 },
  size: 'normal',
  unlocks: [
    {
      location: boneCanopy,
      distance: 7,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `You follow a thinning track between the crystal trees, your boots crunching on facets of fallen bark. The canopy above thickens, the light dimming with it, and you slow your pace and look up. The branches overhead are bone. Beast skulls and rib-arches fuse into the wood in a pale lattice, each piece transmuted to translucent jade, the whole structure creaking and chiming as the wind feeds through it.`,
        },
        {
          kind: 'unlockLocation',
          location: boneCanopy.name,
        },
      ],
    
      waypoints: [{ x: 9605, y: -3660 }],
},
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: hollowbackBeetle,
      intro: [
        {
          kind: 'text',
          text: 'A whole section of crystal bark splits with a wet crack and a hulking insect uncurls from inside the trunk. Iridescent jade-fused plates ripple as it drops onto the forest floor, six legs spreading wide, hooked black mandibles snapping the air as it turns its faceted eyes on you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: mireveilDoe,
      intro: [
        {
          kind: 'text',
          text: 'The dancing patterns across the forest floor twist and a slim shape resolves out of the lights. Pale silver-green hide, slender forked antlers, eyes wide and black. The doe paws once, lowers her head, and is on you before the refractions have finished settling.',
        },
      ],
    },
  ],
};
