import { Quest } from '../../types';
import { gatekeeperName } from '../characters/characterNames';
import { gateOfSlaughterOpen } from '../locations/coreFormation/gateOfSlaughter';
import { gateOfSlaughterName } from '../locations/locationNames';

export const theNorthernWastes: Quest = {
  name: 'The Northern Wastes',
  description:
    'Entry to the Northern Wastes is forbidden to all but the most experienced adventurers. The gatekeeper will only let you through if you can prove yourself able to survive its dangers.',
  category: 'main',
  failureCondition: gateOfSlaughterOpen,
  steps: [
    {
      kind: 'event',
      hint: 'Challenge the Gatekeeper in the Gate of Slaughter to prove your ability to enter the Northern Wastes.',
      completionCondition: gateOfSlaughterOpen,
      event: {
        location: gateOfSlaughterName,
        steps: [
          {
            kind: 'talkToCharacter',
            character: gatekeeperName,
          },
        ],
      },
    },
  ],
  rewards: [],
};
