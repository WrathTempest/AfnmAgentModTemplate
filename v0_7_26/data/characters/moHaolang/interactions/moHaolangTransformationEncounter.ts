import { CharacterEncounter } from '../../../../types';
import { moHaolangChibiName, moHaolangName, moHaolangTransformationSeen } from '../moHaolangFlags';

export const transformationEncounter: CharacterEncounter = {
  id: 'moHaolangTransformationSeenEncounter',
  condition: `${moHaolangTransformationSeen} == 0`,
  cooldown: { min: 99999, max: 99999 },
  event: [
    {
      kind: 'text',
      text: `As you approach, ${moHaolangName} looks defeated for a moment before greeting you.`,
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'smiling',
      text: `"Welcome, {forename}. I wondered when this would happen, but looks like my luck is dogshit."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What do you mean?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: moHaolangName,
      text: `"Just a moment, it'll happen any second."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As ${moHaolangName} finishes speaking, a burst of bright qi explodes out from him, forcing you back a few steps and blinding you.`,
    },
    {
      kind: 'text',
      text: `As you right yourself, you find ${moHaolangName} has vanished.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What happened??"`,
          children: [],
        },
        {
          text: `"${moHaolangName}, are you alright!?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: `As you look around in wonder, you hear a higher pitched voice from the ground below.`,
    },
    {
      kind: 'speech',
      character: moHaolangChibiName,
      pose: 'stern',
      text: `"Stop your foolish neck swings, I'm down here."`,
    },
    {
      kind: 'text',
      text: `In a small cloud of still swirling mist, lies a tiny creature. A white wolf cub, lying right where ${moHaolangName} just was.`,
    },
    {
      kind: 'speech',
      character: moHaolangChibiName,
      text: `"When will you catch up. I am ${moHaolangName}. This is just another form people of my race change into following stages of the sun and moon."`,
    },
    {
      kind: 'flag',
      flag: moHaolangTransformationSeen,
      value: `1`,
      global: true,
    },
    {
      kind: 'speech',
      character: moHaolangChibiName,
      pose: 'stern',
      text: `"Despite this appearance, don't think I'm a pushover now. This ancestral form actually elevates my power by a portion, so don't get any ideas."`,
    },
    {
      kind: 'speech',
      character: moHaolangChibiName,
      text: `"This happened sooner than I'd like, but it is what it is. Anyway, I'm busy, I still have things to do. Bye, {forename}."`,
    },
    {
      kind: 'text',
      text: `Still at a slight loss from what you just witnessed, you watch as ${moHaolangName} <s>esca-</s> leaves to continue his tasks.`,
    },
  ],
};
