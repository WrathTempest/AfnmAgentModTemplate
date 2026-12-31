import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { diaoShuName, gatekeeperName } from '../../characters/characterNames';
import {
  explosiveRelease,
  highPressureForging,
  inducingPressure,
  pressurizedForging,
  rapidRelease,
} from '../../crafting/pressureActions';
import { researchCampName } from '../../locations/locationNames';
import { researchCampExaltedFlag } from './exaltedflags';

const researchCampExaltedEvent: GameEvent = {
  location: researchCampName,
  steps: [
    {
      kind: 'text',
      text: `Your entrance into the camp is intercepted by a guard.`,
    },
    {
      kind: 'speech',
      character: gatekeeperName,
      text: `"Excuse me, {forename}? I received a request from ${diaoShuName} to inform you that she wants to speak with you if you made a visit."`,
    },
    {
      kind: 'text',
      text: `Thanking the guard, you make your way to ${diaoShuName} to find out what could be so important.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Ah! {forename}! You're finally here, perfect!" Diao Shu flashes over to you, grabbing your arm and dragging you over. "This is what its all been about {forename}! The research here has been progressing smoothly, and the losses here are lower than they have been in a while!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What do you mean...?"`,
          children: [],
        },
        {
          text: `"What is all this?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"I'm sorry, I must've gotten a bit too excited and ahead of myself." Steadying herself, Diao Shu continues. "We have astounding news for you {forename}. Your efforts have brought upon us a 'golden age' of research capabilities. This area is not a forgiving place as I'm sure you're well aware by now, but thanks to you, our researchers finally have some breathing room."`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'thoughtful',
      text: `"Simply keeping ourselves alive took so much out of us, let alone making an actual expedition to a ruin. With the momentum and safety you've provided us, our strides have been unmatched! Thankfully we finally have results to show for it, and today as thanks, the findings are yours as well."`,
    },
    {
      kind: 'text',
      text: `${diaoShuName} walks into a tent, before returning with a handful of bound scrolls.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"Not all of these are what our recent findings have earned us, but after assessing the degree of help you've rendered, we decided to gift you a few techniques we've decrypted and transliterated."`,
    },
    {
      kind: 'unlockCraftingTechnique',
      craftingTechnique: rapidRelease.name,
    },
    {
      kind: 'unlockCraftingTechnique',
      craftingTechnique: pressurizedForging.name,
    },
    {
      kind: 'unlockCraftingTechnique',
      craftingTechnique: highPressureForging.name,
    },
    {
      kind: 'unlockCraftingTechnique',
      craftingTechnique: explosiveRelease.name,
    },
    {
      kind: 'unlockCraftingTechnique',
      craftingTechnique: inducingPressure.name,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'researchCampExaltedEvent',
    },
    {
      kind: 'flag',
      flag: researchCampExaltedFlag,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'pointing',
      text: `"Read these over carefully, we believe these techniques can be put to great use if in the right hands. Hopefully this is a fitting reward for the effort you went through. We can't thank you enough {forename}. Take care."`,
    },
    {
      kind: 'text',
      text: `Storing the pile of techniques, you bow before continuing your task at hand.`,
    },
  ],
};

export const researchCampExaltedTrigger: TriggeredEvent = {
  event: researchCampExaltedEvent,
  name: 'researchCampEnterExaltedTrigger',
  trigger: `${flag(researchCampName)} >= 25`,
  locations: [researchCampName],
  screens: ['location'],
};
