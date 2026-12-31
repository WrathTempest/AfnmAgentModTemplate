import { GameEvent, TriggeredEvent } from '../../types/event';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { beastWavesMonth, beastWavesTrophyUnlocked } from '../flags/monthFlags';
import { settlementNames } from '../locations/locationNames';
import { shieldAgainstTheWaveTrophy } from '../items/trophies/shieldAgainstTheWave';

const beastWaveTrophyEvent: GameEvent = {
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
      text: `"Hey! {forename}, wait!" He comes to a stop before you, hands on his knees as he catches his breath. "I've got something for you." He pulls out a small box, before handing it to you. "Your efforts during the beast wave were incredible, people from all over have been saying how instrumental you were, and banded together to get you this as a small token of their appreciation."`,
    },
    {
      kind: 'addItem',
      item: {
        name: shieldAgainstTheWaveTrophy.name,
      },
      amount: '1',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'bowing',
      text: `"You are the hero the land needs. Thank you."`,
    },
  ],
};

export const beastWaveTrophyEventTrigger: TriggeredEvent = {
  event: beastWaveTrophyEvent,
  name: 'beastWaveTrophyEventTrigger',
  trigger: `${beastWavesTrophyUnlocked} == 1 && (month - ${beastWavesMonth}) > 1`,
  screens: ['location'],
  locations: settlementNames,
};
