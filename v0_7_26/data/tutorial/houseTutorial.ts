import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';

export const houseTutorial: Tutorial = {
  name: 'houseTutorial',
  autoStart: true,
  contexts: [tutorialContexts.house],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is a home. A place for you to rest and meditate away from the dangers of the world.',
    },
    {
      kind: 'general',
      description:
        'A home has a number of different functions. You can store items. You can view your acquired trophies. You can also meditate to gain qi and passive buffs for a period time.',
    },
    {
      kind: 'general',
      description:
        'Some homes also have space to construct additional rooms. These can give a wide variety of benefits, such as extra meditation buffs, buffs to crafting in the room, and much more.',
    },
  ],
};
