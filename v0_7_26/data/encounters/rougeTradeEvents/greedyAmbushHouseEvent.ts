import { LocationEvent } from '../../../types';
import { freeCultivatorRogueFemale3 } from '../../characters/rogueTradeHub/freeCultivatorRogueFemale3';
import { freeCultivatorRogueMale } from '../../characters/rogueTradeHub/freeCultivatorRogueMale';
import { freeCultivatorRogueMale3 } from '../../characters/rogueTradeHub/freeCultivatorRogueMale3';
import { greedyFreeCultivatorRogueFemale } from '../../monsters/rogueTradeHub/greedyFreeCultivatorRogueFemale';
import { greedyFreeCultivatorRogueMale } from '../../monsters/rogueTradeHub/greedyFreeCultivatorRogueMale';
import { greedyFreeCultivatorRogueMale2 } from '../../monsters/rogueTradeHub/greedyFreeCultivatorRogueMale2';
import { rogueHouseAcquired } from '../encounterFlags';

export const greedyAmbushHouseEvent: LocationEvent = {
  rarity: 'transcendent',
  condition: `${rogueHouseAcquired} != 1`,
  triggerChance: 0.04,
  event: [
    {
      kind: 'text',
      text: `While spending time between shops, you rest for a moment within an alley. As you are assessing your next tasks, you notice the nearby sounds have stopped. No bustling footsteps, nor voices calling out requests. Startled, you move to exit and see whats going on when you are stopped by three people.`,
    },
    { kind: 'setMultiCharacter', left: [freeCultivatorRogueMale.name], right: [freeCultivatorRogueMale3.name] },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale.name,
      text: `"Woah, easy there. No need to leave just yet. We wanted to have a word with you."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale3.name,
      text: `"I saw you shuffling through some interesting stuff, and I felt we should create an environment where we could do some... business."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale.name,
      pose: 'smiling',
      text: `"We've got quite the offer, and I'm certain you'll love the options."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"And who's the third, that woman?"`,
          children: [
            {
              kind: 'speech',
              character: freeCultivatorRogueMale3.name,
              text: `"Oh, just ignore her, she's just making sure the business goes through without a hitch."`,
            },
          ],
        },
        {
          text: `"'Business' offer, huh?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale.name,
      pose: 'smiling',
      text: `"Yes! Now for the offer... <i>We'll</i> put in a good word with our friends, and <i>you'll</i> part with your spatial ring."`,
    },
    {
      kind: 'text',
      text: `Both man laugh disgustingly, before continuing.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale3.name,
      text: `"See? I told you it'd be good business! You can refuse of course, but then our boss will have to help us... convince you."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueFemale3.name,
      text: `"I'm sick of this joke, hurry it up, the streets can't be blocked for long."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale.name,
      text: `"Ohhh, sorry kid, boss just pushed the agenda forward. Seems we'll have to take that ring early, you won't mind, right?"`,
    },
    {
      kind: 'combat',
      enemies: [
        greedyFreeCultivatorRogueMale,
        greedyFreeCultivatorRogueMale2,
        greedyFreeCultivatorRogueFemale,
      ],
      victory: [
        {
          kind: 'text',
          text: 'The men stumble back and slump against the alley wall, barely staying conscious while holding their wounds. The woman backpedals and quickly holds her hand up.',
        },
        {
          kind: 'speech',
          character: freeCultivatorRogueFemale3.name,
          pose: 'bowing',
          text: `"Stop, stop, stop! Spare us! Here, take this, just please leave us alive. We've never killed anyone, we are just trying to meet quotas for our boss, otherwise he <i>will</i> kill us."`,
        },
        {
          kind: 'text',
          text: `The woman tosses over a bamboo tube and within you find keys and a paper.`,
        },
        {
          kind: 'flag',
          flag: rogueHouseAcquired,
          value: `1`,
          global: true,
        },
        {
          kind: 'speech',
          character: freeCultivatorRogueFemale3.name,
          text: `"Thats an old house and courtyard that's been vacant in the city for decades. No one owns it, and I've kept these keys with the thought of using it myself. I just never had the time to relax with our boss..."`,
        },
        {
          kind: 'text',
          text: `The woman quickly slaps her companions awake and they drag themselves out of the alley as you ponder your peculiar gain.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `You stumble back and fall into the streets from the alleyway. Just as the leader steps forward to rob you of your belongings, you hear the sounds of footsteps approaching.`,
        },
        {
          kind: 'text',
          text: `The woman's face pales and she grabs her companions and dashes away. Trying to avoid a messy explanation, you collect yourself and rush away as well.`,
        },
      ],
    },
  ],
};
