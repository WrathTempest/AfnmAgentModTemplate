import { getPhysicalStatValue } from '../../../util/physicalStatScaling';
import chasmEmblemIcon from '../../../assets/ui/location/buildings/chasm.png';
import shugouChasmSceneImage from '../../../assets/locations/isometric/shugouChasm.jpg';
import { EventStep } from '../../../types/event';
import { CustomBuilding, GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/shugouChasm.png';
import bg from '../../../assets/locations/bg/shugouChasm.png';
import bgDepths from '../../../assets/locations/bg/shugouChasmDepths.png';
import {
  chasmLeviathan,
  chasmLeviathanV,
  chasmLeviathanVI,
} from '../../monsters/coreFormation/chasmLeviathan';
import { chasmGolem, chasmGolemV, chasmGolemVI } from '../../monsters/coreFormation/chasmGolem';
import {
  pressureFiend,
  pressureFiendV,
  pressureFiendVI,
} from '../../monsters/coreFormation/pressureFiend';
import { voidLeviathan } from '../../monsters/lifeFlourishing/voidLeviathan';
import { pressureColossus } from '../../monsters/lifeFlourishing/pressureColossus';
import { abyssalSentinel } from '../../monsters/lifeFlourishing/abyssalSentinel';
import { Realm, realmToTier } from '../../../types/realm';
import { Buff } from '../../../types/buff';
import { getExpectedPower, getScaledStat } from '../../../util/entityUtils';
import {
  compressedZongshiIngot,
  coreZongshiIngot,
  zongshiIngot,
} from '../../items/material/zongshiIngot';
import { resonanceQuartz } from '../../items/material/resonanceQuartz';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
  voidEssenceCrystal,
} from '../../items/material/pressureEssenceCrystal';
import { gravitysilk } from '../../items/material/gravitySilk';
import { Item } from '../../../types/item';
import { infusedPressureCrystal } from '../../items/trophies/infusedPressureCrystal';
import { expectedArtefactPowerPerMeridian, expectedPowerPerMuscle } from '../../../types/stat';
import { shugouChasmName } from '../locationNames';
import {
  chasmAltarComplete,
  chasmAltarQuestStarted,
  chasmHomeQuestComplete,
  chasmHomeQuestStarted,
} from '../../quests/questFlags';
import { getRealmQi } from '../../../util/getMaxQi';
import { shugouChasmSeal } from '../../items/transportSeals/shugouChasmTransportSeal';
import { chasmSanctuary } from '../../quests/coreFormationLocations/chasmSanctuary';

import homeBg from '../../../assets/screens/house/chasmSanctuary.png';
import { EnemyEntity } from '../../../types';
import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { chasmAltar } from '../../quests/coreFormationLocations/chasmAltar';
import iconAsset from '../../../assets/locations/icon/MeditativeFont.png';

export const shugouChasmEntered = 'shugouChasmEntered';
export const chasmTrophyFlag = 'chasmTrophyFlag';

export const shugouChasmNormalDrops: Record<Realm, Item[]> = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [],
  coreFormation: [zongshiIngot, resonanceQuartz],
  pillarCreation: [compressedZongshiIngot],
  lifeFlourishing: [coreZongshiIngot],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};

export const shugouChasmRareDrops: Record<Realm, Item[]> = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [],
  coreFormation: [gravitysilk, pressureEssenceCrystal],
  pillarCreation: [crushingEssenceCrystal],
  lifeFlourishing: [voidEssenceCrystal],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};

export const shugouChasmEnemies: Record<Realm, EnemyEntity[]> = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [],
  coreFormation: [chasmLeviathan, chasmGolem, pressureFiend],
  pillarCreation: [chasmLeviathanV, chasmGolemV, pressureFiendV],
  lifeFlourishing: [
    chasmLeviathanVI,
    chasmGolemVI,
    pressureFiendVI,
    voidLeviathan,
    pressureColossus,
    abyssalSentinel,
  ],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};

export const shugouChasmDepths: GameLocation = {
  name: 'Shugou Chasm Depths',
  battleArena: 'shugouChasm',
  description: '',
  image: bgDepths,
  icon,
  screenEffect: 'chromatic',
  music: 'Mine',
  ambience: 'Space',
  position: {
    x: 0,
    y: 0,
  },
  size: 'small',
  unlocks: [],
};

