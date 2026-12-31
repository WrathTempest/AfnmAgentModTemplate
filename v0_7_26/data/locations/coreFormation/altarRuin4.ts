import mechanizedRuinEmblemIcon from '../../../assets/ui/location/buildings/mechanized-ruin.png';
import altarRuin4SceneImage from '../../../assets/locations/isometric/altarRuin4.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/altarRuin4.png';
import bg from '../../../assets/locations/bg/altarRuin4.png';
import { azuriteAutomaton } from '../../monsters/coreFormation/azuriteAutomaton';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { bladeBall } from '../../monsters/coreFormation/bladeBall';

import altarBuffIcon from '../../../assets/altar/meditativeShattering.png';
import { mechanizedRuinsName } from '../locationNames';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import { azuriteRuinAltarUnlocked } from '../../flags/eventFlags';

const mechanismCollapseChallengePassed = 'azuriteRuinMechanismCollapseChallengePassed';
const mechanismCollapseChallenge: EventStep[] = [
  {
    kind: 'text',
    text: 'You enter the ruin and are greeted by the sound of clanging metal and grinding gears. The once-grand machinery that protected the altar has long since collapsed. Massive cogs and shattered metal puppets lie scattered, their qi reservoirs spent, leaving the ruin in disarray. However, a faint glow from the deeper chambers suggests that parts of the mechanism still hum with life.',
  },
  {
    kind: 'text',
    text: "Still, the ravages of long eons have taken their toll, and the path forward is blocked by the collapsed machinery. You will need to find a way through to reach the altar at the ruin's heart.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Attempt to sense a safe path through the wreckage',
        condition: {
          kind: 'physicalStatistic',
          stat: 'meridians',
          amount: 14,
        },
        children: [
          {
            kind: 'text',
            text: 'Pushing your qi senses outward, you feel the flow of energy through the machinery. Here, a twisted gear. There, a collapsed support. With slow, careful movements, you activate the right mechanisms and bit-by-bit open a path through the debris.',
          },
        ],
      },
      {
        text: 'Use qi to force the debris aside',
        condition: {
          kind: 'physicalStatistic',
          stat: 'dantian',
          amount: 14,
        },
        children: [
          {
            kind: 'text',
            text: 'There is nothing that cannot be solved with the right application of force. Gathering your qi, you slam it out against the wreckage, a working of pure qi-control of the most rawest form. The power bends metal and shatters stone as you push the stream on and on, until you have cleared a path through the debris.',
          },
        ],
      },
      {
        text: 'Try to squeeze through a narrow gap in the wreckage',
        children: [
          {
            kind: 'text',
            text: 'Analysing the machinery, you can see no option but to squeeze through. You take a deep breath and begin to worm your way through the wreckage, feeling the metal scrape against your skin as you push forward. It is a tight fit, but step by step to push on.',
          },
          {
            kind: 'text',
            text: 'Then, something shifts. With a groan of tortured metal, a gear twists. Slightly, but it is enough to send a shard of metal tearing a deep gash into your arm. You yell and scramble on, before the ruin can shift more and crush you entirely.',
          },
          {
            kind: 'changeHp',
            amount: '-(maxhp/3)',
          },
          {
            kind: 'text',
            text: 'Bloodied but alive, you finally pull yourself free on the other side, the debris settling back into place behind you.',
          },
        ],
      },
    ],
  },
];

