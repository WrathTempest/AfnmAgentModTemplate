import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/Stonewake.png';
import icon from '../../../assets/locations/icon/Stonewake.png';
import { tempestYumao } from '../../monsters/lifeFlourishing/tempestYumao';
import { gossamerLinghuang } from '../../monsters/lifeFlourishing/gossamerLinghuang';
import { prismaticShujing } from '../../monsters/lifeFlourishing/prismaticShujing';
import { colossusTianshan } from '../../monsters/lifeFlourishing/colossusTianshan';
import { shardHollow } from './shardHollow';
import { shardHollowFound } from '../../encounters/encounterFlags';
import { alpha } from '../../../util/alphaBuff';
import { stonewakeName } from '../locationNames';

export const stonewake: GameLocation = {
  name: stonewakeName,
  battleArena: 'driftingStone',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  description:
    'Pale ivory stone runs unbroken across most of the island, the geometric lines on it packed so densely in places the inscribed surface is almost solid line. The qi above it hangs thick enough to see as a faint distortion in the air. Other construction sits over it in patches: stacked basalt, crystal panel frames, collapsed walls of dark stone, but where those materials have crumbled, the pale stone underneath is intact.',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'YanshiYun',
  ambience: 'Wind',
  position: { x: 4280, y: -3364 },
  size: 'normal',
  unlocks: [
    {
      location: shardHollow,
      distance: 1,
      condition: `${shardHollowFound} == 1`,
    },
  ],
  enemies: [
    {
      enemy: tempestYumao,
      intro: [
        {
          kind: 'text',
          text: 'Something large pushes through an archway ahead, its six wings compressed and dragging stone from both sides. In the open chamber beyond it straightens and spreads all six to full width, qi radiating outward in a wave that reaches you before the sound of the wings settling does, and it turns its gaze onto you.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: gossamerLinghuang,
      intro: [
        {
          kind: 'text',
          text: 'Thread runs through the carved sockets along the walls of the chamber ahead, strung at throat height and knee height in a pattern that covers every angle of passage. The creature at the far end draws another length free from its body and anchors it to a wall bracket, and the last gap in the grid closes.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: prismaticShujing,
      intro: [
        {
          kind: 'text',
          text: "Something steps out from between two crystal panels set into a pale stone wall, its body a lattice of interlocking planes that catch and scatter the dim light. The geometric lines on the stone around it begin to vibrate, a pitch you feel through the soles of your feet, growing stronger as the creature's plates shift and begin to orient toward you.",
        },
      ],
      rarity: 'empowered',
      condition: '1',
    },
    {
      enemy: colossusTianshan,
      intro: [
        {
          kind: 'text',
          text: "A great stone form fills the far end of a pale stone corridor from wall to wall, its shoulders pressing the ceiling, stones orbiting it in slow arcs. As you reach the corridor's midpoint the nearest orbiting stone breaks from its path and turns toward you, and the form follows it, lowering its head to clear the lintel as it steps forward.",
        },
      ],
      rarity: 'empowered',
      condition: '1',
    },
  ],
  events: [
    {
      rarity: 'transcendent',
      condition: `${shardHollowFound} != 1`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: "A great stone form occupies the center of a wide pale-stone chamber, four orbiting stones pulled into tight arcs around it. As you step inside it turns, and the nearest stone breaks from its path and drives through the wall to your left, sealing the side passage. The second seals the right, leaving only the chamber's far end open.",
        },
        {
          kind: 'combat',
          enemies: [alpha(colossusTianshan)],
          victory: [
            {
              kind: 'text',
              text: 'The last orbiting stone drops with the creature, and the impact runs through the floor, a crack opening beneath where it fell and spreading toward the far wall. The section gives, the stone tilts, and you drop with the rubble into darkness.',
            },
            {
              kind: 'text',
              text: 'The fall ends on pale stone, and before you find your footing you feel it. Something pressing from above, the qi in the chamber already thick enough that you feel it in your chest. Looking up, you find yourself face to face with a distortion in the air. A <shard>shard</shard>. Instantly, you feel a heaviness in your skull that drops your gaze to the floor before you can do more than register the scale of the thing, but even that glimpse is enough to understand that every other shard you have encountered was a mere splinter by comparison.',
            },
            {
              kind: 'unlockLocation',
              location: shardHollow.name,
            },
            {
              kind: 'flag',
              flag: shardHollowFound,
              value: '1',
              global: true,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The force of it drives you back and you get clear before the last orbiting stone closes.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};
