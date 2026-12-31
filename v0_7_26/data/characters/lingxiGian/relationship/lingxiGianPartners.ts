import { CharacterRelationshipDefinition } from '../../../../types';
import { starDrapedPeakName } from '../../../locations/locationNames';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianDualCultivationTraits } from './dualCultivationTraits';

export const lingxiGianPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name: 'Partner',
  tooltip: 'Lingxi Gian is yours, and you are hers. Together you hold the sky.',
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
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.18,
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
            value: 0.231,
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
        control: { value: 0.1, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'stabilizer',
      rarity: 'empowered',
    },
    cooldown: 3,
    supportsJoiningParty: true,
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
    name: 'Lightning Bound',
    tooltip:
      'Lingxi has found something in the old records about Diao Gian and her partner. She wants to try it.',
    locationOverride: starDrapedPeakName,
    event: [
      {
        kind: 'text',
        text: 'The peak is bare rock above the treeline, wind scraping across the stone in long gusts that carry the smell of ozone. Lingxi has set formation plates in a wide circle around the old anchor point, each one inscribed with characters you recognize as having stabilizing properties. She is kneeling at the center, checking the alignment of the last plate, her hair whipping across her face.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'offering',
        text: `"I found something." She stands and brushes grit from her knees, pulling a folded page from her belt. "In the sealed records. A passage about Diao Gian and her partner. Their combined qi could strengthen the formations beyond what either of them could manage alone." She holds up the page, and you can see the ink is old, the characters written in a hand that predates House Gian's current script. "Dual cultivation. That is how they did it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You want us to try?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'examining',
                text: `Lingxi folds the page and tucks it back into her belt. "I want us to do more than try."`,
              },
            ],
          },
          {
            text: `"The formations responded to both of them?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"More than responded. The text describes their combined qi as a single current, stronger than either half." She folds the page carefully. "The formations were designed for that kind of input. Two cultivators, bound together."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `Lingxi's fingers fidget at her side, the only crack in her composure. "The nobles treat dual cultivation as a transaction. A tool for political marriages and bloodline engineering." Her chin lifts. "The records describe something else entirely. A complete joining of qi. It requires trust. Real trust."`,
      },
      {
        kind: 'text',
        text: 'Lightning flickers across the distant sky, pulling light from the formation plates in brief, sharp reflections, and for a moment the wind drops and the peak goes quiet.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `"I have never done this before." Her voice is steady, but her hands have stilled at her sides in the way they do when she is holding something back. "I have never wanted to. Until now."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take her hand.',
            children: [
              {
                kind: 'text',
                text: 'Her fingers close around yours. Where your qi meets, the air between your palms warms.',
              },
            ],
          },
          {
            text: `"I trust you."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                text: `Lingxi reaches for your hand, and her grip is tight. "I know you do. That is why I asked."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi's thumb traces a line across your knuckles. "When I am with you, I do not have to be careful." Her voice drops. "I am tired of being careful."`,
      },
      {
        kind: 'dualCultivation',
        character: lingxiGianName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'text',
            text: 'You pull her close and her composure comes apart under your hands. Her head tips back, her breath catching, and the formation plates flare white around you both as if answering the heat between your bodies.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `"I-" Her fingers dig into your shoulders. A shaky breath. "Do not stop."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'A formation plate cracks behind you and the sudden flare of light makes you both flinch apart. Lingxi catches your arm, steadying herself against you.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `Lingxi presses her forehead against your shoulder, breathing hard. "Somewhere without the plates. Next time." Her fingers curl into the front of your robe. "Please."`,
          },
        ],
        traits: lingxiGianDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'text',
        text: 'The wind picks up again as Lingxi settles against the anchor stone beside you, her shoulder pressed to yours, watching the formation light ripple across the underside of the clouds with her hand resting on your knee.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'flushed',
        text: `"The other anchor points will need the same treatment. There are dozens of them, scattered across the mountains." The corner of Lingxi's mouth twitches. "I suppose we will have to make a habit of this."`,
      },
      {
        kind: 'text',
        text: 'The formation plates cast slow-moving patterns of light across the bare stone as the clouds thin, dawn still hours away.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Stay. The view from here at sunrise is worth the cold."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay.',
            children: [
              {
                kind: 'text',
                text: 'She leans against you, and her breathing slows until you can feel it matching your own.',
              },
            ],
          },
        ],
      },
    ],
  },
};