const puppetChallengePassed = 'azuriteRuinPuppetChallengePassed';
const puppetChallenge: EventStep[] = [
  {
    kind: 'text',
    text: "All is not silent in the depths. Clacking sounds through the stale air as metal puppets jerkily march up and down the corridor, their rusted blades glinting in the dim light. Some remnant of the ruin's defences, presumably, still active after all these years. You will not be able to pass freely.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Disrupt their workings',
        condition: {
          kind: 'socialStatistic',
          stat: 'craftskill',
          amount: 250,
        },
        children: [
          {
            kind: 'text',
            text: 'You carefully study the puppets movements. They are well crafted, elegant and do not waste even a scrap of qi. Likely the reason they have managed to keep functioning for so long. However, they have not completely escaped the ravages of time. Here and there you spot exposed fragments of the formations that empower them. Formations that you know you can disrupt.',
          },
          {
            kind: 'text',
            text: 'With a few quick movements, you reach out and unleash flashes of qi. One, two, three, and the puppets jerk and shudder, before collapsing to the ground.',
          },
        ],
      },
      {
        text: 'Attack',
        children: [
          {
            kind: 'combat',
            enemies: [azuriteAutomaton],
            numEnemies: 3,
            victory: [
              {
                kind: 'text',
                text: 'After a fierce battle, the puppets collapse into lifeless heaps. Their qi cores flicker one last time before fading completely. You feel almost sad to destroy such well-crafted creations, but the path deeper into the ruin is now clear.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The puppets overwhelm you with their relentless attacks, forcing you to retreat from the ruin to recover.',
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
];

const dancingWeaponChallengePassed = 'azuriteRuinDancingWeaponChallengePassed';
const dancingWeaponChallenge: EventStep[] = [
  {
    kind: 'text',
    text: `Finally, you reach the inner chamber of the ruin. Here is where all the machinery and devices that riddle the ancient construction culminate. Long tubes of faintly-glowing energy dangle from the walls, snaking across the ground to feed into a large altar at the room's center. Above it, however, floats a spinning ball of blades, seemingly held aloft by nothing but the power of the ruin itself. Dancing weapons, once meant to protect the altar, now turned against any intruder.

    That means you.`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Command them to stop',
        condition: {
          kind: 'affinity',
          element: 'weapon',
          amount: maxRealmAffinity['coreFormation'],
        },
        children: [
          {
            kind: 'text',
            text: "These weapons were made by the Azurite Empire long ago, maybe even by Te Jinshu himself. Yet they are weapons, bound to the will of the wielder. A will that you now command, to the best of your realm's abilities. And these weapons will <i>obey</i>.",
          },
          {
            kind: 'text',
            text: 'Reaching a hand out, you command the Dancing Weapon to <i>STOP</i>. And, to your surprise, they do. The spinning blades slow, then stop entirely, and the weapons fall to the ground with a clatter. And with that, the altar is yours.',
          },
        ],
      },
      {
        text: 'Fight the dancing weapons',
        children: [
          {
            kind: 'combat',
            enemies: [bladeBall],
            victory: [
              {
                kind: 'text',
                text: 'With precise strikes, you shatter the dancing weapons one by one. Their pieces fall to the ground, and the once-imposing display of power is reduced to scattered metal fragments. And with that, the altar is yours.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The weapons fluid movements are too much for you to handle, and after a series of stinging blows, you are forced to retreat.',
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
];

export const altarRuin4: GameLocation = {
  locationArt: altarRuin4SceneImage,
  name: mechanizedRuinsName,
  battleArena: 'furnaceHall',
  description:
    'A towering ruin of metal and machinery. This ruin was once a grand mechanism that protected a precious compression altar. Now, the machinery lies in ruins, its power spent, but the energy of the altar still calls to you.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'WindsweptRuins',
  size: 'small',
  position: { x: -3, y: -19 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: azuriteRuinAltarUnlocked,
      buff: {
        name: 'Meditative Shattering',
        icon: altarBuffIcon,
        canStack: true,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Shattered',
              icon: altarBuffIcon,
              canStack: true,
              stats: {
                weakness: {
                  value: 3,
                  stat: undefined,
                  scaling: 'stacks',
                },
                vulnerability: {
                  value: 10,
                  stat: undefined,
                  scaling: 'stacks',
                },
              },
              stacks: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      breakthroughReward: {
        craftingStats: {
          maxpool: { value: 30, stat: undefined },
        },
      },
    
      position: { x: 0.431987691081017, y: 0.6576284089382471 },
},
    {
      kind: 'custom',
      name: 'Mechanized Ruin',
      icon: mechanizedRuinEmblemIcon,
      condition: `${azuriteRuinAltarUnlocked} == 0`,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${mechanismCollapseChallengePassed} == 0`,
              children: [
                ...mechanismCollapseChallenge,
                {
                  kind: 'flag',
                  flag: mechanismCollapseChallengePassed,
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
              condition: `${puppetChallengePassed} == 0`,
              children: [
                ...puppetChallenge,
                {
                  kind: 'flag',
                  flag: puppetChallengePassed,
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
              condition: `${dancingWeaponChallengePassed} == 0`,
              children: [
                ...dancingWeaponChallenge,
                {
                  kind: 'flag',
                  flag: dancingWeaponChallengePassed,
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
          flag: azuriteRuinAltarUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'azuriteRuinCompleted',
        },
        {
          kind: 'unlockAltar',
        },
      ],
    
      position: { x: 0.5816488968069071, y: 0.459876404997537 },
},
  ],
};

export const altarRuin4UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'Towering machinery juts from the sand, its once-shining surfaces now rusted and broken. A ruin of what was evidently once a grand mechanism. Yet, despite the ravages of the eons, a power still thrums in its depths, an energy that calls you forward.',
  },
  {
    kind: 'unlockLocation',
    location: altarRuin4.name,
  },
];
