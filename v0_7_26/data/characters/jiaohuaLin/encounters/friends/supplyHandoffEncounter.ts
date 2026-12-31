import { CharacterEncounter } from '../../../../../types/character';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';
import { coreFormationCrops } from '../../../../crops/coreFormation';
import { pillarCreationCrops } from '../../../../crops/pillarCreation';

const coreFormationHerbDropPool = coreFormationCrops.map((crop) => ({
  item: { name: crop.item },
  amount: '1',
}));

const pillarCreationHerbDropPool = pillarCreationCrops
  .filter((crop) => !crop.condition)
  .map((crop) => ({
    item: { name: crop.item },
    amount: '1',
  }));

export const supplyHandoffEncounter: CharacterEncounter = {
  id: 'jiaohuaLinSupplyHandoff',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  cooldown: { min: 3, max: 5 },
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are crossing the market junction when Jiaohua steps out of the crowd with a wrapped parcel already extended in one hand, the paper stamped with the Lin house seal.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'offering',
      text: `"Reagent surplus! The house has no use for them and the storekeeper would sell them below cost just to spite me, so I rescued them." She pushes the parcel into your hands. "Take them. You will put them to far better use than the Lin storerooms."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"And before you say anything, {forename}, I would rather they go to someone who actually uses them than watch them rot on a shelf." She turns and walks, already moving on to the next thing. "I have a meeting on the upper terrace. Do not be late for dinner!"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'dropItem',
              items: pillarCreationHerbDropPool,
              count: '4',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'dropItem',
              items: coreFormationHerbDropPool,
              count: '4',
            },
          ],
        },
      ],
    },
  ],
};
