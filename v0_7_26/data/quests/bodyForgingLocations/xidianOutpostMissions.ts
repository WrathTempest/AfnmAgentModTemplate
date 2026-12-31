import { xiDianOutpostName } from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { createDeliveryMission } from '../../../util/missionHallHelpers';
import { genericWoman } from '../../characters/genericWoman';
import { genericMan } from '../../characters/genericMan';
import { healingPillMap, healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { talismanBlankMap } from '../../items/material/talismanBlank';

export const healingPillIDelivery = createDeliveryMission(
  [healingPillMap.bodyForging, healingPillPlusMap.bodyForging],
  3,
  xiDianOutpostName,
  'The spirit beasts swarming the crossroads have caused an influx of injured at the Xidian Outpost. Bring them some healing pills to help them treat the wounded.',
  [
    {
      kind: 'text',
      text: 'You enter the Xidian Outpost, and head straight for the healer. The woman working there looks up at you, hope flaring in her eyes.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"You have the pills?" She asks.`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'The woman accepts them gratefully, handing you an inscribed slip in return.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the pills, and thank you again, great cultivator." She says, quickly hurrying off to administer the life-saving medicine.',
    },
  ],
  getNumericReward(550, 'bodyForging', 'Early'),
);

export const recuperationPillIDelivery = createDeliveryMission(
  [recuperationPillMap.bodyForging],
  6,
  xiDianOutpostName,
  'The spirit beasts swarming the crossroads have caused an influx of injured at the Xidian Outpost. Bring them some recuperation pills to help them treat the wounded.',
  [
    {
      kind: 'text',
      text: 'You enter the Xidian Outpost, and head straight for the healer. The woman working there looks up at you, hope flaring in her eyes.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"You have the pills?" She asks.`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'The woman accepts them gratefully, handing you an inscribed slip in return.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the pills, and thank you again, great cultivator." She says, quickly hurrying off to administer the life-saving medicine.',
    },
  ],
  getNumericReward(550, 'bodyForging', 'Early'),
);

export const talismanBlankIDelivery = createDeliveryMission(
  [talismanBlankMap.bodyForging],
  2,
  xiDianOutpostName,
  'A group of artisans in the Xidian Outpost have been trying to perfect the art of talisman production. The sect wholeheartedly supports such endeavours, so deliver them the materials they require.',
  [
    {
      kind: 'text',
      text: 'When you reach the delivery location, an impatient man waves you over.',
    },
    {
      kind: 'speech',
      character: genericMan.name,
      text: '"Come on, hurry up, we don\'t have all day for this."',
    },
    {
      kind: 'text',
      text: 'With a grimace, you dump the blanks into his arms.',
    },
  ],
  [
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'offering',
      text: 'In return, he hands you an inscribed slip. "Take that back to your sect to prove delivery of the blanks, now go, I have much work to do." He says, quickly hurrying off inside.',
    },
  ],
  getNumericReward(900, 'bodyForging', 'Early'),
);

export const healingPillIIDelivery = createDeliveryMission(
  [healingPillMap.meridianOpening, healingPillPlusMap.meridianOpening],
  3,
  xiDianOutpostName,
  'The spirit beasts swarming the crossroads have caused an influx of injured at the Xidian Outpost. Bring them some healing pills to help them treat the wounded.',
  [
    {
      kind: 'text',
      text: 'You enter the Xidian Outpost, and head straight for the healer. The woman working there looks up at you, hope flaring in her eyes.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"You have the pills?" She asks.`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'The woman accepts them gratefully, handing you an inscribed slip in return.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the pills, and thank you again, great cultivator." She says, quickly hurrying off to administer the life-saving medicine.',
    },
  ],
  getNumericReward(550, 'meridianOpening', 'Early'),
);

export const recuperationPillIIDelivery = createDeliveryMission(
  [recuperationPillMap.meridianOpening],
  6,
  xiDianOutpostName,
  'The spirit beasts swarming the crossroads have caused an influx of injured at the Xidian Outpost. Bring them some recuperation pills to help them treat the wounded.',
  [
    {
      kind: 'text',
      text: 'You enter the Xidian Outpost, and head straight for the healer. The woman working there looks up at you, hope flaring in her eyes.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: `"You have the pills?" She asks.`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'The woman accepts them gratefully, handing you an inscribed slip in return.',
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      text: '"Take that back to your sect to prove delivery of the pills, and thank you again, great cultivator." She says, quickly hurrying off to administer the life-saving medicine.',
    },
  ],
  getNumericReward(550, 'meridianOpening', 'Early'),
);

export const talismanBlankIIDelivery = createDeliveryMission(
  [talismanBlankMap.meridianOpening],
  2,
  xiDianOutpostName,
  'A group of artisans in the Xidian Outpost have been trying to perfect the art of talisman production. The sect wholeheartedly supports such endeavours, so deliver them the materials they require.',
  [
    {
      kind: 'text',
      text: 'When you reach the delivery location, an impatient man waves you over.',
    },
    {
      kind: 'speech',
      character: genericMan.name,
      text: '"Come on, hurry up, we don\'t have all day for this."',
    },
    {
      kind: 'text',
      text: 'With a grimace, you dump the blanks into his arms.',
    },
  ],
  [
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'offering',
      text: 'In return, he hands you an inscribed slip. "Take that back to your sect to prove delivery of the blanks, now go, I have much work to do." He says, quickly hurrying off inside.',
    },
  ],
  getNumericReward(900, 'meridianOpening', 'Early'),
);

export const xiDianOutpostMissions = [
  healingPillIDelivery,
  recuperationPillIDelivery,
  talismanBlankIDelivery,

  healingPillIIDelivery,
  recuperationPillIIDelivery,
  talismanBlankIIDelivery,
];
