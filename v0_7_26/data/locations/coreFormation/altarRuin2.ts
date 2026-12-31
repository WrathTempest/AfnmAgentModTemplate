import collapsedRuinEmblemIcon from '../../../assets/ui/location/buildings/collapsed-ruin.png';
import altarRuin2SceneImage from '../../../assets/locations/isometric/altarRuin2.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/altarRuin2.png';
import bg from '../../../assets/locations/bg/altarRuin2.png';
import { getBreakthroughQi } from '../../../util/getMaxQi';

import altarBuffIcon from '../../../assets/altar/meditativePrecision.png';
import { collapsedRuinsName } from '../locationNames';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import { qiPoolRuinsAltarUnlocked } from '../../flags/eventFlags';

const qiPoolChallengePassed = 'qiGatheringRuinQiPoolChallengePassed';
const qiPoolChallenge: EventStep[] = [
  {
    kind: 'text',
    text: 'You find yourself standing before a vast crater, overgrown with twisted roots and thick foliage. At its center, a pool of shimmering qi flows like liquid light. The air thrums with raw energy, but the overgrowth seems to have drawn much of it, creating a dangerous imbalance. Thick vines weave through the area, pulsating with qi and blocking your path forward. You will have to overwhelm the vines with your own qi to proceed safely.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Clear the vines with a surge of qi',
        condition: {
          kind: 'qi',
          amount: getBreakthroughQi('coreFormation', 'Middle'),
        },
        children: [
          {
            kind: 'text',
            text: 'Gathering your qi, you reach forward to touch the vines and slam your qi into them.',
          },
          {
            kind: 'qi',
            amount: '-' + getBreakthroughQi('coreFormation', 'Middle'),
          },
          {
            kind: 'text',
            text: 'With a hiss, the vines begin to dissolve, and as they do the qi saturating the air begins to stabilize. The path to the pool is clear, and you can feel the energy of the natural treasure beckoning you forward.',
          },
        ],
      },
      {
        text: 'Leave',
        children: [
          {
            kind: 'text',
            text: 'You decide to save your qi, and return another time.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

const qiSurgeChallengePassed = 'qiGatheringRuinQiSurgeChallengePassed';
const qiSurgeChallenge: EventStep[] = [
  {
    kind: 'text',
    text: 'As you get closer to the qi pool, you can see what remains of the ruin that once housed it. The structure is in shambles, with the pool itself overflowing with raw energy, but at its center you can just about make out a stone altar, barely large enough for a cultivator to sit upon it cross-legged. Something about that altar calls to the energy within you, and you feel a pull to approach it.',
  },
  {
    kind: 'text',
    text: 'Doing so, however, is no easy task. The energy of the pool is unstable, surging and ebbing in unpredictable waves. You can feel the energy threatening to tear at your very being, and you know that you will have to stabilize it before you can reach the altar safely. Even flying swords would be hard-pressed to navigate the turbulent energy, more likely to pitch you violently into the pool than carry you safely across.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Use your own qi to stabilize the pool',
        condition: {
          kind: 'qi',
          amount: getBreakthroughQi('coreFormation', 'Middle'),
        },
        children: [
          {
            kind: 'text',
            text: 'Gathering your qi once more, you reach forward to pour it into the pool. With an experts touch, you guide the flow of energy, smoothing out the surges and creating a stable flow.',
          },
          {
            kind: 'qi',
            amount: '-' + getBreakthroughQi('coreFormation', 'Middle'),
          },
          {
            kind: 'text',
            text: 'Bit by bit, the pool begins to calm, and the energy surges subside. With it, the altar emerges fully from the once-turbulent pool, and you can feel the pull of the natural treasure within.',
          },
        ],
      },
      {
        text: 'Wade into the pool',
        condition: {
          kind: 'physicalStatistic',
          stat: 'flesh',
          amount: 14,
        },
        children: [
          {
            kind: 'text',
            text: 'You decide to brave the unstable energy and wade into the pool. The moment you touch the surface, the energy surges through you, overwhelming your senses and threatening to ruthlessly rip all your energies from you.',
          },
          {
            kind: 'text',
            text: 'Yet, you struggle on, gritting your teeth against the pain as you slowly pass through the pool to the altar at its core. When you finally emerge on the other side, you let out a gasp of relief, feeling the energy of the natural treasure beckoning you forward.',
          },
        ],
      },
      {
        text: 'Fly across the pool',
        children: [
          {
            kind: 'text',
            text: 'You decide to avoid the dangers of the pool entirely and fly to the altar. Yet, halfway across, the energy surges violently and your mount immediately loses buoyancy. You barely have time to yell before you slam into the pool with an almighty splash. Immediately, agony fills you as the turbulent qi slams through your meridians, and threatens to rupture your dantian entirely.',
          },
          {
            kind: 'changeHp',
            amount: '-maxhp',
          },
          {
            kind: 'text',
            text: 'A desperate scramble brings your the rest of the way through the pool, before finally you drag yourself from its burning embrace onto the solid surface of the altar. With a groan, you feel the energy of the natural treasure beckoning you forward.',
          },
        ],
      },
      {
        text: 'Leave and return later',
        children: [
          {
            kind: 'text',
            text: 'You decide to save your qi, and return another time.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

export const altarRuin2: GameLocation = {
  locationArt: altarRuin2SceneImage,
  name: collapsedRuinsName,
  battleArena: 'ruinedMasonry',
  description:
    'In the barren wasteland, this ruin houses a natural qi-gathering pool, long neglected and overflowing with raw energy. The once smooth terrain is now tangled with roots and cracks that pulse with power, creating a dangerous but enticing opportunity for those daring enough to approach.',
  image: bg,
  icon: icon,
  screenEffect: 'chromatic',
  music: 'Crypt',
  ambience: 'Wind',
  size: 'small',
  position: { x: 55, y: 25 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: qiPoolRuinsAltarUnlocked,
      buff: {
        name: 'Meditative Precision',
        icon: altarBuffIcon,
        canStack: true,
        stats: {
          critchance: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
          critmultiplier: {
            value: 30,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          critchance: { value: 3, stat: undefined },
        },
        craftingStats: {
          critchance: { value: 3, stat: undefined },
        },
      },
    
      position: { x: 0.30784132956258486, y: 0.7396136909826401 },
},
    {
      kind: 'custom',
      name: 'Collapsed Ruin',
      icon: collapsedRuinEmblemIcon,
      condition: `${qiPoolRuinsAltarUnlocked} == 0`,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${qiPoolChallengePassed} == 0`,
              children: [
                ...qiPoolChallenge,
                {
                  kind: 'flag',
                  flag: qiPoolChallengePassed,
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${qiSurgeChallengePassed} == 0`,
              children: [
                ...qiSurgeChallenge,
                {
                  kind: 'flag',
                  flag: qiSurgeChallengePassed,
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        ...altarDiscoveryLine,
        {
          kind: 'flag',
          flag: qiPoolRuinsAltarUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'qiPoolRuinsCompleted',
        },
        {
          kind: 'unlockAltar',
        },
      ],
    
      position: { x: 0.5468044900145763, y: 0.5590575134715567 },
},
  ],
};

export const altarRuin2UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'The barren expanse of the wastes drops away, replaced by a crater surrounded by the collapsed remains of ancient walls. The center of what was evidently a grand structure has fallen away, revealing a pool of shimmering qi far down below.',
  },
  {
    kind: 'unlockLocation',
    location: altarRuin2.name,
  },
];
