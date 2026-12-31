import { CharacterRelationshipDefinition } from '../../../../types';
import { createQuestionAnswerList } from '../../../../util/createQuestionAnswerList';
import { tombOfLuBuLinName } from '../../../locations/locationNames';
import { genericFemaleCultivator } from '../../genericFemaleCultivator';
import { genericMaleCultivator } from '../../genericMaleCultivator1';
import { inheritancePieceTotal, jiaohuaLinName } from '../jiaohuaLinFlags';

export const acquaintance: CharacterRelationshipDefinition = {
  requiredApproval: 10,
  relationshipCategory: 'Friendly',
  name: 'Acquaintance',
  tooltip:
    'Intrigued by your help exploring the inheritance, but still testing your trustworthiness.',
  progressionEvent: {
    name: 'Hidden Meanings',
    tooltip: 'Jiaohua Lin has made a discovery about the inheritance fragments.',
    locationOverride: tombOfLuBuLinName,
    event: [
      {
        kind: 'text',
        text: 'The central courtyard of the tomb has been transformed into an impromptu study hall. Nearly two dozen cultivators sit in a circle, poring over texts and fragments, while at the center Jiaohua Lin moves between them, her golden hair catching the light as she leans over to examine their work.',
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        text: `"Princess, I think I've found something in this section about-"`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        pose: 'shouting',
        text: `"Princess Lin! This form here, could it be-"`,
      },
      {
        kind: 'text',
        text: 'The calls for her attention overlap and blend together as she moves between them, offering encouragement and guidance. Then her eyes fall on you, and her smile sharpens.',
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Everyone, thank you for your help today. We'll continue this tomorrow." She raises her voice over the protestations. "No, no, I insist. You've all done wonderful work."`,
      },
      {
        kind: 'text',
        text: 'As the crowd reluctantly disperses, you catch more than a few resentful glances thrown your way. Jiaohua is already gathering specific papers from the scattered piles, her attention elsewhere.',
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${inheritancePieceTotal} >= 1`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                text: `"Perfect timing! Come, come, look at this. Between all their efforts, and the fragments you've brought me, I've noticed something strange in the patterns."`,
              },
            ],
          },
          {
            condition: `1`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                text: `"Perfect timing! Come, come, look at this. Between all their efforts, I've noticed something strange in the patterns."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
      {
        kind: 'text',
        text: "Moving closer, you see the formation fragments have been transcribed onto papers by multiple hands, translations and notes filling every available space, with Jiaohua's elegant script marking corrections and connections between them. All in all it's a very impressive attempt to map out the complexity of the formation that powers the tomb.",
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'pointing',
        text: `"You see here?" She points to a particular section. "It's different. Most of the formation, from what we've determined, is about producing the echoes and illusions that challenge those that enter. But this section... this section is about sealing something away."`,
      },
      ...createQuestionAnswerList(
        'questions',
        [
          {
            question: `"All these people just volunteered their aid?"`,
            answer: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `"Oh, they're ever so helpful." She says with an airy wave. "They see patterns I might miss, do the groundwork. But they don't see the bigger picture. Not like we do."`,
              },
            ],
          },
          {
            question: `"What's sealed in there?"`,
            answer: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"That's the fascinating part. I don't know." She smiles. "Isn't that delightful? All of my power, all of my influence, and it is currently out of my reach."`,
              },
            ],
          },
        ],
        {
          question: `"So where do we go from here?"`,
          answer: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"We continue collecting shards and transcribing. With enough, we might even be able to figure out how to pierce deeper into the inheritance."`,
            },
          ],
        },
        true,
      ),
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'thoughtful',
        text: `"Most of my family, and most of the world, thinks this inheritance is just about power - techniques, treasures, that sort of thing. But I know it is more. I do not think for an instant that the great celestial emperor would do all... this for something as mundane as delivering treasures to his descendants. No, there is an important answer in here, and I am going to find it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Shouldn't you tell your family about this?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'laughing',
                text: `"Ha!" She lets out a small laugh. "And let them take the joy of uncovering something new for myself from me? No, this will be my mystery to uncover. And yours, if you're interested."`,
              },
            ],
          },
          {
            text: `"What do you need from me?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"Keep helping me explore the deeper regions. All these helpers are wonderful for transcription, but you... you're the only one I trust to actually dive into the dangerous parts with me."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"You know, I've approached quite a number of cultivators over the years to aid me in this. You are the first to actually <i>deliver</i>, instead of just fawn around me for favour. Together, I think we actually have a chance of uncovering the truth."`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"I should get back to managing my little worker army. But thank you, for all your help. We'll talk again soon, I'm sure."`,
      },
    ],
  },
};
