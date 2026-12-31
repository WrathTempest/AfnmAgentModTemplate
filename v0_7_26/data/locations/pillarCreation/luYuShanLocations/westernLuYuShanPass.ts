import { GameLocation } from '../../../../types';
import { luYuShanWest1 } from './luYuShanWest1';
import { luYuShanCenter1 } from './luYuShanCenter1';
import { luYuShanWestUpper } from './luYuShanWestUpper';
import { luYuShanWest2 } from './luYuShanWest2';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanPass.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanPass.png';
import { chenGuo } from '../../../monsters/pillarCreation/chenGuo';
import { fenglai } from '../../../monsters/pillarCreation/fenglai';
import { luYuShanWest1Discovered } from '../../../quests/questFlags';
import { luYuShanWestUpperPassName, westernLuYuShanPassName } from '../../locationNames';
import { luYuShanVitalityWardEncounter } from '../../../events/luYuShanVitalityWardEncounter';

export const westernLuYuShanPass: GameLocation = {
  name: westernLuYuShanPassName,
  battleArena: 'ashPass',
  description:
    'Once a vibrant and flourishing mountain range, now desolate, barren, and empty. This pass leads out of the harsh wastes, into the dangerous northern expanse of the world.',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'Rain',
  position: { x: -1485, y: -5737 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `You spot the pass forking ahead, growing wider as you approach. One leads further west, the other east and to the tallest peak in the region.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWestUpperPassName,
        },
      ],
      location: luYuShanWestUpper,
      distance: 30,
      exploration: 1,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Heading east off the path, you make your way into a deep valley, with countless caves surrounding you.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanCenter1.name,
        },
      ],
      location: luYuShanCenter1,
      distance: 60,
      exploration: 2,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Straying from the pass you forge your way into the unmarked and unguided mountain range. Shortly ahead you notice a plateau standing slightly higher, it would prove excellent for a sight over the surroundings.`,
        },
        {
          kind: 'flag',
          flag: luYuShanWest1Discovered,
          value: '1',
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWest1.name,
        },
      ],
      location: luYuShanWest1,
      distance: 60,
      exploration: 3,
    },
    {
      event: [
        {
          kind: 'text',
          text: `As you explore around the fringes of the pass you find a naturally formed valley that you follow, seeing it lead deeper into the mountain range.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWest2.name,
        },
      ],
      location: luYuShanWest2,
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
