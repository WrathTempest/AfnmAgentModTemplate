import { GameLocation } from '../../../../types';
import { luYuShanCenter2 } from './luYuShanCenter2';
import { luYuShanEastUpper } from './luYuShanEastUpper';
import { luYuShanEast1 } from './luYuShanEast1';
import { luYuShanEast2 } from './luYuShanEast2';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanPass.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanPass.png';
import { chenGuo } from '../../../monsters/pillarCreation/chenGuo';
import { fenglai } from '../../../monsters/pillarCreation/fenglai';
import { easternLuYuShanPassName, luYuShanEastUpperPassName } from '../../locationNames';
import { luYuShanVitalityWardEncounter } from '../../../events/luYuShanVitalityWardEncounter';

export const easternLuYuShanPass: GameLocation = {
  name: easternLuYuShanPassName,
  battleArena: 'redPass',
  description:
    'Once a vibrant and flourishing mountain range, now desolate, barren, and empty. This pass leads out of the harsh wastes, into the dangerous northern expanse of the world.',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'mist',
  music: 'Valley',
  ambience: 'Wind',
  position: { x: 323, y: -5581 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `You spot the pass forking ahead, growing wider as you approach. One leads down and out the mountain range, the other west leading to the tallest peak in the region.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEastUpperPassName,
        },
      ],
      location: luYuShanEastUpper,
      distance: 30,
      exploration: 1,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Heading west off the path, you make your way into a deep valley, with countless caves surrounding you.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanCenter2.name,
        },
      ],
      location: luYuShanCenter2,
      distance: 60,
      exploration: 2,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Venturing off the beaten path, you head deeper east into the mountain range, following beast markings as you go.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEast1.name,
        },
      ],
      location: luYuShanEast1,
      distance: 80,
      exploration: 3,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Nearly imperceptible to the eye, you find a tiny dugout that you enter. Following it to the end you come to a semi enclosed cave, the mountains above jutting inwards and mostly cover the sky.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEast2.name,
        },
      ],
      location: luYuShanEast2,
      distance: 60,
      exploration: 4,
    },
  ],
  events: [luYuShanVitalityWardEncounter],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: chenGuo,
      intro: [
        {
          kind: 'text',
          text: 'The pass is clearly used nonstop by humans and beasts alike. As you are marveling at the cut stone, a bleating echoes across the stone walls and you see a chenguo preparing to charge.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: fenglai,
      intro: [
        {
          kind: 'text',
          text: 'Steps echoing as you traverse the pass, you pause after noticing rocks falling from above. Perched precariously above, a Fenglai, tensing up preparing to jump at you.',
        },
      ],
    },
  ],
};
