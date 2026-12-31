import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';
import { starDrapedPeakName } from '../../../locations/locationNames';

export const closeFriends: CharacterRelationshipDefinition = {
  requiredApproval: 15,
  relationshipCategory: 'Friendly',
  name: 'Close Friends',
  tooltip:
    'A deep bond has formed between you. Aei Ma trusts you with not just her life, but her dreams and fears as well.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `Aei Ma grins wickedly. "Time to show these spirit beasts what we're made of!"`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 7,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 7,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.175,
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
        qiCostReduction: { value: 5, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"That was fun! Come find me when you want to raise more hell."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Star Chasing',
    tooltip: 'Aei Ma seems excited about something at the Star Draped Peak.',
    event: [
      {
        kind: 'location',
        location: starDrapedPeakName,
      },
      {
        kind: 'text',
        text: 'You find Aei Ma perched precariously on the edge of a cliff, her legs dangling over the void as she studies an ancient scroll. She does not look up at your approach, her eyes tracing the text line by line, one finger pressed to the parchment.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Call out a warning about the edge',
            children: [
              {
                kind: 'text',
                text: 'She looks up and flashes you that familiar wild grin, but you notice her shuffle back slightly from the precipice.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                text: `"Always a worrier, aren't you? Come on, sit. The view up here is incredible."`,
              },
            ],
          },
          {
            text: 'Sit beside her',
            children: [
              {
                kind: 'text',
                text: 'You settle next to her on the cliff edge, close enough that your shoulders almost touch. She acknowledges your presence with a quick smile before returning to her study.',
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'For a while, you both sit in comfortable silence. The wind whips around you, carrying the scent of mountain flowers and the distant song of spirit beasts. Below, the world spreads out like a tapestry, its trees, hills, and pagodas nothing but tiny specs from this height.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"You know," she says finally, still focused on the scroll, "most people would have demanded to know what I'm reading by now. Asked why I called them up here. But you... you just sit. You wait."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Keep waiting',
            children: [],
          },
          {
            text: `"I trust you'll tell me when you're ready"`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: "She rolls the scroll slightly, revealing new sections of text. Her fingers trace the characters with reverence, and you notice they're written in an archaic style, the ink faded but still legible.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I found this in a sect's vaults last year." She looks over at you, taking in your incredulous look. "Hey, I read too! After all, checking old records is one of the best ways to find forgotten treasures, left to gather qi over the ages. I almost missed this particular scroll entirely, but something about the paper caught my eye. I've been trying to translate it ever since, and finally..."`,
      },
      {
        kind: 'text',
        text: "She bites her lip. Her hands tighten slightly on the scroll's edges.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I wanted you to be the first to see this. Because if I'm right about what it says... if I'm reading this correctly..." She takes a deep breath, excitement overtaking her hesitation.`,
      },
      {
        kind: 'text',
        text: 'Shifting closer - her shoulder bumping into yours - she spreads the scroll between you, revealing intricate diagrams of celestial trajectories and complex calculations.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"As you know, most falling stars are nothing more than vessels for firmament beasts to travel between the heavens and earth, and wreak havoc on the unfortunate. But some... some are different. Smaller, more compact. A shard of the firmament itself, perhaps."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"This here, apparently, is a map of their landings. Or more accurately, a way to predict when the next one will fall. And, if my rudimentary calculations are correct, the next one should be tonight. Any time now, in fact."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Study the diagrams with her',
            children: [
              {
                kind: 'text',
                text: 'You lean closer to examine the intricate patterns, her hair tickling the side of your face as it flutters in the breeze.',
              },
            ],
          },
          {
            text: `"It sounds dangerous"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"The best discoveries always are," she says with a gleam in her eye. "That's what makes them worth chasing."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: aeiMaName, pose: 'startled' },
      {
        kind: 'text',
        text: 'A flash of light above catches your attention. The faintest streak of amethyst light easily overlooked unless you were actively looking for it.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"There! Just like in the scroll! Quick, help me track its trajectory!"`,
      },
      {
        kind: 'text',
        text: 'Together you plot its course, your hands occasionally brushing as you mark positions on the map. It falls in the lands north of the sect, even your both cultivation-enhanced eyesights unable to follow the specifics of its course.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `Her voice is hushed with wonder. "It's true. That isn't your normal falling star. That's something... special."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Let's find out together"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"You mean that? You'd help me chase this crazy theory?" She says, her eyes lighting with a brilliant intensity.`,
              },
            ],
          },
          {
            text: `"We should tell the Observatory"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'stern',
                text: `She shakes her head fiercely. "No! This is... this is something different. Something special. Something just for us to discover."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I've never shown anyone else this scroll," she admits quietly. "If we do, it will be taken by others. Shared by others. No longer <i>mine</i>." She pauses, then looks at you with a smile. "No longer <i>ours</i>. You get it, don't you? The need to know, to discover, to..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `She shakes her head. "If it was anyone else, I'd keep it to myself. You're the only one I trust enough to share this discovery with. So, {forename}, what do you say? Will you help me chase the stars?"`,
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'text',
        text: 'You spend the rest of the night talking about the star together, theorizing about its purpose. She ends up leaning against your shoulder as the night grows cold, and neither of you mention it.',
      },
    ],
  },
};
