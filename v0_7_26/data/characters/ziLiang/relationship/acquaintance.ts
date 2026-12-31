import { CharacterRelationshipDefinition } from '../../../../types/character';
import { genericOldMan } from '../../genericOldMan';
import { ziLiangName } from '../ziLiangFlags';

export const acquaintance: CharacterRelationshipDefinition = {
  requiredApproval: 10,
  relationshipCategory: 'Friendly',
  name: 'Acquaintance',
  tooltip:
    'Somewhat skeptical, and still a little jealous of sect disciples, but pleasantly surprised with your empathy. Interact more with Zi Liang to earn his approval.',
  progressionEvent: {
    name: 'Lonesome Warrior',
    tooltip:
      'Zi Liang is helping an elderly man with a collapsed roof. Perhaps he could use a hand?',
    event: [
      {
        kind: 'text',
        text: 'You notice Zi Liang standing in an alley adjoining the street, dusting off a frightened-looking old man. As you approach, Zi Liang looks up, grins, and waves you over.',
      },
      {
        kind: 'text',
        text: `Now that you are closer, you can deduce now that the corner of the building had toppled in on itself. By the look of things, the old man is lucky to have escaped the accident with his life.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Is he alright?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'smiling',
                text: `"Enough to complain my ears off." He says with a tight smile.`,
              },
            ],
          },
          {
            text: `"What happened here?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"He almost got crushed under that rubble, but I pulled him out of the way, and his first worry? How he's gonna fix his house."`,
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'examining',
        text: `You see the old man running his hands through his hair, mumbling all the while. "My house, my home! H-how am I going to pay for this... After the funeral, I have nothing left..."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"It seems he just spent all of his money sending his recently passed wife off, so he's in a bit of a dilemma."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'serious',
        text: `"I've got time now, so I'm going to clean this up and repair the roof for him, do you mind lending a hand?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I can't just leave after seeing all of this."`,
            children: [],
          },
          {
            text: `"I'd be happy to help out."`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: `You join Zi Liang in clearing the rubble. The work is hard and tiring, but Zi Liang's irrepressible energy keeps you on track, and together you slowly make headway and clear space to place new lumber beams. Planks donated by the man's neighbours are quickly added to it, and step by step the house retakes its original form.`,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      { kind: 'pose', character: ziLiangName, pose: 'weary' },
      {
        kind: 'text',
        text: 'Just when twilight creeps into the sky, the building is finally completed. Zi Liang gives you a grin and a thumbs up, before the pair of you go to retrieve the old man and tell him the good news.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `The old man, on the verge of tears, bows repeatedly at the sight of his repaired home. "Great immortals, to help one such as myself, I can't thank you enough."`,
      },
      {
        kind: 'text',
        text: `With the task done, Zi Liang and you bid your farewell to the old man, and head back to the street.`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"It was a lot of work, but knowing at the end of the day we helped someone, it makes it all worth it. Thank you for your assistance today, it was grueling, boring work, for cultivators like us. I appreciate you persisting even past sundown for something so mundane." He smiles and gives you a thumbs up.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"It was nothing, you asked for help after all"`,
            children: [],
          },
          {
            text: `"You're welcome"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I'm really impressed with you, helping someone you didn't even know. Thank you again. Take care, {forename}."`,
      },
    ],
  },
};
