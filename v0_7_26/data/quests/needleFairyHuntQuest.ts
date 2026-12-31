import { Quest } from '../../types/quest';
import { heartFiber } from '../items/treasure/heartFiber';
import { secondMountainName } from '../locations/locationNames';
import { needleFairyQuestComplete } from './questFlags';

export const needleFairyHuntQuest: Quest = {
  name: 'Escaped Stitch',
  description:
    "Many of the Needle Fairy's experiments have escaped her workshop into the slopes of the Second Mountain, taking the valuable fibers animating them with them. Hunt some down and return the fibers to her.",
  category: 'side',
  steps: [
    {
      kind: 'collect',
      item: heartFiber.name,
      hint: `Go to the ${secondMountainName} and hunt Animated Stitch until you have 25 ${heartFiber.name}. ({held} held)`,
      amount: 25,
      completionCondition: needleFairyQuestComplete,
    },
    {
      kind: 'condition',
      hint: `Return to the Needle Fairy and give her the ${heartFiber.name}'s.`,
      completionCondition: needleFairyQuestComplete,
    },
  ],
  rewards: [],
};
