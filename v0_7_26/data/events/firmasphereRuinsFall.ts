import type { GameEvent, TriggeredEvent } from '../../types/event';
import {
  gateOfSlaughterName,
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetHeavenfallName,
  shenHendaCityStreetName,
  shenHendaSectBranchName,
} from '../locations/locationNames';
import { theFallenRoad } from '../quests/theFallenRoad';

export const firmasphereRuinsFallen = 'firmasphereRuinsFallen';

const firmasphereRuinsFallEvent: GameEvent = {
  location: shenHendaCityStreetHeavenfallName,
  steps: [
    {
      kind: 'text',
      text: '<blood><i><b>Flash</b></i></blood>. The whole world turns red, illuminating the streets and stalls of Shen Henda in an eerie glow. Above you, something has tinted the sky the colour of blood. You look up, eyes wide, as the pulse of crimson light spreads from somewhere to the north to the far southern horizon.',
    },
    {
      kind: 'text',
      text: 'Then you feel it. A pulse of qi, more powerful than anything you have ever felt before. Ninth realm, you think. It hammers down onto you, a wave of energy that nearly brings you to your knees. Glass shatters around you, people scream and fall, animals roar in panic. An explosion of terrified chaos.',
    },
    { kind: 'location', location: shenHendaCityStreetName },
    {
      kind: 'text',
      text: 'And then the light is gone. Vanished, as instantly as it appeared. But looking north you can see something left in its wake. Faint dark shapes, shimmering with prismatic light. Slowly, they grow in size, from mere pinpricks to something you can actually see. Ruins, falling from the heavens.',
    },
    {
      kind: 'text',
      text: 'You watch, slackjawed, as a whole complex of shimmering structures fall from the sky. All around you cultivators are taking to the sky themselves, every eye fixed on what has just descended from above. The ruins crash down, somewhere to the north of the city, vanishing from sight behind a column of sand that reaches to the clouds.',
    },
    { kind: 'quest', quest: theFallenRoad.name },
    { kind: 'flag', flag: firmasphereRuinsFallen, value: '1', global: true },
  ],
};

export const firmasphereRuinsFallTrigger: TriggeredEvent = {
  name: 'firmasphereRuinsFall',
  event: firmasphereRuinsFallEvent,
  trigger: `${firmasphereRuinsFallen} == 0`,
  triggerChance: 0.1,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, shenHendaSectBranchName, gateOfSlaughterName],
};
