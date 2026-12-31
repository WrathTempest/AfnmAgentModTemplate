import { Quest } from '../../../types/quest';
import { createDeliveryMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { genericOldMan } from '../../characters/genericOldMan';
import { genericWoman } from '../../characters/genericWoman';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { liangTiaoVillageName } from '../../locations/locationNames';

export const clothingBlankDelivery = createDeliveryMission(
  [clothingBlankMap.bodyForging],
  2,
  liangTiaoVillageName,
  "The weavers in Liang Tiao Village are running low on clothing blanks to craft saleable goods, so they've put out a request for more.",
  [
    {
      kind: 'text',
      text: 'When you arrive in Liang Tiao Village you take the familiar route right to the weavers. A woman waits outside, her eyes brightening as she spots you approach.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"This is most appreciated, our crafting was about to grind to a halt."`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'In exchange for the blanks, she hands you an inscribed slip.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the blanks, and thank you, great cultivator." She says, before quickly hurrying off inside.',
    },
  ],
  getNumericReward(800, 'bodyForging', 'Early'),
);

export const clothingBlankIIDelivery = createDeliveryMission(
  [clothingBlankMap.meridianOpening],
  2,
  liangTiaoVillageName,
  "The weavers in Liang Tiao Village are running low on clothing blanks to craft saleable goods, so they've put out a request for more.",
  [
    {
      kind: 'text',
      text: 'When you arrive in Liang Tiao Village you take the familiar route right to the weavers. A woman waits outside, her eyes brightening as she spots you approach.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"This is most appreciated, our crafting was about to grind to a halt."`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'In exchange for the blanks, she hands you an inscribed slip.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the blanks, and thank you, great cultivator." She says, before quickly hurrying off inside.',
    },
  ],
  getNumericReward(800, 'meridianOpening', 'Early'),
);

export const elderPackageDelivery: Quest = {
  name: 'Transport: Elders Gift',
  description:
    'A wealthy merchant in Xidian Outpost has been trying to curry favour with Liang Tiao Village, and has a valuable package he wants delivered. The sect has agreed to aid in this.',
  category: 'missionHall',
  steps: [
    {
      kind: 'event',
      hint: 'Go to Xidian Outpost and pick up the package.',
      event: {
        location: 'Xidian Outpost',
        steps: [
          {
            kind: 'text',
            text: `When you arrive at the appointed location at the outpost, a well-dressed man is waiting for you.`,
          },
          {
            kind: 'speech',
            character: genericOldMan.name,
            pose: 'angry',
            text: `"What time do you call this? I thought you cultivators were supposed to be punctual." He snaps, before thrusting a package at you. "Get this to Elder Fu at Liang Tiao Village. Do not open it, do not lose it."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Deliver the package to Liang Tiao Village',
      event: {
        location: liangTiaoVillageName,
        steps: [
          {
            kind: 'text',
            text: "You drop the package off with the servants at the Elder's home, receiving an inscribed slip in return.",
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      hint: 'Return to the sect to accept your reward.',
    },
  ],
  rewards: [
    {
      kind: 'favour',
      amount: getNumericReward(600, 'bodyForging', 'Early'),
    },
  ],
};

export const liangTiaoMissions = [
  clothingBlankDelivery,
  elderPackageDelivery,
  clothingBlankIIDelivery,
];
