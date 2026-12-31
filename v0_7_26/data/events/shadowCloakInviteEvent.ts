import { GameEvent, TriggeredEvent } from '../../types/event';
import { suspiciousMan } from '../characters/suspiciousMan';
import { shenHendaShiaoGianConflictMonth } from '../flags/monthFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';
import { cloakOfShadows } from '../quests/cloakOfShadows/cloakOfShadows';
import { cloakOfShadows1 } from '../quests/questFlags';

const shadowCloakInviteEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: 'As you are walking through the bustling streets of the city, you are suddenly knocked reeling by a collision with another pedestrian.',
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shadowCloakInvite',
    },
    {
      kind: 'speech',
      character: suspiciousMan.name,
      pose: 'bowing',
      text: `"Oh, my apologies! I should have been looking where I was going, I'm so sorry!" The man says, patting you down and bowing repeatedly. After a few moments of this, he finally backs away and bows deeply once more. Then, he turns and slips away into the crowd.`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `It is only hours later that you find a folded note in your pocket. It reads:<br/>'<b><i>We have noticed your conflicts with the noble families. If you dislike the state of the world as much as us, then come to the building south of the Chenmai Auction house at midnight. Knock thrice, and present this note, and you will be admitted.</i></b>'`,
    },
    {
      kind: 'quest',
      quest: cloakOfShadows.name,
    },
    {
      kind: 'flag',
      flag: cloakOfShadows1,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'Tucking the note away, you consider whether going to such a meeting will be a wise idea. Yet, a burning curiosity ignites inside you. Who exactly could this note-sender be? There will only be one way to find out.',
    },
  ],
};

export const shadowCloakInviteEventTrigger: TriggeredEvent = {
  event: shadowCloakInviteEvent,
  name: 'shadowCloakInviteEvent',
  trigger: `${shenHendaShiaoGianConflictMonth} > 0 && (month - ${shenHendaShiaoGianConflictMonth}) > 3`,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName],
  triggerChance: 0.2,
};
