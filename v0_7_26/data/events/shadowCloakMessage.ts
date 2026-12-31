import { GameEvent, TriggeredEvent } from '../../types/event';
import {
  cloakOfShadows2,
  cloakOfShadows3,
  shenTianCourtAccessMonth,
  shenTianCourtUnlocked,
} from '../quests/questFlags';
import { shenHendaCityName } from '../locations/locationNames';

const shadowCloakMessage: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'Relaxing in one of the quieter corners of Shen Henda, a tea room of great renown, you sense a presence outside the door. Then, a small jade slip slides under the door, glowing faintly with spiritual energy. You stand, but the figure outside is gone before you can reach the entrance. With a frown, you pick up the slip and examine it.',
    },
    {
      kind: 'text',
      text: 'A message inside glows with brief spiritual light before settling into words: "Your awareness grows. When next you visit Shen Tian Court, seek the deeper archives. Knowledge awaits those willing to uncover uncomfortable truths. Seek the cultivation tomes."',
    },
    {
      kind: 'text',
      text: 'The jade slip crumbles to dust in your hands, leaving no evidence save the memory of worrying words and a new burning curiosity. What knowledge could be so interesting to require such secrecy. You simply must find out.',
    },
    {
      kind: 'flag',
      flag: cloakOfShadows3,
      value: '1',
      global: true,
    },
  ],
};

export const shadowCloakMessageTrigger: TriggeredEvent = {
  event: shadowCloakMessage,
  name: 'shadowCloakMessage',
  trigger: `${cloakOfShadows2} == 1 && ${cloakOfShadows3} == 0 && ${shenTianCourtUnlocked} == 1 && ${shenTianCourtAccessMonth} + 4 < month`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.5,
};
