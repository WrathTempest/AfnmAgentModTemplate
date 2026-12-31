import { GameLocation } from '../../../types/location';
import { mountainviewPassName, northernRoadName } from '../locationNames';
import { northernRoad } from './northernRoad';

import icon from '../../../assets/locations/icon/mountainviewPass.png';
import bg from '../../../assets/locations/bg/mountainviewPass.png';
import { awakenedBoulder } from '../../monsters/qiCondensation/awakenedBoulder';
import { keshu } from '../../monsters/qiCondensation/keshu';
import {
  awakenedBoulderCulling,
  keshuCulling,
} from '../../quests/qiCondensationLocations/mountainPassMissions';
import { curator } from '../../characters/curator';
import { alpha } from '../../../util/alphaBuff';
import { getNumericReward } from '../../../util/getNumericReward';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import { layeredRampartAltar } from '../coreFormation/layeredRampartAltar';
import { stillwaterAltar } from '../coreFormation/stillwaterAltar';
import { bronzeBellAltar } from '../coreFormation/bronzeBellAltar';
const exploreWarning = 'mountainviewPassExploreWarning';

export const mountainviewPass: GameLocation = {
  name: mountainviewPassName,
  battleArena: 'highlandSlate',
  description:
    'A tight pass between the Sixth and Seventh mountains of the sect. Intricate formations keep the more powerful spirit beasts from the mountains from attacking the travellers on the road winding through it, but weaker beasts still roam the area, assaulting unwary travellers.',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'North',
  ambience: 'Wind',
  size: 'small',
  position: { x: -338, y: 15 },
  unlocks: [
    {
      location: northernRoad,
      distance: 12,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'Finally, the tight confines of the mountains falls away, replaced by great plains that stretch out as far as the eye can see. Cutting straight through the middle of the rolling grasslands is the great northern road, a stark brown line that stretches off into the distance, seemingly without end.',
        },
        {
          kind: 'unlockLocation',
          location: northernRoadName,
        },
      ],

      waypoints: [
        { x: -442, y: -15 },
        { x: -382, y: -67 },
        { x: -338, y: -101 },
        { x: -349, y: -145 },
        { x: -225, y: -223 },
        { x: -192, y: -349 },
        { x: -278, y: -477 },
      ],
    },
    {
      location: layeredRampartAltar,
      distance: 20,
      condition: secretAltarMapStudied,

      waypoints: [
        { x: -496, y: -33 },
        { x: -635, y: 131 },
        { x: -1088, y: 450 },
      ],
    },
    {
      location: stillwaterAltar,
      distance: 20,
      condition: secretAltarMapStudied,

      waypoints: [
        { x: -496, y: -31 },
        { x: -635, y: 132 },
        { x: -1089, y: 450 },
      ],
    },
    {
      location: bronzeBellAltar,
      distance: 20,
      condition: secretAltarMapStudied,
      waypoints: [
        { x: -496, y: -31 },
        { x: -635, y: 131 },
        { x: -1089, y: 450 },
      ],
    },
  ],
  missions: [
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: awakenedBoulderCulling.name,
      condition: '1',
    },
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: keshuCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: awakenedBoulder,
      intro: [
        {
          kind: 'text',
          text: 'As you are gliding along the road through the pass, a cracking rumble sounds from beside the road. Then, what you thought was once merely a boulder springs from the earth, a wash of qi pulsing from it, and launches itself toward you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: keshu,
      intro: [
        {
          kind: 'text',
          text: 'A strange chittering sounds from the cliff above and ahead of you, before something hard slams down beside the road. A boulder that twists and opens, to reveal a furred face hidden within. Before you can react, it launches itself towards you, spittle flying from its razor teeth.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'mountainViewPassAwakenedBoulderEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'Dust falls from the cliff face above, a fine scatter, then larger pieces, drawing your eye upward to where an Awakened Boulder has wedged itself into a fissure high on the wall and is working it wider, prying the rock apart with steady, deliberate force. Two more occupy positions below it. They have been at this for a while.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Flee before being buried',
              children: [
                {
                  kind: 'text',
                  text: 'You sprint for the open end of the pass. A section of cliff comes down behind you, dust blooming across the road.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Stop the collapse',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(awakenedBoulder), alpha(awakenedBoulder), alpha(awakenedBoulder)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts still. The rockslide stops. When the dust clears, you find what came loose. Materials scattered across the road, natural spirit stones infused with the qi of the mountain. You collect them before the wind can carry them off.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1800, 'qiCondensation', 'Early'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Rock and beast together are too much. You retreat ahead of the collapse, out into the open before the pass closes.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  explorationEvent: [
    {
      event: [
        {
          kind: 'text',
          text: 'As you approach the winding road leading north through the mountains encircling the sect, a voice stops you in your tracks.',
        },
        {
          kind: 'speech',
          character: curator.name,
          pose: 'serious',
          text: `"I would advise caution when travelling in that direction, young disciple. The path north is fraught with dangers that you are much too inexperienced to handle." An elderly sect member says, his voice wet and raspy like riverbed gravel. "Seek strength to the east, where the beasts are less fierce."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What lies to the north?"`,
              children: [
                {
                  kind: 'speech',
                  character: curator.name,
                  pose: 'serious',
                  text: `"Nobles, other sects, power, and death. You will discover it all, in time. For now, patience will be your greatest virtue."`,
                },
              ],
            },
            {
              text: `"Thank you for the advice, elder."`,
              children: [
                {
                  kind: 'speech',
                  character: curator.name,
                  pose: 'weary',
                  text: `"Bah, I am no elder. Such honours are held for those who strive to climb the ladder of ascension. I am perfectly content with my current strength. You too will find that patience will be your greatest virtue."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: curator.name,
          text: `"Once you have attained the <rlm>Qi Condensation</rlm> realm, then return. Only then will you have the strength to face what lies beyond."`,
        },
        {
          kind: 'flag',
          flag: exploreWarning,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: 'With that, he turns and strides off, leaving you standing alone with only the whispering wind as a companion.',
        },
      ],
      rarity: 'mundane',
      condition: `realm < 3 && ${exploreWarning} == 0`,
    },
  ],
};
