import { GameEvent, TriggeredEvent } from '../../types/event';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { tombOfLuBuLinName } from '../locations/locationNames';
import { voidKeyIII } from '../mysticalRegion/keys/voidKey';

const tombOfLuBuLinEnter: GameEvent = {
  location: tombOfLuBuLinName,
  steps: [
    {
      kind: 'text',
      text: 'It is a strange atmosphere that greets you within the tomb. Instead of the sombre bleakness you expected, given the valley surrounding it, instead the tomb is filled with bustling cultivators. Dozens of men and women, each oozing with power so potent you can almost taste it, move in and out of the complex of buildings surrounding its central courtyard. A number of merchants have also set up shop to the side, furiously flogging their wares to any passerby.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"Hey there." A woman says, approaching you. "You seem new here, first time at the tomb?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"How can you tell?"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `She smiles. "Standing still right in the middle of the gate is a bit of a giveaway. But don't worry, I'm a regular here, I can show you the ropes, if you like."`,
            },
          ],
        },
        {
          text: `"Yes"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'stern',
              text: `"I thought so. But don't worry, I'm a regular here, I can show you the ropes, if you like."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's in it for you?"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"A distraction from my boredom? There's only so many times you can run the same Mystical Region before it starts to get old. I wish I could just break through already but... The journey through the realms is challenging, as I'm sure you're aware." She ends with a slight laugh.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'stern',
              text: `"Anyway, you aren't yet done with all this, so come, I'll give you the rundown on how it all works."`,
            },
          ],
        },
        {
          text: `"Yes please"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"Excellent! Then come, I'll give you the rundown on how it all works."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'She leads you into the tomb complex itself, gesturing at the various buildings you pass.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"You see the sigils above each door? They indicate what realm you will need to be to access it, and the key you need to use to open a Mystical Region within. If you try to enter the wrong tier, the region will simply spit you back out. You do <i>not</i> want to experience that, believe me."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'offering',
      text: `Eventually, you stop before a building. "Here, this is the one you will want when you are ready. Everyone starts with one of these." She hands you a small device.`,
    },
    {
      kind: 'addItem',
      item: {
        name: voidKeyIII.name,
      },
      amount: '1',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"That's a key that opens a Mystical Region, simply pop it into the pedestal inside and step through the portal that forms within."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What do I owe you for the key?"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"Nothing, it's a gift. The key is useless to me anyway, given my realm, so it might as well go to someone who can use it."`,
            },
          ],
        },
        {
          text: `"Thank you"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"You're welcome, I hope you have fun in there!"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'tombOfLuBuLinEnter',
    },
    {
      kind: 'text',
      text: 'With a final smile and wave, the cultivator leaves you alone.',
    },
  ],
};

export const tombOfLuBuLinEnterTrigger: TriggeredEvent = {
  event: tombOfLuBuLinEnter,
  name: 'tombOfLuBuLinEnterTrigger',
  trigger: '1',
  screens: ['location'],
  locations: [tombOfLuBuLinName],
};
