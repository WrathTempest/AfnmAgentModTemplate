import { GameEvent, TriggeredEvent } from '../../types';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { beastWavesAssistedTrophyUnlocked, beastWavesMonth } from '../flags/monthFlags';
import { settlementNames } from '../locations/locationNames';
import { foundationOfTheFortTrophy } from '../items/trophies/foundationOfTheFortTrophy';

const beastWaveAssistTrophyEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'A shout comes from behind you, spinning you around to find its source. A young man is jogging towards you, face red with exertion, waving his arms frantically.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'shouting',
      text: `"Hey! {forename}, wait!" He comes to a stop before you, hands on his knees as he catches his breath. "I've got something for you." He pulls out a small box, before handing it to you. "Your efforts during the beast wave were incredible, people from all over have been speaking nonstop of your alchemical abilities. There are countless who even claim that without your pills, some of those waves could've ended way worse!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'smiling',
      text: `"Not to mention, I'm also one of the fighters who benefited from your pills. That there is just a small token from everyone you've helped."`,
    },
    {
      kind: 'addItem',
      item: {
        name: foundationOfTheFortTrophy.name,
      },
      amount: '1',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'bowing',
      text: `"You are the hero the land needs, an alchemist for the people. Thank you."`,
    },
  ],
};

export const beastWaveAssistTrophyEventTrigger: TriggeredEvent = {
  event: beastWaveAssistTrophyEvent,
  name: 'beastWaveAssistTrophyEventTrigger',
  trigger: `${beastWavesAssistedTrophyUnlocked} == 1 && (month - ${beastWavesMonth}) > 1`,
  screens: ['location'],
  locations: settlementNames,
};
