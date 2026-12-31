import { GameEvent, TriggeredEvent } from '../../types/event';
import { needleFairy } from '../characters/needleFairy';
import { secondMountainName } from '../locations/locationNames';
import { animatedMasterpieceUnlocked, stitchIVLateBeaten } from '../locations/sect/secondMountain';

const animatedMasterpieceUnlockEvent: GameEvent = {
  location: secondMountainName,
  steps: [
    {
      kind: 'text',
      text: 'As you leave the site of the stitch activity, arms laden with heart fibers, you hear a soft voice behind you.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `"Good day, disciple. Hard at work, I see. The fibers you've brought me, the battle testing you are putting my creations through, it is all invaluable data. So, I think you are ready for something a little more... advanced."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      text: `"Up there, on the mountain top, waits my best creation yet. It is a living work of art, a masterpiece of stitchcraft. But flawed, oh so flawed. Useless to me beyond what I can learn from its destruction. But for you, it may be a challenge. And if you can overcome it, I will reward you."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `"So go, disciple. Prove yourself of value. I will be watching."`,
    },
    {
      kind: 'flag',
      flag: animatedMasterpieceUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'animatedMasterpieceUnlocked',
    },
    {
      kind: 'text',
      text: 'With that, she turns, and with a flash of cloth she is gone.',
    },
  ],
};

export const animatedMasterpieceUnlockEventTrigger: TriggeredEvent = {
  event: animatedMasterpieceUnlockEvent,
  name: 'animatedMasterpieceUnlockEvent',
  trigger: stitchIVLateBeaten,
  screens: ['location'],
  locations: [secondMountainName],
};
