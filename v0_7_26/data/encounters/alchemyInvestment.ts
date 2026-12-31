import { Quest } from '../../types/quest';
import { genericAlchemistBoy } from '../characters/genericAlchemistBoy';
import { genericAlchemistGirl } from '../characters/genericAlchemistGirl';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { shenHendaCityName } from '../locations/locationNames';

export const alchemyInvesment: Quest = {
  name: 'Alchemist Investment',
  description:
    'A pair of alchemist researchers have asked you for an investment in their research. Return once they are ready to receive the fruits of their labor.',
  category: 'side',
  steps: [
    {
      kind: 'wait',
      months: 1,
      hint: `The alchemists have yet to notify you of their completion.`,
    },
    {
      kind: 'event',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'text',
            text: `Arriving at their newly repaired building, the two present their months of work results to you.`,
          },
          { kind: 'setMultiCharacter', left: [genericAlchemistBoy.name], right: [genericAlchemistGirl.name] },
          {
            kind: 'speech',
            character: genericAlchemistBoy.name,
            pose: 'bowing',
            text: `"Thank you so much for your assistance {forename}! With your help we managed to slightly improve our methods!"`,
          },
          {
            kind: 'speech',
            character: genericAlchemistGirl.name,
            pose: 'weary',
            text: `"And by slightly, we truly do mean slight... However, we did succeed a number of times, and of course, these pills belong to you!"`,
          },
          {
            kind: 'addItem',
            item: ancientFlaringPillMap.pillarCreation,
            amount: '7',
          },
          {
            kind: 'speech',
            character: genericAlchemistGirl.name,
            pose: 'weary',
            text: '"We tried another forty attempts, and these are all of our results. It seems its still more luck than anything else..."',
          },
          {
            kind: 'speech',
            character: genericAlchemistBoy.name,
            pose: 'smiling',
            text: `"Maybe if you see us again, we'll have improved by then."`,
          },
          {
            kind: 'text',
            text: `You collect your things, and clasp your hands in farewell before heading on your way.`,
          },
        ],
      },
      hint: `The alchemists have notified you of the completion of their synthesis.`,
    },
  ],
  rewards: [],
};
