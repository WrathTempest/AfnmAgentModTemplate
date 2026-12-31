import { GameEvent, TriggeredEvent } from '../../../types/event';
import { nineMountainSectName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';

const tidaoFengBadPathEvent4: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'While exploring the sect, a flutter of bright-pink petals catches your eye. Tidao Feng rushes from a side chamber, her arms laden with scrolls. Shuffling her load between her arms, she gestures at the room behind her and a formation activates, sealing the entrance. Before you can say anything, or approach, she rushes off down the corridor, blossoms gathering her up and accelerating her into an almost imperceptible blur.',
    },
    {
      kind: 'flag',
      flag: tidaoFengBadPathMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'text',
      text: 'Yet, in her haste, a solitary scroll slips from the bundle and drops to the floor. You wait for a moment, but the elder does not return. Curiosity piqued, you gather up the scroll and begin to read. The text is dense and cryptic, written in an archaic dialect that you struggle to read. Still, you make out enough.',
    },
    {
      kind: 'text',
      text: "<i>...the goal, the focus, is the alignment of the soul. What was left behind is broken, true, but that also leaves an opportunity. The lord is gone, and the throne lies empty. Research has shown good results in the amalgamation of many in achieving alignment, though such an approach is not without its risks. If only Tiang had not outlawed this research we would be far closer to an answer. The first disciples of the first are even further along than we, but are unwilling to collaborate with us, despite many attempts at reaching out. They say that our connection to 'The Defiler' as they call him makes us too susceptible to falling, and therefore not worth working with. Now, focus should return to...</i>",
    },
    {
      kind: 'text',
      text: 'Before you can read any further, your danger sense flares. Dropping the scroll, you barely manage to hide as Tidao Feng reappears in a flash, her face set in grim determination as she snatches up the fallen scroll and vanishes once more.',
    },
  ],
};

export const tidaoFengBadPathEvent4Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent4,
  name: 'tidaoFengBadPathEvent4',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
