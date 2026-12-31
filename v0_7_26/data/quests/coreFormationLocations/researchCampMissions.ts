import { createDeliveryMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { genericAlchemistGirl } from '../../characters/genericAlchemistGirl';
import {
  healingPillMap,
  healingPillPlusMap,
  healingPillSMap,
} from '../../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { researchCampName } from '../../locations/locationNames';

export const healingPillIVDelivery = createDeliveryMission(
  [healingPillMap.coreFormation, healingPillPlusMap.coreFormation, healingPillSMap.coreFormation],
  3,
  researchCampName,
  'The Research Camp in the center of the Northern Wastes has requested a resupply of advanced healing pills. Their work often leads to injuries from the harsh environment and unpredictable qi manifestations. Deliver these pills to support their ongoing research.',
  [
    {
      kind: 'text',
      text: 'As you approach the Research Camp, you see a cluster of reinforced tents and makeshift laboratories. A harried-looking researcher spots you and hurries over.',
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      pose: 'smiling',
      text: 'Ah, you must be the cultivator with our supplies! Do you have the healing pills?',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The researcher accepts the pills with visible relief, carefully storing them in a qi-infused container.',
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      pose: 'smiling',
      text: "These will be invaluable. Here's your proof of delivery. We appreciate the sect's continued support of our work out here in this desolate place.",
    },
  ],
  getNumericReward(700, 'coreFormation', 'Early'),
);

export const recuperationPillIVDelivery = createDeliveryMission(
  [recuperationPillMap.coreFormation],
  6,
  researchCampName,
  'The Research Camp in the Northern Wastes has requested recuperation pills to aid in their recovery from extended qi manipulation experiments. These pills are crucial for maintaining the health and productivity of the research team in such a challenging environment.',
  [
    {
      kind: 'text',
      text: 'You arrive at the Research Camp, where you see cultivators and researchers moving between tents, some looking visibly exhausted.',
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      text: "You're here with the recuperation pills? Excellent timing. We've just concluded a series of intense experiments.",
    },
  ],
  [
    {
      kind: 'text',
      text: 'The researcher carefully counts and inspects the pills before storing them securely.',
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      pose: 'smiling',
      text: "These will help immensely with our recovery. Here's your proof of delivery. Please convey our gratitude to the sect for their continued support of our research in these harsh conditions.",
    },
  ],
  getNumericReward(700, 'coreFormation', 'Early'),
);

export const researchCampMissions = [healingPillIVDelivery, recuperationPillIVDelivery];
