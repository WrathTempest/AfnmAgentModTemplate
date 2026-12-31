import beastFilledRuinEmblemIcon from '../../../assets/ui/location/buildings/beast-filled-ruin.png';
import altarRuin3SceneImage from '../../../assets/locations/isometric/altarRuin3.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/altarRuin3.png';
import bg from '../../../assets/locations/bg/altarRuin3.png';
import { alphaPlus } from '../../../util/alphaBuff';
import { shashe } from '../../monsters/coreFormation/shashe';
import { zhiyan } from '../../monsters/coreFormation/zhiyan';

import altarBuffIcon from '../../../assets/altar/meditativeDisruption.png';
import { beastFilledRuinsName } from '../locationNames';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import { beastRuinsAltarUnlocked } from '../../flags/eventFlags';

const outerFightChallengePassed = 'beastRuinOuterFightChallengePassed';
const outerFightChallenge: EventStep[] = [
  {
    kind: 'text',
    text: "As you approach the ruin you see several Shashe, basking in the sun. Their bodies are swollen, more powerful than most of their kind. And it isn't hard to tell why. From within the ruins you can sense a rhythmically pulsing qi, a natural treasure with a rare power that calls to something within. To claim it, however, you will need to face the beasts guarding it.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Face the beasts in combat',
        children: [
          {
            kind: 'combat',
            enemies: [alphaPlus(shashe)],
            numEnemies: 3,
            victory: [
              {
                kind: 'text',
                text: 'After a grueling battle, the last of the beasts collapses into the sand. The path to the ruins is now clear, the entrance looming ahead as the corpses of the creatures lie motionless around you.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The beasts are too powerful, and their relentless assault forces you to retreat. Bloodied and beaten, you are driven back from the ruins to tend to your wounds.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        text: 'Leave the area for now',
        children: [
          {
            kind: 'text',
            text: 'Deciding the risk is too high, you turn away from the ruin and leave, planning to return when you are better prepared.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

const innerSanctumFightPassed = 'beastRuinInnerSanctumFightPassed';
const innerSanctumFight: EventStep[] = [
  {
    kind: 'text',
    text: 'The inner chamber of the ruin is vast, its walls lined with crumbling statues of ancient warriors. You spot engravings of flowers, trees, and fungi lining the walls, all culminating in a wide altar at the far end of the room, the epicentre of all the power flowing through these walls. The altar is surrounded by a pulsing, golden light, a light being consumed by the shimmering mirage-beast standing before it.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Engage the guardian in combat',
        children: [
          {
            kind: 'combat',
            enemies: [alphaPlus(zhiyan)],
            numEnemies: 1,
            victory: [
              {
                kind: 'text',
                text: 'With a final, powerful strike, the guardian falls, its sleek form crashing to the ground. The room grows silent as the power of the ruin acknowledges your strength, and the altar is now yours for the taking.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The guardian's strength is overwhelming. With each blow, you are driven back until you are forced to flee from the ruin, your body aching from the intense battle.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        text: 'Leave the guardian for now',
        children: [
          {
            kind: 'text',
            text: "You decide that the guardian's power is too great to challenge at the moment and retreat from the inner sanctum, vowing to return when you are stronger.",
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

export const altarRuin3: GameLocation = {
  locationArt: altarRuin3SceneImage,
  name: beastFilledRuinsName,
  battleArena: 'ruinedMasonry',
  description:
    'This ancient ruin, buried in the heart of the wasteland, is now the lair of a swarm of spirit beasts, each one swollen and empowered by the potent qi residing within.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Wind',
  size: 'small',
  position: { x: -83, y: -136 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: beastRuinsAltarUnlocked,
      buff: {
        name: 'Meditative Disruption',
        icon: altarBuffIcon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Disrupted',
              icon: altarBuffIcon,
              canStack: true,
              stats: {
                barrierMitigation: {
                  value: -7,
                  stat: undefined,
                  scaling: 'stacks',
                },
              },
              onRoundEffects: [
                {
                  kind: 'negate',
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          barrierMitigation: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.3201217436804664, y: 0.7278447001925574 },
},
    {
      kind: 'custom',
      name: 'Beast-Filled Ruin',
      icon: beastFilledRuinEmblemIcon,
      condition: `${beastRuinsAltarUnlocked} == 0`,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${outerFightChallengePassed} == 0`,
              children: [
                ...outerFightChallenge,
                {
                  kind: 'flag',
                  flag: outerFightChallengePassed,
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
              condition: `${innerSanctumFightPassed} == 0`,
              children: [
                ...innerSanctumFight,
                {
                  kind: 'flag',
                  flag: innerSanctumFightPassed,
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
          flag: beastRuinsAltarUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'beastRuinsCompleted',
        },
        {
          kind: 'unlockAltar',
        },
      ],
    
      position: { x: 0.5747113508664828, y: 0.4598764049975371 },
},
  ],
};

export const altarRuin3UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'Deep within the wasteland, you come across a ruin half-buried in sand. Yet, it is not the lifeless place you would expect from a place this remote. You catch glimpses of things moving within. Beasts have evidently made this place their home.',
  },
  {
    kind: 'unlockLocation',
    location: altarRuin3.name,
  },
];
