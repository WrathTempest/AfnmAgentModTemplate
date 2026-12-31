import { CharacterRelationshipDefinition } from '../../../../types/character';
import { genericFemaleCultivator } from '../../genericFemaleCultivator';
import { genericMaleCultivator3 } from '../../genericMaleCultivator3';
import { genericOldMan2 } from '../../genericOldMan2';
import { ziLiangName } from '../ziLiangFlags';

export const closeFriends: CharacterRelationshipDefinition = {
  requiredApproval: 15,
  relationshipCategory: 'Friendly',
  name: 'Close Friends',
  tooltip:
    'Has come to deeply trust and rely on you, sharing his deepest concerns and hopes. Your support means more to him than he lets on.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Travel together? I'm sure we'll get plenty done!"`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.21,
          scalesWithCharisma: true,
          stat: 'power',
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
        intensity: { value: 0.09, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"I've been away for too long and I'm a bit worried about the situation in the villages. I'll have to take my leave."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Until next time, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Dreams and Reality',
    tooltip: 'Zi Liang seems troubled after returning from helping a group of free cultivators.',
    event: [
      {
        kind: 'text',
        text: "You find Zi Liang in a healer's pavilion, speaking intently with the physician while gesturing to three unconscious cultivators. Their bodies periodically pulse with discordant qi that seems to reject the very air around them.",
      },
      {
        kind: 'speech',
        character: genericOldMan2.name,
        text: `"Another case of resonance sickness? That's the second group this week. I'll do what I can, but..."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'serious',
        text: `"I understand. Thank you." Zi Liang turns and notices you, his expression heavy. "Walk with me?"`,
      },
      {
        kind: 'text',
        text: 'You follow him to a quiet courtyard where broken spiritual tools and shattered pills lie scattered on a table. He picks up one of the fragments, studying it with tired eyes.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'serious',
        text: `"They were trying to break through to Meridian Opening using cold iron needles. It worked, but... their qi, its wrong. Whatever that breakthrough has done to their meridians, it's tearing them apart."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I've never heard of this resonance sickness before."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'stern',
                text: `"The nobles keep it quiet. They claim it's proof that commoners aren't meant to cultivate. That only the methods of the great houses and sects are true paths through the realms." Zi Liang's voice is bitter. "Convenient for them to say, as all those methods cost vast numbers of spirit stones and resources."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Is there no cure?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'weary',
                text: `"None that I've heard of." He sighs. "I've been trying to find a way to stabilize their qi, but it's like trying to hold back a flood with a single hand. Futile."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'A young woman stumbles into the courtyard, her qi fluctuating wildly. The air around her seems to warp and twist, refusing to accept her presence.',
      },
      {
        kind: 'setMultiCharacter',
        left: [ziLiangName],
        right: [genericFemaleCultivator.name, genericMaleCultivator3.name],
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        pose: 'worried',
        text: `"Please... my brother... he tried to use the technique you warned us about. Said he had no choice, that he'd rather die trying than live as nothing..."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"Where is he?" Zi Liang asks, already moving. He glances back at you. "I could use your help with this one."`,
      },
      {
        kind: 'text',
        text: 'Together you rush after the woman, following her to a small dwelling where a young man lies writhing, his qi violently rejecting the world around him.',
      },
      {
        kind: 'speech',
        character: genericMaleCultivator3.name,
        text: `"It burns... the air burns..." The young man gasps between clenched teeth. The wooden floor beneath him has begun to blacken and crack where his qi touches it.`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'offering',
        text: `"I need you to help me stabilize him. My qi alone isn't enough - he's rejecting everything. But maybe together..." He holds out his hand to you, qi gathering in his palm. "Trust me?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Join your qi with his',
            children: [
              {
                kind: 'text',
                text: "Your qi mingles with Zi Liang's, creating a harmonious resonance that slowly envelops the suffering cultivator. The combined flow steadies under your hands, stronger than either of you could manage alone.",
              },
            ],
          },
          {
            text: 'Try to stabilize him separately',
            children: [
              {
                kind: 'text',
                text: 'You both channel qi separately, but the discordant energies clash and spark. Zi Liang quickly adjusts, carefully weaving his qi with yours until they work in harmony.',
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: ziLiangName, pose: 'thoughtful' },
      {
        kind: 'text',
        text: "As you work, you begin to see the problem. The meridian opening technique worked, it is true. It worked far too well. The young man's meridians are open so wide that the qi within his dantian is exploding forth, slowly but surely draining him to nothing. The force of that expulsion tears through him in agonising waves, an effect he will not be able to withstand for long.",
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Let's try closing his meridians"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'startled',
        text: `Zi Liang looks up at you. "You think that'll work? But what..." He shakes his head. "No, you're right. We have to try something."`,
      },
      {
        kind: 'text',
        text: 'Together you slam your qi down into the man, one by one forcing his meridians to close back up. Bit by bit, the flow of qi slows, and the man settles, until finally he lies still, his breathing shallow but steady.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"He'll live, but his cultivation..." Zi Liang shakes his head. "He will never cultivate again. Come on, {forename}, his sister can take it from here."`,
      },
      {
        kind: 'clearCharacter',
      },
      {
        kind: 'text',
        text: 'Back in the courtyard, Zi Liang sits heavily on a bench, the weight of the day evident in his posture.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'angry',
        text: `"It's all just so unfair. Why are the heavens sealed except to those with wealth? Surely there's another path, a better path..." He glances at you, something vulnerable in his expression. "I could use someone I trust to help me understand it all."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You don't have to do this alone any more."`,
            children: [
              { kind: 'pose', character: ziLiangName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'The tension in his shoulders eases, and he gives you a small, steady smile.',
              },
            ],
          },
          {
            text: `"I'd be honoured to help with your research."`,
            children: [
              {
                kind: 'text',
                text: 'He straightens, and the exhaustion in his face gives way to a bright, focused look as he turns to you.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Thank you, {forename}. For everything today. Especially..." He pauses, his gaze going distant for a moment. "Well, just... thank you."`,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'analytics',
        type: 'progression',
        eventName: 'ziLiangSwornSibling',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay and discuss his research',
            children: [
              {
                kind: 'text',
                text: 'You spend the evening talking about cultivation theories and possible solutions. By the time the candles burn low, Zi Liang has filled three pages of notes, glancing up at you between each one.',
              },
            ],
          },
          {
            text: 'Take your leave',
            children: [
              {
                kind: 'text',
                text: 'You stand to go. Zi Liang opens his mouth as if to speak, then closes it and simply nods.',
              },
            ],
          },
        ],
      },
    ],
  },
};
