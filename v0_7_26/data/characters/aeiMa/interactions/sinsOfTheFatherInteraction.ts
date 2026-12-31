import { TalkCharacterInteraction } from '../../../../types';
import { shenHendaCityName, shenHendaCityStreetName } from '../../../locations/locationNames';
import { heitenThugs } from '../../../monsters/aeiMa/heitenThug';
import {
  sinsOfTheFather,
  sinsOfTheFatherRescueComplete,
} from '../../../quests/aeiMa/sinsOfTheFather';
import { thug } from '../../thug';
import { aeiMaName } from '../aeiMaFlags';

export const sinsOfTheFatherQuestGiven = 'sinsOfTheFatherQuestGiven';

export const sinsOfTheFatherInteraction: TalkCharacterInteraction = {
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: 'You find Aei Ma standing in the middle of the street, her eyes fixed on a building across the way. She looks troubled. As you approach, she turns to you, her expression softening.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Is there something bothering you?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'shrugging',
      text: `Aei Ma shrugs, a frown settling back onto her face. "Just... Memories. Promises. I don't know. It's nothing."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You can tell me if you want."`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Thank you, {forename}. I know I can trust you with anything."`,
            },
          ],
        },
        {
          text: 'Stay silent.',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'You wait for a moment as she gathers her thoughts, her gaze distant. Eventually, she speaks.',
    },
    {
      kind: 'speech',
      character: aeiMaName,
      text: `"I grew up here, you know. In Shen Henda. In <i>there</i>." She gestures to the building she was staring at.`,
    },
    {
      kind: 'text',
      text: "A huge sign hangs over it, giant golden letters that spell out '<b>Lianjin Shu</b>'. Two tough-looking men stand outside, arms crossed, watching the street, glowering at any passer-by that meanders too close. No windows are visible from the street, and the door is solid wood, reinforced with iron. It couldn't be a less inviting place if it tried.",
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Are your parents in there?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'worried',
      text: `Aei Ma grimaces. "My father is. My mother... she's gone. One day she was one of the most powerful cultivators in the city, a prodigy free cultivator who reached the sixth realm. The next, she just... vanished. No one knows what happened to her, let alone me."`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"With her gone, the vultures struck within weeks. Demanding this or that, things of hers they each insisted they were promised. Hundreds of them. It took barely a week for me to be left with nothing. I had to leave, and go to... <i>him</i>. My <i>father</i>." She says the word almost like it's a curse.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Not on great terms with him, I take it?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'angry',
      text: `"Why my mother lowered herself to sleep with him, I'll never know. He's a coward, a bully, and what his organisation does... it's everything a cultivator should stand against. It's why I applied to join the sect and left, all those years ago."`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'stern',
      text: `"I swore to myself, swore to <i>him</i>, that I would never return. Yet here I am, and I can't help but feel... I don't know. I don't know what I feel."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What exactly does your father do?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"My father's organisation, they prey on the weak. Miracle elixirs, cultivation techniques, breakthrough pills, all promising a way to ascend to the next realm with ease. Those who utilize them become addicted to the power, paying greater and greater sums to keep their cultivation going. Then, when their funds inevitably run out, my father's organisation swoops back in, demanding payment in other ways."`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'stern',
      text: `"It produces a cycle of crime that tears families apart, that rots the city at its core. And at the center of this web of deceit is where my father sits, pulling the strings, growing fat and rich off the suffering of others. I can't stand it, and I can't stand that I allowed myself to work as one of his enforcers for even a day, let alone the years that I gave to him."`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"No. This ends today."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Do you want to go inside?"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'thoughtful',
              text: `Aei Ma thinks for a moment, then nods her head. "Yes. Yes, I've come this far, I'm not that weak-willed girl that was suckered into doing his dirty work. I have strength now, I can put a stop to this."`,
            },
          ],
        },
        {
          text: `"Do you want to leave?"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'thoughtful',
              text: `Aei Ma thinks for a moment, then shakes her head. "No. No, I've come this far, I'm not that weak-willed girl that was suckered into doing his dirty work. I have strength now, I can put a stop to this."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'worried',
      text: `"I, uh. Would appreciate some support. {forename}, would you mind coming in with me?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I have your back, always."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'smiling',
      text: `"Thank you. That means more to me than you know." Aei Ma says with a warm smile.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"Well then, let's do this." Squaring her shoulders, Aei Ma turns to the building, takes a deep breath, and strides forward.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [aeiMaName],
      right: [thug.name],
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'angry',
      text: `"Back off, lady. This place is none of your business." One of the guards snarls as Aei Ma approaches, holding one beefy hand up towards her.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'stern',
      text: `"Actually I think it is. Go tell Baotu that Aei Ma is here to see him. Tell him his daughter is back."`,
    },
    {
      kind: 'speech',
      character: thug.name,
      text: `"You Baotu's daughter?" One of the thugs says, looking to the other with a strange expression. "If you ain't lying, then we'll take you to him."`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"Good, lead on then." Aei Ma says, stepping between the guards. "I assume he's still in-"`,
    },
    {
      kind: 'text',
      text: 'Between one breath and the next, the thug lashes out with an elbow, smashing Aei Ma in the back of the head and sending her slamming into the wall. Spinning, the other thug leaps towards you, his face twisted into a snarl.',
    },
    {
      kind: 'teamUp',
      character: aeiMaName,
    },
    {
      kind: 'combat',
      enemies: heitenThugs,
      numEnemies: 2,
      victory: [
        {
          kind: 'setCharacter',
          character: aeiMaName,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'angry',
          text: `"How dare you, you scum!" Aei Ma shrieks, unleashing a torrent of energy that falls upon the two thugs like a judgement from the heavens. When it clears, only smoking chunks of flesh are left behind.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'weary',
          text: `Breathing heavily, she turns and stumbles to lean against you. "That was... unexpected. Thank you, {forename}."`,
        },
        {
          kind: 'approval',
          character: aeiMaName,
          amount: '2',
        },
      ],
      defeat: [
        {
          kind: 'setCharacter',
          character: aeiMaName,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'angry',
          text: `As you fall, Aei Ma explodes into a whirlwind of fury. "How dare you, you scum!" She shrieks, unleashing a torrent of energy that falls upon the two thugs like a judgement from the heavens. When it clears, only smoking chunks of flesh are left behind.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'weary',
          text: `Breathing heavily, she turns and helps you back to your feet. "{forename}, are you alright?"`,
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'stern',
      text: `"Come on, let's go see what my <i>father</i> has to say for himself." Turning, she slams open the door and steps inside. You follow her, only to stop dead.`,
    },
    {
      kind: 'text',
      text: 'The building inside has been destroyed. Doors hang from their hinges, papers are strewn across the floor. Long bloodstains spatter the walls, interspersed with burn marks and jagged rents.',
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'startled',
      text: `"What the...?" Aei Ma says, her voice barely a whisper. "What happened here? My father, the organisation. How could they be... Come on, {forename}, his office was upstairs."`,
    },
    {
      kind: 'text',
      text: 'Together you race along the corridor and up the stairs, taking them two at a time. The scenes of devastation continue on the first floor, with not a single room you pass being untouched. Whatever happened to this place, it was thorough.',
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'worried',
      text: `"Shit." Aei Ma curses as she skids to a halt within a larger room at the end of the corridor. "He's gone."`,
    },
    {
      kind: 'text',
      text: 'The room is just as destroyed as the rest, a large ornate desk that would have once dominated lying broken into two pieces against the far wall. The bookshelves to either side similarly been torn down, and the books that would have once lined them torn to shreds.',
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'worried',
      text: `"Is he... Is he dead?" Aei Ma whispers, her voice low.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"There's no bodies, anywhere in the building. That means someone got out, at least."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'serious',
      text: `"Yes. Yes you're right. He's a tough bastard, he isn't going to be so easy to put into the ground. I'll go put some feelers out, see if I can find out what happened here."`,
    },
    {
      kind: 'quest',
      quest: sinsOfTheFather.name,
    },
    {
      kind: 'flag',
      flag: sinsOfTheFatherQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'smiling',
      text: `"Thank you, {forename}. You are always there for me. I swear, if you need anything in the future, I will be there for you too."`,
    },
  ],
  condition: `${sinsOfTheFatherQuestGiven} == 0 && ${sinsOfTheFatherRescueComplete} == 0`,
  notifyCondition: '1',
  locations: [shenHendaCityName],
};
