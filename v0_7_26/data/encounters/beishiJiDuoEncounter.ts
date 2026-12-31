import { getVitalityMultiplier } from '../../util/battleLengthToTTK';
import { LocationEvent } from '../../types';
import { corrupted } from '../../util/corrupted';
import { beishiJiCompanionFlag, beishiJiName } from '../characters/beishiJi/beishiJiFlags';
import {
  genericFemaleCultivator,
  genericFemaleCultivator2,
} from '../characters/genericFemaleCultivator';
import { mausoleumGateName } from '../locations/locationNames';
import { liuMingjie } from '../monsters/tournament/celestialIV/liuMingjie';
import { beishiJiReturnComplete } from './encounterFlags';

//something to do with star landing -- finding beishi helping people -- work together -- companion possible

export const beishiJiCompanionEncounter: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Upon entering the city, you can feel a stifled aura hanging heavily over the busy streets. Everything is rushed and bright as usual, but a sense of worry has impacted everyone.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `You continue forward until you overhear a woman speaking to her friend. "Have you heard, things around the Yanshi Yun island have been getting increasingly more intense lately..."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: `"The greater noble houses keep posting alerts that its all under control, but I've heard from my family that fallen stars are becoming fiercer and the spirit beasts around the world are starting to outpace the geniuses of the houses."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `Leaving their conversation behind, you turn a corner only to stumble into a familiar face.`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'startled',
      text: `"Oh my gosh, I'm sor- OH! {forename}!" She quickly brushes you off before continuing. "I'm sorry, I've been in such a rush recently, my attention was a bit scattered there. It's good to see you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"It's good to see you as well."`,
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"So I wasn't the only one happy with this encounter?" She says, smiling happily.`,
            },
          ],
        },
        {
          text: `"Your new role isn't overworking you right?"`,
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'thoughtful',
              text: `"Oh no no, if anything they are a bit too lax in my opinion. I'm striving to really clean things up here!"`,
            },
          ],
        },
        {
          text: `"I was just wondering how you were doing."`,
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'blushing',
              text: `"You little tease, I'm sure you use that line all the time, how can you say that without getting embarrassed." She says as she laughs.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'serious',
      text: `"Actually, meeting you now is an amazing blessing. You know I work to clean up the rabble of the city right? Well, I work in a small office that receives reports and orders directly from the greater nobles now."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'thoughtful',
      text: `"After hearing what they do constantly, I was dumbfounded. These powerful and just individuals are doing all they can to curb unrest, defend the world's balance, and maintain the various formations and cities that protect the people from the beasts of this world, and yet. These tiny, overconfident, arrogant nobles bring quite a bit of damage to their righteousness."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'serious',
      text: `"That's where my job comes in. I am tasked with investigating and subsequently, 'cleaning up', these lesser nobles. People like the fool who almost ruined me. People who do the same to others, who weren't as lucky as I."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'serious',
      text: `"So, for others like me, and for the nobles who don't deserve to have their name smeared, I do as much as I can now. And this is where you come in. Regrettably, despite my recent advancements, there are still a number of foes who I cannot suppress on my own. So I was hoping you might join me on a little 'date'."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Show me where they are."`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'stern',
              text: `Beishi Ji's answer comes with a sharp nod. "Inside the mausoleum gate. I have the arrest order and six witness statements. I needed someone they couldn't threaten."`,
            },
            {
              kind: 'location',
              location: mausoleumGateName,
            },
            {
              kind: 'text',
              text: `The accused noble is waiting beneath the gate with a celestial technique gathered between both hands. Its white glare washes over Beishi Ji's arrest order. You step beside her. The technique gutters, and the noble drops to both knees hard enough to crack the paving slab.`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'stern',
              text: `Beishi Ji binds the noble's wrists and presses the arrest order into the cracked stone in front of them. "Read it on the way to the cells." She tests the knot, then looks up at you. "That would have taken me all day."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"I want to work with you again. Fallen stars, beasts, nobles—whatever needs doing. Send for me, and I'll come."`,
            },
            {
              kind: 'flag',
              flag: beishiJiCompanionFlag,
              value: `1`,
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"I wouldn't dare turn down such an invitation."`,
          children: [],
        },
        {
          text: `"Now is... not the best time."`,
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"No worries, I've got plenty on the list, so if I catch you again at a better time..."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `"I was hoping you'd say that! Then let's not waste any time, we can go take care of them immediately. The sooner they're dealt with, the quicker their whole operation collapses."`,
    },
    {
      kind: 'location',
      location: mausoleumGateName,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'serious',
      text: `"We've cornered them just within the gates of the city, so I'll 'earn their ire' as these fools like to say, and rush out here for you to help."`,
    },
    {
      kind: 'combat',
      enemies: [corrupted(liuMingjie)],
      victory: [
        {
          kind: 'text',
          text: `With one final deft strike ${beishiJiName} knocks the noble unconscious, putting an end to the engagement.`,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'laughing',
          text: `"<b><i>YES</i></b>! Thank you so much {forename}! I thought this scum was going to be a thorn in my side for a while, but you dealt with this like it was nothing!"`,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'smiling',
          text: `"Anyway, I'll get this sorted, I can handle it from here. But, {forename}, I hope to see you around, maybe we can tag team in the future too?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Of course, I'd love to."`,
              children: [],
            },
            {
              text: `"If I have the time."`,
              children: [],
            },
          ],
        },
        {
          kind: 'flag',
          flag: beishiJiCompanionFlag,
          value: `1`,
          global: true,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'smiling',
          text: `"Then its settled, see you round {forename}."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `A despicably low swipe catches you off guard, before you're blasted back in a flash of celestial brilliance.`,
        },
        {
          kind: 'text',
          text: `${beishiJiName} steps forward finding a blind spot and strikes an impressively accurate blow, finally knocking the noble out.`,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'worried',
          text: `"<i>{forename}</i>! Are you alright??" ${beishiJiName} rushes over to check up on you.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I'm fine."`,
              children: [
                {
                  kind: 'speech',
                  character: beishiJiName,
                  pose: 'stern',
                  text: `"You idiot, learn to accept help." She pulls out some healing pills and a recuperation pill to start patching you up.`,
                },
                {
                  kind: 'changeHp',
                  amount: `${Math.floor(200000 * getVitalityMultiplier(liuMingjie.realm, liuMingjie.realmProgress))}`,
                },
              ],
            },
            {
              text: `Grimace, and nod your head.`,
              children: [
                {
                  kind: 'speech',
                  character: beishiJiName,
                  pose: 'offering',
                  text: `"I'm sorry {forename}, I didn't think they'd be so strong." She pulls out some healing pills and a recuperation pill, and begins to patch you up.`,
                },
                {
                  kind: 'changeHp',
                  amount: `${Math.floor(200000 * getVitalityMultiplier(liuMingjie.realm, liuMingjie.realmProgress))}`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'weary',
          text: `"That dirtbag really roughed us up, but at least we got it sorted. I'm glad you were here {forename}."`,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'smiling',
          text: `"Anyway, I'll get this sorted, I can handle it from here. But, {forename}, I hope to see you around, maybe we can tag team in the future too?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Of course, I'd love to."`,
              children: [],
            },
            {
              text: `"If I have the time."`,
              children: [],
            },
          ],
        },
        {
          kind: 'flag',
          flag: beishiJiCompanionFlag,
          value: `1`,
          global: true,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'smiling',
          text: `"Then its settled, see you round {forename}."`,
        },
      ],
    },
  ],
  rarity: 'resplendent',
  condition: `${beishiJiReturnComplete} == 1 && realm >= 4 && ${beishiJiCompanionFlag} != 1`,
};