export const createShugouChasmBuff = (realm: Realm): Buff => {
  const expected = getScaledStat(realm, realm === 'coreFormation' ? 'Early' : 'Late', 1);
  const physicalStats = {
    eyes: expected,
    meridians: expected,
    dantian: expected,
    muscles: expected,
    digestion: expected,
    flesh: expected,
  };
  return {
    name: 'Shugou Chasm',
    icon,
    canStack: true,
    displayCategory: 'affliction',
    stats: {
      vulnerability: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
      },
      power: {
        value:
          -0.035 *
          getScaledStat(
            realm,
            realm === 'coreFormation' ? 'Early' : 'Late',
            expectedPowerPerMuscle,
          ),
        stat: undefined,
        scaling: 'stacks',
      },
      artefactpower: {
        value:
          -0.015 *
          getScaledStat(
            realm,
            realm === 'coreFormation' ? 'Early' : 'Late',
            expectedArtefactPowerPerMeridian,
          ),
        stat: undefined,
        scaling: 'stacks',
      },
      maxbarrier: {
        value:
          getVitalityMultiplier(realm, realm === 'coreFormation' ? 'Early' : 'Late') *
          Math.floor(getPhysicalStatValue('maxbarrier', physicalStats) * -0.015),
        stat: undefined,
        scaling: 'stacks',
      },
    },
    beforeTechniqueEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Overwhelming Pressure',
          icon,
          canStack: true,
          stats: {
            power: {
              value: Math.floor((getExpectedPower(realm, 'Late') * 1.5) / -6),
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
        },
      },
    ],
    stacks: 1,
  };
};

