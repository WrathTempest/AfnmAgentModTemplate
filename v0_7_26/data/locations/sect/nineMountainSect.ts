import { festivalInductionActive } from '../../tutorial/festivalFlags';
import nineMountainSectSceneImage from '../../../assets/locations/isometric/nineMountainSect.jpg';
import nineMountainBg from '../../../assets/locations/bg/sect.png';
import nineMountainIcon from '../../../assets/locations/icon/nineMountainSect.png';
import { GameLocation } from '../../../types/location';
import { crossroads } from '../bodyForging/crossroads';
import { firstMountain, firstMountainUnlocked } from './firstMountain';
import { herbGarden } from './herbGarden';
import { nineMountainSectName } from '../locationNames';
import { spiritMine } from './spiritMine';
import { secondMountain } from './secondMountain';
import { thirdMountain } from './thirdMountain';
import { tidaoFengAltarUnlocked, tutorialComplete } from '../../quests/questFlags';
import { mountainviewPass } from '../qiCondensation/mountainViewPass';
import { sectFavourExchange } from './sectFavourExchange';
import { sectRecipeHall } from './sectRecipeHall';

import { fourthMountain } from './fourthMountain';

import altarBuffIcon from '../../../assets/altar/meditativeBrutality.png';
import { fifthMountain } from './fifthMountain';
import { sixthMountain } from './sixthMountain';
import { seventhMountain } from './seventhMountain';
import { eighthMountain } from './eighthMountain';
import { ninthMountain } from './ninthMountain';
import { eighthMountainUnlocked } from '../../flags/unlockFlags';
import { demonicStrongholdName } from '../locationNames';
import { strongholdBranchEstablished } from '../../quests/demonicStrongholdFlags';
import transportArrayIcon from '../../../assets/item/transportSeal/nineMountainSeal.png';

export const gatheringLocationsUnlocked = 'gatheringLocationsUnlocked';

