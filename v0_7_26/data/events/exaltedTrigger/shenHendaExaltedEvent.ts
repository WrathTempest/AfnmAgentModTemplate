import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { genericAlchemistBoy } from '../../characters/genericAlchemistBoy';
import { celadonFlameBrewersName, shenHendaCityName } from '../../locations/locationNames';
import { alchemistBuyerDecline, shenHendaCityExaltedFlag } from './exaltedflags';
import { alchemistPairMet } from '../../encounters/encounterFlags';

const shenHendaExaltedEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: `Shortly after entering the grand gates, you catch the sounds of destruction and rage floating down an alley way. Making your way over, you find a bedraggled alchemist fuming, huffing, and puffing.`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'worried',
      text: `"Oh great, and now a crowd will gather too shortly. <b><i>BLAST THIS DAY!!</i></b>"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${alchemistPairMet} == 1`,
          children: [
            {
              kind: 'text',
              text: `He turns sharply toward the sound of footsteps, arm raised to wave off whoever has come close. His arm drops when he sees your face.`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              text: `"You were at the flaring pill explosion." He blows a breath out through his nose. "Well, I suppose you've seen me make a mess before. Today is simply a bigger mess than usual."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's happened?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'worried',
      text: `"Maybe this is what my future entails, telling tales of my heights, and crying my woes of my lows..."`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      text: `"If you <i>have</i> to know, the ${celadonFlameBrewersName} have stripped me of my guarantee in the city. Now all my old customers no longer trust my product. All this because I cannot grow <i>"adequate herbs"</i>, need they ruin me like this?!"`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'smiling',
      text: `"Wait... I can still profit from this... How about this, I'll give you my herb garden. In return, I'll come asking for ingredients from time to time. You just have to sell to me for a discount."`,
    },
    {
      kind: 'text',
      text: `Before you have time to respond, the man shoves the key in your hands and runs off.`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shenHendaExaltedEvent',
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'flag',
      flag: shenHendaCityExaltedFlag,
      value: `1`,
      global: true,
    },
    {
      kind: 'flag',
      flag: alchemistBuyerDecline,
      value: `0`,
      global: true,
    },
    {
      kind: 'text',
      text: `Stunned and confused, and more so unsure how this man will contact you again you look up to see a somewhat trashed herb garden. After some quick tidying up, you have a neat place once more. Whats more, you realize its tucked into a beautiful and quiet corner of the city.`,
    },
  ],
};

export const shenHendaExaltedEventTrigger: TriggeredEvent = {
  event: shenHendaExaltedEvent,
  name: 'shenHendaExaltedEventTrigger',
  trigger: `${flag(shenHendaCityName)} >= 25`,
  locations: [shenHendaCityName],
  screens: ['location'],
};
