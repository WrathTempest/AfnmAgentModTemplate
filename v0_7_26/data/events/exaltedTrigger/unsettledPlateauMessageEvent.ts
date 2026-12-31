import { GameEvent, TriggeredEvent } from '../../../types';
import { firstElderName } from '../../characters/firstElder';
import { firstMountainName } from '../../locations/locationNames';
import {
  unsettledPlateauCuratorMonth,
  unsettledPlateauMessageDelivered,
} from '../../quests/questFlags';
import { unsettledPlateau } from '../../quests/exaltedQuests/unsettledPlateau';

const unsettledPlateauMessage: GameEvent = {
  location: firstMountainName,
  requiredQuestStep: { questName: unsettledPlateau.name, stepIndex: 4 },
  steps: [
    {
      kind: 'text',
      text: `As you walk through the ${firstMountainName}, a junior disciple hurries over to you, slightly out of breath. He straightens up and gives a hasty bow.`,
    },
    {
      kind: 'text',
      text: `He relays the message in a hurried but respectful tone. The ${firstElderName} has sent word: the team he assembled is ready to set out, and he asks that you report to him at your earliest convenience to join them.`,
    },
    {
      kind: 'text',
      text: `The disciple offers a respectful nod, then hurries back the way he came, leaving you with the message. With the team prepared and waiting, you know where you need to be.`,
    },
    {
      kind: 'flag',
      flag: unsettledPlateauMessageDelivered,
      value: '1',
      global: true,
    },
  ],
};

export const unsettledPlateauMessageTrigger: TriggeredEvent = {
  event: unsettledPlateauMessage,
  name: 'unsettledPlateauMessageTrigger',
  trigger: `${unsettledPlateauCuratorMonth} > 0 && (month - ${unsettledPlateauCuratorMonth}) >= 1 && ${unsettledPlateauMessageDelivered} == 0`,
  locations: [firstMountainName],
  screens: ['location'],
};
