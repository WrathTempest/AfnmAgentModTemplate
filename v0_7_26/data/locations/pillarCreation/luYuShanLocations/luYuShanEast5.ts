import { GameLocation } from '../../../../types';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanEast5.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanEast5.png';
import { huying } from '../../../monsters/lifeFlourishing/huying';
import { xuBai } from '../../../monsters/lifeFlourishing/xuBai';
import { jadeSerpentSect } from '../../jadeForest/jadeSerpentSect';
import { huiren } from '../../../monsters/lifeFlourishing/huiren';

export const luYuShanEast5: GameLocation = {
  name: 'luYuShanEast5',
  battleArena: 'heatedRidge',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'SummitGusts',
  position: {
    x: 5445,
    y: -4244,
  },
  unlocks: [
    {
      location: jadeSerpentSect,
      distance: 190,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `As you summit a final mountain you see the range's limit. Each following mountain is lower than the next and at the edge of it all lies a grandiose construction. Sparkling jade is used as common material, and gold tiles everywhere as if begging to inform the world of their riches.`,
        },
        {
          kind: 'unlockLocation',
          location: jadeSerpentSect.name,
        },
      ],
    
      waypoints: [{ x: 5595, y: -4020 }, { x: 5712, y: -3888 }, { x: 5765, y: -3837 }, { x: 5783, y: -3776 }, { x: 5828, y: -3712 }, { x: 5915, y: -3648 }, { x: 5975, y: -3552 }, { x: 6086, y: -3452 }, { x: 6250, y: -3334 }, { x: 6295, y: -3223 }, { x: 6273, y: -3139 }, { x: 6257, y: -3087 }, { x: 6336, y: -3032 }, { x: 6478, y: -2924 }],
},
  ],
  enemies: [
    {
      enemy: huying,
      intro: [
        {
          kind: 'text',
          text: `A ear shattering roar rings out at the summit as a fearsome Huying flies out from within the clouds, furious at your trespassing.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: xuBai,
      intro: [
        {
          kind: 'text',
          text: `During a rest on the mountainside, you are interrupted by the approach of a Xu Bai. It pauses and stares at you for a moment, before pawing the dirt preparing to charge.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
  mapEvents: [
    {
      event: [
        {
          kind: 'text',
          text: "You climb your way to the summit of the region's tallest mountain, trailing the billowing qi that has been cast over the entire mountain range. Perched on the tallest tree is a <name>Huiren</name>, looking up to the heavens with stars circling it's body, and the overlapping moonlight and sunlight casting an otherworldly light on it's feathers.",
        },
        {
          kind: 'text',
          text: `A pinnacle existance wherever it roams and a threat to any life that obstructs it's harmonization with the heavens. You are duty bound to eliminate this threat and prevent it's future wanton slaughtering of innocents. You tense all your muscles and prepare to dash forth and cut it down.`,
        },
        {
          kind: 'combat',
          enemies: [huiren],
          victory: [
            {
              kind: 'text',
              text: `Despite showing unrivaled willpower the beast falls at last. The flashing celestial events and world ending stars and meteors slowly disappear or fall to the earth while you are left exhausted standing at the peak of the world.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The <name>Huiren</name> proves too much and you are forced to flee down the mountain.`,
            },
          ],
        },
      ],
      name: huiren.name,
      realm: 'lifeFlourishing',
      condition: '1',
      image: huiren.image,
      persist: 2,
      cooldown: { min: 3, max: 5 },
    },
  ],
};
