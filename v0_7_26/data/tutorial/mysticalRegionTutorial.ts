import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  mysticalRegionBlessings,
  mysticalRegionCurses,
  mysticalRegionPortals,
  mysticalRegionProgression,
  mysticalRegionRewards,
} from './tutorialIds';

export const mysticalRegionTutorial: Tutorial = {
  name: 'mysticalRegionTutorial',
  autoStart: true,
  contexts: [tutorialContexts.mysticalRegion],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the Mystical Region, where you proceed through a series of challenges for a chance to earn great rewards.',
    },
    {
      kind: 'general',
      description:
        'Each stage will require picking from a number of options, such as giving you buffs, giving the enemy buffs and adding a final reward, or a combat encounter.',
    },
    {
      kind: 'describe',
      elementId: mysticalRegionProgression,
      description:
        'Here you can see the upcoming stages, and your current progress through them. Hover over each to see a description of what you can expect to encounter there.',
    },
    {
      kind: 'describe',
      elementId: mysticalRegionBlessings,
      description:
        'Here you can see any Blessings you have gained for this Mystical Region. Blessings are buffs that persist until you exit the region, and are gained from a Blessing stage.',
    },
    {
      kind: 'describe',
      elementId: mysticalRegionCurses,
      description:
        'Here you can see any Curses the enemies have gained for this Mystical Region. Curses are buffs to the enemy that persist until you exit the region, and are gained by the Key type used to open the region, and Curse stages.',
    },
    {
      kind: 'describe',
      elementId: mysticalRegionRewards,
      description:
        'Here you can see the rewards you have earned so far in the Mystical Region. Rewards are gained along with curses in a curse stage. Once you reach the end of the region, you can open these rewards and choose form a selection of items.',
    },
    {
      kind: 'describe',
      elementId: mysticalRegionPortals,
      description:
        'Here are the portals that allow progressing through to the next stage of the region. Only one can be chosen in each stage. Click one now, and battle your way to victory!',
    },
  ],
};
