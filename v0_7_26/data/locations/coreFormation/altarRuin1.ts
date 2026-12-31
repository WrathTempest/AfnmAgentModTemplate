import buzzingRuinsEmblemIcon from '../../../assets/ui/location/buildings/buzzing-ruins.png';
import altarRuin1SceneImage from '../../../assets/locations/isometric/altarRuin1.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/altarRuin1.png';
import bg from '../../../assets/locations/bg/altarRuin1.png';
import { buzzingRuinsName } from '../locationNames';
import { stoneBee } from '../../monsters/coreFormation/stoneBee';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';

import altarBuffIcon from '../../../assets/altar/meditativeVolley.png';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import { buzzingRuinsAltarUnlocked } from '../../flags/eventFlags';

// Stat check challenge
const doorChallengePassed = 'buzzingRuinsDoorChallengePassed';
const doorChallenge: EventStep[] = [
  {
    kind: 'text',
    text: 'Walking between the eroded remnants of the once-majestic structure, you find yourself standing before a large stone door. Half-opened and buried in sand, it seems to beckon you closer. The door has been carved with glowing sigils that pulse rhythmically, their faint light casting strange shadows across the ground.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Investigate the door',
        children: [],
      },
    ],
  },
  {
    kind: 'text',
    text: 'The stone door hums with a low, steady vibration. The hum rises through your palm when you press it flat against the stone, climbing your arm and settling behind your sternum. There are faint scratches near the base of the door, as if someone, or <i>something</i>, tried to force their way in.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Attempt to push the door open',
        condition: {
          kind: 'physicalStatistic',
          stat: 'muscles',
          amount: 14,
        },
        children: [
          {
            kind: 'text',
            text: 'With a grunt of effort, you push against the heavy stone door. Slowly, it begins to shift, grinding against the floor as it opens wider. A gust of stale air escapes from within, carrying the scent of old dust and something sweet, like flowers that have long since withered and died.',
          },
        ],
      },
      {
        text: 'Examine the sigils closely',
        condition: {
          kind: 'physicalStatistic',
          stat: 'eyes',
          amount: 14,
        },
        children: [
          {
            kind: 'text',
            text: 'Studying the sigils, you can sense a pattern in the way they flicker. Each surge comes in time with the qi of the world around you, and each surge is accompanied with a sudden drop as the ruin pulls that qi <i>below</i>. You also, however, sense that at the very center of the door is what seems to be a resonance slot, hidden in the design of the sigils. Once, it may have taken an unlocking device, but you feel you can replicate it just fine with your own qi.',
          },
          {
            kind: 'text',
            text: 'Focusing your qi, you extend it toward the glowing sigils. They pulse brighter in response, and you can feel a connection forming between the door and the energy within you. Slowly, the door grinds open with a low rumble, revealing the dark interior of the ruin. A gust of stale air escapes from within, carrying the scent of old dust and something sweet, like flowers that have long since withered and died.',
          },
        ],
      },
      {
        text: 'Look for another way in',
        children: [
          {
            kind: 'text',
            text: 'Looking around, something catches your eye. Long scratches, like those on the door, lead around the side of the ruin wall and to a sheltered alcove below a collapsed section. Just beyond the alcove, a crack splits the wall from floor to lintel, wide enough to squeeze through.',
          },
          {
            kind: 'text',
            text: "As you approach, however, you feel a strange tug on your qi. The ruin itself seems to be dragging all the energy around it into its depths, an irresistible attraction that seems especially strong near the crevice. Then, the source becomes apparent. Small wires jut from the broken stone, each pulsing with minute sigils that seem to resonate with the door's own. Passing through here will be dangerous, but you feel you can manage it if you're careful.",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Squeeze through the crevice',
                children: [
                  {
                    kind: 'text',
                    text: 'With care, you squeeze into the crevice, gritting your teeth as the pulse of the ruins pulls against you in sickening waves. You manage to get a leg through, then an arm.',
                  },
                  {
                    kind: 'text',
                    text: 'The ruins pulse harder than the rest, the force of it pitching you forward a half-step. Your hand shoots out to catch yourself, and you feel a wire brush your wrist.',
                  },
                  {
                    kind: 'text',
                    text: "Pain spikes through your wrist and up your arm, a searing heat that reaches your chest in a breath. You can feel your qi being ripped from you, drawn into the ruin's depths. You pull back hard, but the wire holds, its surface burning hot against your skin.",
                  },
                  {
                    kind: 'qi',
                    amount: '-qi',
                  },
                  {
                    kind: 'changeHp',
                    amount: '-(maxhp/3)',
                  },
                  {
                    kind: 'text',
                    text: 'With a strangled yell, you throw yourself the rest of the way through the crevice, tumbling to the ground in the darkness within. Your desperate roll is halted as you slam into a massive scaled form.',
                  },
                  {
                    kind: 'text',
                    text: "Immediately, you spring back to your feet, ready to fight, only to find your foe to be nothing more than a corpse. The body of a Shashe, long dead and half-rotted, lies before you, its scales still gleaming in the dim light. Wires riddle its body, embedded in a thousand places, evidently the result of the beast smashing its way through the ruin's defences. A fate that would have been yours, if you'd attempted a similar feat.",
                  },
                ],
              },
              {
                text: 'Leave the crevice for now',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide the risk of passing through the crevice is too high, and leave the ruin.',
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
];

// craft skill challenge
const arrayChallengePassed = 'buzzingRuinsArrayChallengePassed';
const arrayChallenge: EventStep[] = [
  {
    kind: 'text',
    text: 'As you pass deeper into the ruin the air begins to thrum with instability. Glowing lines criss-cross the floor, forming arrays that pulse with erratic energy. Your qi stirs within you, pulled in unpredictable directions, threatening to send you tumbling to the floor with each step.',
  },
  {
    kind: 'text',
    text: 'Then, you find yourself entering a wide chamber. The path forward is blocked by floating debris, flickering discharges of qi arcing between them and the array inscribed on the floor. The air is thick with the scent of ozone, and the sound of crackling energy fills your ears. On the far side of the chamber the path continues, but the way is blocked by the unstable arrays.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Attempt to disable the array by manipulating the formations',
        children: [
          {
            kind: 'text',
            text: 'You cautiously kneel beside one of the glowing lines. With care, you trace a hand over the array, feeling out its patterns and whorls. Time has twisted it from its original purpose of moving qi to some point deeper within the ruins, but you can still sense the underlying structure. With a deep breath, you begin to manipulate the array, coaxing the energy to flow in a different direction.',
          },
          {
            kind: 'formationPuzzle',
            flagPrefix: 'altarRuin1Formation',
            displayName: 'Energy Array',
            layout: `
  .  . a2 . a5  .
  a2 . .  . .   a2
  a2 . G  . H:> .
  .  . .  . .   .
  .  . s3 . .   .
`,
            pool: {
              nodes: [
                { nodeId: 'addOne', count: 1 },
                { nodeId: 'splitTwo', count: 3 },
                { nodeId: 'forkLeft', count: 3 },
                { nodeId: 'forkRight', count: 3 },
                { nodeId: 'turnLeft', count: 3 },
                { nodeId: 'turnRight', count: 3 },
              ],
              glyphs: [],
            },
            winCondition: [{ glyph: 'a2', minActivated: 4 }],
            success: [
              {
                kind: 'text',
                text: 'With a deft final twist, you complete the array. Instantly, the chamber stills, the debris slowly descending. The path forward is clear.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: "The array resists your efforts, the energy within it surging against your control. You feel your qi waver, then falter, as the array pushes back. The debris in the chamber begins to shift, drawn toward the arrays, and you realize you've made a mistake. The path forward is still blocked, and the arrays are now more unstable than before. You won't be able to try again until they settle.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        text: 'Force your way through',
        children: [
          {
            kind: 'text',
            text: 'Stepping forward, you brace yourself against the energy surges. With a shout, you push through the arrays, feeling the energy crackle and spark against your skin. For a moment, you think you might make it, but then a surge of energy catches you off guard. You stumble, and the arrays react, sending a surge of energy through your body.',
          },
          {
            kind: 'changeHp',
            amount: '-(maxhp/3)',
          },
          {
            kind: 'text',
            text: 'With a cry of pain, you fall to the ground, the energy surges overwhelming your senses. Then something heavy strikes you, sending you sprawling back to the entrance of the chamber. Evidently, you will not be able to overcome the arrays by force alone.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

// fight or item challenge
const nestChallengePassed = 'buzzingRuinsNestChallengePassed';
const nestChallenge: EventStep[] = [
  {
    kind: 'text',
    text: "The hum of the ruins grows louder as you descend into a chamber thick with vines and creeping roots. At its center stands a massive machine, pulsating with energy. Around it, however, hangs a huge honeycomb construction. Bees the size of your fist fill the air with the strange buzzing sound you've heard for your entire delve down, their bodies seemingly made of stone and gold and animated with shimmering qi. At the base of the machine stands a formation-ringed altar, wide enough for a cultivator to sit cross-legged. The surrounding energies stir and begin to harmonize with those within you the moment your eyes find it.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Distract the bees with an offering of qi',
        condition: {
          kind: 'item',
          item: {
            name: condensedQiElixirMap.coreFormation.name,
          },
          amount: 6,
        },
        children: [
          {
            kind: 'text',
            text: 'Placing the elixirs on the ground, you step back and watch as the bees swarm around them. The elixirs glow with a faint light, and the bees seem to be drawn to them, their buzzing growing louder and more excited. Slowly, they begin to feed, their bodies pulsing with the energy they draw from the pure qi within.',
          },
          {
            kind: 'removeItem',
            item: {
              name: condensedQiElixirMap.coreFormation.name,
            },
            amount: '6',
          },
          {
            kind: 'text',
            text: 'You take a step forward. The swarm stays locked on the elixirs, every bee feeding with its back to you. You make your way to the altar, the hum of the bees fading as you sit cross-legged upon it.',
          },
        ],
      },
      {
        text: 'Attack the spirit bees to drive them away',
        children: [
          {
            kind: 'text',
            text: 'With a surge of qi, you launch an attack into the heart of the hive. The bees scatter in confusion for a moment, but then the buzzing turns furious. Like a wave of grey and gold, they swarm toward you, stingers bared.',
          },
          {
            kind: 'combat',
            enemies: [stoneBee],
            numEnemies: 8,
            victory: [
              {
                kind: 'text',
                text: 'With a final burst of energy, you drive the last of the spirit bees from the chamber. The hum of their wings fades, leaving only the echo of your own breath in the silence. With the chamber cleared, you make your way to the altar, the hum of the bees fading as you sit cross-legged upon it.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The spirit bees swarm around you, their stingers finding purchase in your flesh. You fight back, but their numbers are overwhelming. Covering your face from the relentless assault, you turn and flee.',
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

export const altarRuin1: GameLocation = {
  locationArt: altarRuin1SceneImage,
  name: buzzingRuinsName,
  battleArena: 'oasisClay',
  description:
    'In the shifting sands, a faint outline of the once-majestic structure still lingers, but the stone pathways now disappear beneath waves of dune, half-swallowed by time itself. A large stone door lies at the heart of the ruin, glowing faintly with ancient sigils that pulse in rhythm with the distant buzzing. The buzzing does not stop, day or night, and rises from somewhere below ground.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Crypt',
  size: 'small',
  position: { x: 29, y: 86 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: buzzingRuinsAltarUnlocked,
      buff: {
        name: 'Meditative Volley',
        icon: altarBuffIcon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.25,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        craftingStats: {
          intensity: {
            value: 0.15,
            stat: 'intensity',
          },
        },
      },
    
      position: { x: 0.3899672343553391, y: 0.7619312465481469 },
},
    {
      kind: 'custom',
      name: 'Buzzing Ruins',
      icon: buzzingRuinsEmblemIcon,
      condition: `${buzzingRuinsAltarUnlocked} == 0`,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${doorChallengePassed} == 0`,
              children: [
                ...doorChallenge,
                {
                  kind: 'flag',
                  flag: doorChallengePassed,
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
              condition: `${arrayChallengePassed} == 0`,
              children: [
                ...arrayChallenge,
                {
                  kind: 'flag',
                  flag: arrayChallengePassed,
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
              condition: `${nestChallengePassed} == 0`,
              children: [
                ...nestChallenge,
                {
                  kind: 'flag',
                  flag: nestChallengePassed,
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
          flag: buzzingRuinsAltarUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'buzzingRuinsCompleted',
        },
        {
          kind: 'unlockAltar',
        },
      ],
    
      position: { x: 0.5882661118516949, y: 0.3778911229531442 },
},
  ],
};

export const altarRuin1UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'The wind howls across the endless expanse of the desert, carrying with it coarse sand that stings your face and fills your mouth. Ahead, half-buried in the dunes, you can make out the faint silhouette of the ruin. Time has eroded its once-mighty stone walls down to ragged stumps and scattered blocks half-buried in the sand. Ancient sigils carved into the stone pulse faintly, their light flickering in time with a strange, low hum that echoes through the air.',
  },
  {
    kind: 'unlockLocation',
    location: altarRuin1.name,
  },
];
