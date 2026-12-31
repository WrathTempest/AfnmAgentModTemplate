import { GameEvent, TriggeredEvent } from '../../types/event';
import { needleFairy } from '../characters/needleFairy';
import { secondMountainName } from '../locations/locationNames';
import {
  animatedMasterpieceUnlocked,
  stitchIVLateBeaten,
} from '../locations/sect/secondMountain';
import { secondMountainAltarUnlocked } from '../flags/eventFlags';

const secondMountainAltarUnlockEvent: GameEvent = {
  location: secondMountainName,
  steps: [
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `"Good day, disciple. Your efforts to further my breakthrough have been invaluable, and I wish to repay the favour by helping you with yours."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      text: `"Now that you are in the <rlm>Core Formation</rlm> realm, you will be needing to compress your core. I have just the thing to help you with that. An altar, from the days of the founder herself."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'pointing',
      text: `"You can find it in a cave on the lower slopes. Use this key to get in. I've kept it locked away to preserve its history but I think I can make an exception for you."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `"So go, disciple. Prove yourself of value. I will be watching."`,
    },
    {
      kind: 'flag',
      flag: secondMountainAltarUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'With that, she turns, and with a flash of cloth she is gone.',
    },
  ],
};

export const secondMountainAltarUnlockEventTrigger: TriggeredEvent = {
  event: secondMountainAltarUnlockEvent,
  name: 'secondMountainAltarUnlockEventTrigger',
  trigger: `${stitchIVLateBeaten} == 1 && ${animatedMasterpieceUnlocked} == 0 && realm == coreFormation`,
  screens: ['location'],
  locations: [secondMountainName],
};
