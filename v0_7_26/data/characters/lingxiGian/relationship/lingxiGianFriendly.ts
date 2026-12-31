import { CharacterRelationshipDefinition } from '../../../../types/character';
import { shenHendaCityName, shenHendaCityStreetName } from '../../../locations/locationNames';
import { xieGian } from '../../xieGian';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianFriendly: CharacterRelationshipDefinition = {
  requiredApproval: 12,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip: 'Considers you to be a reliable friend and ally.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smug',
        text: `"I can be convinced to lend you some aid. I am the best, after all."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Lead on."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.07,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 1,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.14,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        control: { value: 0.05, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `"While this excursion has been interesting, I have my own life to attend to."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Until fate pushes together again, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Dynasty of the Sky',
    tooltip:
      'The Gian have come out to the city in force, and Lingxi Gian is in the middle of it all.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: shenHendaCityStreetName,
      },
      {
        kind: 'text',
        text: 'The city is abuzz with interest in some great expedition of the Gian, and you are no exception. Heading to the northern gate, you find the area packed to bursting with people, hundreds of cultivators preparing long-distance flying swords and great packs of provisions. At the core of the ground stand a dozen Gian, the rest of the expedition being made up of hired free cultivators or sect disciples from across the land, and at its center stands a tall man, radiating with power and glaring down at Lingxi.',
      },
      {
        kind: 'speech',
        character: xieGian.name,
        pose: 'stern',
        text: `"You are a fool, Lingxi, if you think I'm going to take you on something as important as this." You just about make him out to say, straining your ears and reading his lips. "Go back to your dolls, this is a task for <i>men</i>."`,
      },
      {
        kind: 'text',
        text: `Lingxi's jaw tightens, but her face stays rigid and still. She bows her head and backs away from the group, her eyes catching yours for a moment before she turns and walks away.`,
      },
      {
        kind: 'speech',
        character: xieGian.name,
        pose: 'shouting',
        text: `"Move out!" The man at the head of the group roars, and as one the expedition takes to the sky, quickly shooting up and out of sight behind the clouds above.`,
      },
      {
        kind: 'text',
        text: `Turning, you hurry after Lingxi, catching up to her before she can vanish into the maze that is the city streets.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"{forename}, you haven't caught me at the best time." She says, her voice tight with barely-restrained anger. "Though, it never <i>is</i> a good time after I have met with my father."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What was all that?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"Leishe outbreak, coming from the Yanshi Yun island over the Jade Forest. They need all the help they can get to contain it, and the Gian hold a responsibility for the sky."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"A responsibility?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `Lingxi nods. "Between the houses and the sects there is an agreement on the domain each should maintain. The Gian are the lords of the sky, the Lin the heavens, and the Jinshu the earth. Without our continual efforts, beasts would overrun Linghe in a matter of decades."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `"This duty, however, is growing more and more onerous each day. According to family legend, back in the time of the Azurite Empire you'd have an outbreak every century, maybe less. Now it's every year. Not helped by the fact that there is not a single seventh-realm cultivator to handle the beasts of a similar realm. That whole expedition," She gestures at where the cultivators disappeared into the clouds, "is simply to deal with an outbreak of <i>four</i> beasts. Four."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"And I should be there with them."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Why couldn't you go?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `A grim smile flickers across her face. "Orders of my father, as always. An insufferable prick of a man, he's been like that to me ever since my mother ran off with a Jinshu and got herself killed. No matter what I do it's never enough, and if he had his way I'd be married off to some lecherous lowlife to be a brood-mare in a heartbeat. Every scrap of influence I have gathered has been won with my own blood and sweat."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You don't need his approval. You are amazing as you are."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                text: `"Thank you, {forename}. Your support means a lot."`,
              },
            ],
          },
          {
            text: `"Influence you have won yourself is better than that given."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sad',
                text: `"I guess. But my life would have been so much easier if I had been born a man, or to a different woman. Or to a different father."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `Lingxi sighs again. "Well, no matter his opinions on the matter, I am a Gian. And when I am strong enough, I will be up there, keeping the skies safe as is my duty." She raises a hand to the sky, a flicker of lightning dancing across her fingers. "And I will be the best."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `Turning back to you, a warm smile cracks her cold visage. "Maybe when that time comes, you can come with me."`,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Until then, however, I must get back to training. Till fate pushes us together again, {forename}."`,
      },
    ],
  },
};