const createChasmBuilding = (realm: Realm, devOnly?: boolean): CustomBuilding => ({
  kind: 'custom',
  name: `Chasm (${realmToTier[realm]})`,
  disabled: 'injured',
  icon: chasmEmblemIcon,
  condition: devOnly ? 'devMode || patreon' : '1',
  eventSteps: [
    { kind: 'startGroup' },
    {
      kind: 'location',
      location: shugouChasmDepths.name,
    },
    {
      kind: 'flag',
      flag: shugouChasmEntered,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'You descend into the Shugou Chasm, the pressure of the qi-laden air pressing down on you like a physical weight. The mist swirls around you, and the ground beneath your feet is slick with condensation. With each step you take, that pressure doubles, and double once more, until you feel like you should be crushed into paste at any moment. Yet, you press on. In this place are treasures beyond imagining, and you will not be deterred.',
    },
    {
      kind: 'flag',
      flag: 'chasmLoops',
      value: '1',
      global: false,
    },
    {
      kind: 'createBuff',
      buff: createShugouChasmBuff(realm),
      amount: '1',
    },
    {
      kind: 'text',
      text: `<b><gold>Depth</gold></b>: {chasmLoops}`,
    },
    {
      kind: 'passTime',
      days: '3',
    },
    {
      kind: 'text',
      text: 'Yet, you are not the only being down here. A roar heralds the arrival of a pack of stunted, squat beasts, chasm beasts out for the blood of the intruder in their domain. You ready yourself to fight, but the pressure of this place makes even the simplest of movements a herculean task. This battle will be a true test of your strength and skill.',
    },
    {
      kind: 'label',
      label: 'precombat',
    },
    { kind: 'endGroup' },
    {
      kind: 'combat',
      enemies: shugouChasmEnemies[realm],
      numEnemies: 3,
      victory: [
        {
          kind: 'text',
          text: 'The last of the beasts fall, and the mist of the chasm grows still. You catch your breath, the pressure of the chasm not lessening, but feeling briefly more manageable. You take the moment to set about gathering what materials you can find.',
        },
        {
          kind: 'dropItem',
          items: [...shugouChasmNormalDrops[realm].map((item) => ({ item, amount: '1' }))],
          count: 'ceil(chasmLoops / 10) * 3',
        },
        {
          kind: 'dropItem',
          condition: 'chasmLoops >= 5',
          items: [...shugouChasmRareDrops[realm].map((item) => ({ item, amount: '1' }))],
          count: 'ceil(chasmLoops / 10)',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `chasmLoops >= 6 && realm == coreFormation && ${chasmAltarQuestStarted} == 0`,
              children: [
                {
                  kind: 'text',
                  text: "You are about to head deeper, when something tugs at your qi-sense. Following it, you find a small alcove in the cavern wall. Within is a small rift in the stone, from which is emanating a continual stream of qi. A natural qi-spring. You've heard about these, valuable as can be as they form the basis of compression altars.",
                },
                {
                  kind: 'text',
                  text: "There's no sign of anyone ever having found this, so you are likely the first. A perfect chance to craft your own compression altar, and with it, a powerful tool to aid you in your cultivation. It would just take a little work to set up.",
                },
                {
                  kind: 'quest',
                  quest: chasmAltar.name,
                },
                {
                  kind: 'flag',
                  flag: chasmAltarQuestStarted,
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
              condition: `chasmLoops >= 15 && ${chasmHomeQuestStarted} == 0`,
              children: [
                {
                  kind: 'text',
                  text: 'You are about to head deeper, when something catches your eye. The remains of a building, suspended from a ledge stretching out over the sharp drop into the chasm. Bracing yourself against the constant, overwhelming pressure, you head over and inspect it.',
                },
                {
                  kind: 'text',
                  text: 'Ancient formations line its dilapidated walls, inscribed to push back the constant pressure prevalent in this depth. Once, it would truly have been a majestic place. Now it is nothing more than a ruin.',
                },
                {
                  kind: 'text',
                  text: 'However, you can instantly see its potential. A base to adventure from, even in this far-flung corner of the wastes. It would just take a little work.',
                },
                {
                  kind: 'quest',
                  quest: chasmSanctuary.name,
                },
                {
                  kind: 'flag',
                  flag: chasmHomeQuestStarted,
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        {
          kind: 'analytics',
          type: 'design',
          eventName: `shugouChasm${realmToTier[realm]}`,
          valueName: 'depth',
          value: 'chasmLoops',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${chasmTrophyFlag} != 1 && chasmLoops >= 25`,
              children: [
                {
                  kind: 'text',
                  text: `As you reach the new depth, out of the corner of your eye, you spot a glimmering object, almost a ${pressureEssenceCrystal.name}, but not quite.`,
                },
                {
                  kind: 'flag',
                  flag: chasmTrophyFlag,
                  value: `1`,
                  global: true,
                },
                {
                  kind: 'addItem',
                  item: {
                    name: infusedPressureCrystal.name,
                  },
                  amount: '1',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: "Then, you turn your gaze to the depths of the chasm, swirling with mist, promising a pressure even greater than what you withstand right now. There is more to be found down there, you are sure of it. But do you dare to venture further into the chasm's depths?",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Return to the Surface',
              children: [
                {
                  kind: 'text',
                  text: 'The dangers of delving further are not worth it. Sighing, you turn and begin the long climb back to the surface.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Delve Deeper (1 depth)',
              children: [
                { kind: 'startGroup' },
                {
                  kind: 'text',
                  text: 'Steeling yourself, you press on, deeper into the chasm. Each step is a struggle, the pressure pounding down upon you.',
                },
                {
                  kind: 'flag',
                  flag: 'chasmLoops',
                  value: 'chasmLoops + 1',
                  global: false,
                },
                {
                  kind: 'createBuff',
                  buff: createShugouChasmBuff(realm),
                  amount: '1',
                },
              ],
            },
            {
              text: 'Charge Deeper (10 depths)',
              showCondition: 'passedChasmDepth10',
              children: [
                { kind: 'startGroup' },
                {
                  kind: 'text',
                  text: 'Throwing caution to the wind, you jump from the ledge and fall deeper into the chasm. You land with an almighty crash, the renewed pressure pounding down onto you.',
                },
                {
                  kind: 'flag',
                  flag: 'chasmLoops',
                  value: 'chasmLoops + 10',
                  global: false,
                },
                {
                  kind: 'createBuff',
                  buff: createShugouChasmBuff(realm),
                  amount: '10',
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'chasmLoops >= 10',
              children: [
                {
                  kind: 'flag',
                  flag: 'passedChasmDepth10',
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `<b><gold>Depth</gold></b>: {chasmLoops}`,
        },
        {
          kind: 'passTime',
          days: '3',
        },
        {
          kind: 'text',
          text: 'Then, before long, roars once again pierce the mist, and you find yourself facing a new group of chasm beasts, their eyes gleaming with hunger.',
        },
        {
          kind: 'gotoLabel',
          label: 'precombat',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught is too much for you to handle. Turning, you flee, and the last thing you see of the chasm is the gleam of monstrous eyes in the mist.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
});

export const getChasmDiscoverySteps = (realm: Realm): EventStep[] => [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `chasmLoops >= 6 && realm == coreFormation && ${chasmAltarQuestStarted} == 0`,
        children: [
          {
            kind: 'text',
            text: "You are about to head deeper, when something tugs at your qi-sense. Following it, you find a small alcove in the cavern wall. Within is a small rift in the stone, from which is emanating a continual stream of qi. A natural qi-spring. You've heard about these, valuable as can be as they form the basis of compression altars.",
          },
          {
            kind: 'text',
            text: "There's no sign of anyone ever having found this, so you are likely the first. A perfect chance to craft your own compression altar, and with it, a powerful tool to aid you in your cultivation. It would just take a little work to set up.",
          },
          {
            kind: 'quest',
            quest: chasmAltar.name,
          },
          {
            kind: 'flag',
            flag: chasmAltarQuestStarted,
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
        condition: `chasmLoops >= 15 && ${chasmHomeQuestStarted} == 0`,
        children: [
          {
            kind: 'text',
            text: 'You are about to head deeper, when something catches your eye. The remains of a building, suspended from a ledge stretching out over the sharp drop into the chasm. Bracing yourself against the constant, overwhelming pressure, you head over and inspect it.',
          },
          {
            kind: 'text',
            text: 'Ancient formations line its dilapidated walls, inscribed to push back the constant pressure prevalent in this depth. Once, it would truly have been a majestic place. Now it is nothing more than a ruin.',
          },
          {
            kind: 'text',
            text: 'However, you can instantly see its potential. A base to adventure from, even in this far-flung corner of the wastes. It would just take a little work.',
          },
          {
            kind: 'quest',
            quest: chasmSanctuary.name,
          },
          {
            kind: 'flag',
            flag: chasmHomeQuestStarted,
            value: '1',
            global: true,
          },
        ],
      },
    ],
  },
  {
    kind: 'analytics',
    type: 'design',
    eventName: `shugouChasm${realmToTier[realm]}`,
    valueName: 'depth',
    value: 'chasmLoops',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${chasmTrophyFlag} != 1 && chasmLoops >= 25`,
        children: [
          {
            kind: 'text',
            text: `As you reach the new depth, out of the corner of your eye, you spot a glimmering object, almost a ${pressureEssenceCrystal.name}, but not quite.`,
          },
          {
            kind: 'flag',
            flag: chasmTrophyFlag,
            value: `1`,
            global: true,
          },
          {
            kind: 'addItem',
            item: {
              name: infusedPressureCrystal.name,
            },
            amount: '1',
          },
        ],
      },
    ],
  },
];

export const shugouChasm: GameLocation = {
  locationArt: shugouChasmSceneImage,
  name: shugouChasmName,
  battleArena: 'shugouChasm',
  description:
    'The Shugou Chasm, a vast rent in the eastern edge of the Northern Waste, is a place where qi reaches an unparalleled density, creating crushing pressure that increases exponentially as one descends. This perilous environment forges incredibly rare and powerful materials, drawing cultivators from across the realms who seek to test their limits and claim unimaginable treasures. Yet the chasm is as deadly as it is alluring, with many cultivators succumbing to the pressure or falling prey to the strange, qi-warped creatures that lurk in its misty depths.',
  image: bg,
  icon: icon,
  screenEffect: 'chromatic',
  music: 'Mine',
  ambience: 'Space',
  size: 'small',
  position: { x: 0, y: -300 },
  unlocks: [],
  buildings: [
    { ...createChasmBuilding('coreFormation') ,
      position: { x: 0.3, y: 0.24 },
},
    { ...createChasmBuilding('pillarCreation') ,
      position: { x: 0.414, y: 0.46 },
},
    { ...createChasmBuilding('lifeFlourishing') ,
      position: { x: 0.129, y: 0.77 },
},
    {
      kind: 'house',
      houseDef: {
        name: 'Deep Chasm Sanctuary',
        description:
          'A reinforced sanctuary situated deep within the chasm. Protected from the crushing pressures of its depths it provides stunning views of the drop down into the core of the world.',
        background: homeBg,
        screenEffect: 'chromatic',
        transportSeal: shugouChasmSeal,
        qiDensity: getRealmQi('coreFormation', 'Late'),
        fixedRooms: [],
        freeRooms: `5`,
      },
      unlockCondition: chasmHomeQuestComplete,
      condition: chasmHomeQuestComplete,
    
      position: { x: 0.7968485679046183, y: 0.43582075739256343 },
},
    {
      kind: 'altar',
      condition: chasmAltarComplete,
      buff: {
        name: 'Meditative Font',
        icon: iconAsset,
        canStack: true,
        stats: {},
        stacks: 1,
        afterTechniqueEffects: [
          {
            kind: 'heal',
            amount: {
              value: 0.3,
              stat: 'power',
              scaling: 'stacks',
            },
          },
          {
            kind: 'barrier',
            amount: {
              value: 0.3,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      breakthroughReward: {
        combatStats: {
          overheal: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.6589089414080506, y: 0.8553804128789575 },
},
  ],
};

export const shugouChasmUnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'As you crest a barren hill, your breath catches in your throat. Before you stretches a colossal gash in the earth, mist swirling at its edges and an oppressive aura emanating from its depths.',
  },
  {
    kind: 'unlockLocation',
    location: shugouChasm.name,
  },
];