export const nineMountainSect: GameLocation = {
  locationArt: nineMountainSectSceneImage,
  name: nineMountainSectName,
  battleArena: 'courtyard',
  description:
    'Surrounded by its namesake nine great mountains, this sect stands as the powerhouse of the realm. With an unfathomably long history, its confines contain untold numbers of treasures and secrets.',
  image: nineMountainBg,
  icon: nineMountainIcon,
  size: 'normal',
  screenEffect: 'driftingLeaves',
  music: 'Sect',
  ambience: 'SectCourtyard',
  // Keep the sect's centre at the original large-node anchor after shrinking
  // the rendered node from 375px to 220px.
  position: { x: 77.5, y: 77.5 },
  unlocks: [
    {
      location: herbGarden,
      condition: `${gatheringLocationsUnlocked} == 1`,
      distance: 0,

      waypoints: [
        { x: 353, y: 50 },
        { x: 416, y: 9 },
        { x: 457, y: -47 },
        { x: 527, y: -97 },
      ],
    },
    {
      location: spiritMine,
      condition: `${gatheringLocationsUnlocked} == 1`,
      distance: 0,

      waypoints: [{ x: 127, y: 468 }],
    },
    {
      location: crossroads,
      condition: '1',
      distance: 5,

      waypoints: [
        { x: 225, y: 463 },
        { x: 257, y: 610 },
        { x: 315, y: 746 },
        { x: 402, y: 780 },
        { x: 643, y: 612 },
        { x: 794, y: 505 },
        { x: 855, y: 454 },
        { x: 875, y: 371 },
        { x: 917, y: 357 },
        { x: 960, y: 345 },
        { x: 970, y: 314 },
        { x: 956, y: 277 },
        { x: 958, y: 229 },
      ],
    },
    {
      location: firstMountain,
      condition: `${firstMountainUnlocked} == 1`,
      distance: 0,
    },
    {
      location: secondMountain,
      condition: 'realm > 1 || forgingElderGuidanceUnlocked == 1',
      distance: 0,

      waypoints: [
        { x: 224, y: 462 },
        { x: 258, y: 613 },
        { x: 313, y: 748 },
        { x: 401, y: 782 },
        { x: 642, y: 610 },
        { x: 797, y: 506 },
        { x: 737, y: 496 },
      ],
    },
    {
      location: thirdMountain,
      condition: `${tutorialComplete} == 1 || (${festivalInductionActive} && realm > 0)`,
      distance: 0,
    },
    {
      location: fourthMountain,
      condition: '(realm > 3) || (shownFourthMountain == 1)',
      distance: 0,

      waypoints: [
        { x: 226, y: 461 },
        { x: 256, y: 611 },
        { x: 316, y: 746 },
        { x: 402, y: 779 },
        { x: 476, y: 728 },
      ],
    },
    {
      location: fifthMountain,
      condition: 'realm > 4',
      distance: 0,

      waypoints: [
        { x: 124, y: 466 },
        { x: 4, y: 494 },
        { x: -100, y: 566 },
      ],
    },
    {
      location: sixthMountain,
      condition: 'realm >= pillarCreation',
      distance: 0,
      waypoints: [
        { x: 118, y: 465 },
        { x: -61, y: 464 },
        { x: -163, y: 423 },
        { x: -232, y: 367 },
        { x: -176, y: 325 },
        { x: -178, y: 281 },
        { x: -220, y: 271 },
      ],
    },
    {
      location: mountainviewPass,
      condition: tutorialComplete,
      distance: 0,
      waypoints: [
        { x: 117, y: 465 },
        { x: -62, y: 466 },
        { x: -164, y: 422 },
        { x: -231, y: 367 },
        { x: -178, y: 326 },
        { x: -170, y: 287 },
        { x: -221, y: 272 },
        { x: -213, y: 233 },
        { x: -168, y: 220 },
        { x: -156, y: 181 },
      ],
    },
    {
      location: seventhMountain,
      condition: '0',
      distance: 0,

      waypoints: [{ x: 8, y: 119 }],
    },
    {
      location: eighthMountain,
      condition: eighthMountainUnlocked,
      distance: 0,

      waypoints: [
        { x: 8, y: 120 },
        { x: 44, y: 46 },
        { x: 27, y: -4 },
        { x: 66, y: -38 },
      ],
    },
    {
      location: ninthMountain,
      condition: '0',
      distance: 0,

      waypoints: [
        { x: 354, y: 50 },
        { x: 416, y: 9 },
        { x: 399, y: -55 },
      ],
    },
  ],
  buildings: [
    {
      position: { x: 0.6221586704374151, y: 0.2668675831803322 },
      kind: 'cultivation',
    },
    {
      position: { x: 0.39262336950427945, y: 0.25751645694326275 },
      kind: 'crafting',
    },
    {
      position: { x: 0.2871760499333474, y: 0.3201853925036945 },
      kind: 'healer',
    },
    {
      position: { x: 0.13810744141427972, y: 0.4193085844789757 },
      kind: 'manual',
    },
    {
      position: { x: 0.8009303948073305, y: 0.5373194214320899 },
      kind: 'trainingGround',
    },
    {
      position: { x: 0.8446489840158471, y: 0.7746697416147958 },
      kind: 'altar',
      condition: tidaoFengAltarUnlocked,
      buff: {
        name: 'Meditative Brutality',
        icon: altarBuffIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.2,
            stat: 'power',
            scaling: 'stacks',
          },
          protection: {
            value: 20,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          power: { value: 0.05, stat: 'power' },
          protection: { value: 5, stat: undefined },
        },
      },
    },
    { ...sectFavourExchange, position: { x: 0.09823950066652548, y: 0.6266087501679282 } },
    { ...sectRecipeHall, position: { x: 0.5680399167777542, y: 0.7360100308987506 } },
    {
      position: { x: 0.32873995539885625, y: 0.8261027271505978 },
      kind: 'challengeBoard',
    },
    {
      kind: 'custom',
      name: 'Ravine Transport Array',
      icon: transportArrayIcon,
      condition: strongholdBranchEstablished,
      position: { x: 0.7751085252968218, y: 0.9290710223456182 },
      eventSteps: [
        {
          kind: 'text',
          text: 'You step onto the transport array. Its receiving mark names the Eastern Ravine Stronghold.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Travel to Eastern Ravine Stronghold.',
              children: [
                {
                  kind: 'text',
                  text: 'Pressing the sigil in its center, you feel the qi activate and wrap you in warm energy. Then, a moment later, you are somewhere else.',
                },
                { kind: 'location', location: demonicStrongholdName, updatePlayerLocation: true },
              ],
            },
            {
              text: 'Remain at Nine Mountains.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back from the array.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  reputationName: nineMountainSectName,
};
