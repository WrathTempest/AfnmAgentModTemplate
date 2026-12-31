import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianDualCultivationTraits } from './dualCultivationTraits';
import { starDrapedPeakName } from '../../../locations/locationNames';

export const lingxiGianReconciled: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name: 'Reconciled',
  tooltip:
    'You broke what you had and rebuilt it from the ground up. What stands now was tested, and it held.',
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
    duration: 6,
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
    name: 'Second Chances',
    tooltip:
      'Lingxi has asked you to meet her at the Star-Draped Peak. The place where everything began.',
    locationOverride: starDrapedPeakName,
    event: [
      {
        kind: 'text',
        text: `The peak is the same bare rock and driving wind you remember, the formation plates Lingxi set months ago still glowing faintly in the grey light. She is standing at the anchor point with her back to you, one hand resting on the central stone.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"I chose this place for a reason." She does not turn around. "This is where it started. Where I stopped being careful around you."`,
      },
      {
        kind: 'text',
        text: `The wind pulls at her hair and presses your robes flat against your legs, and the formation plates pulse once beneath it, slow and steady.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `Lingxi turns to face you. Her jaw is set and her hands are still, but a muscle in her throat keeps working. "I need to know if this is real. Not guilt. Not because going back is easier than staying apart." Her chin lifts. "If you are here because you want to be here, say so."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm here because there is nowhere else I want to be."`,
            children: [
              {
                kind: 'text',
                text: `Her breath catches and her eyes go bright, lips parting, and for a moment she looks at you the way she did the first time you kissed her on this peak.`,
              },
            ],
          },
          {
            text: 'Close the distance between you.',
            children: [
              {
                kind: 'text',
                text: `You cross the space between the formation plates and take her hand. Her fingers close around yours, tight, and the tension in her shoulders breaks.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Her hand is shaking in yours. "You already know what you did. I am not going to list it." Her fingers tighten. "I am still here. That should be enough."`,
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
            text: `You pull her close and she presses into you, hard, the formation plates flaring around you in sequence as the wind dies to nothing inside the circle. Her forehead drops against your shoulder and her breath comes ragged and warm against your neck.`,
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `Her fingers dig into the front of your robes. "Do not let go." A shaky breath. "Not yet."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: `A formation plate pops behind you and the flare of light makes you both flinch. Lingxi catches your arm, steadying herself.`,
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `Lingxi leans against you, breathing hard. "Somewhere warmer. Next time." Her hand finds yours and holds on.`,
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
        text: `The formation plates settle to a low glow as the wind picks up again. Lingxi is sitting against the anchor stone beside you, her shoulder pressed to yours, watching the light ripple across the underside of the clouds.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'flushed',
        text: `"I will not pretend that the time apart did not happen. It did. It mattered." She turns her head to look at you. "But so does this."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay until sunrise.',
            children: [
              {
                kind: 'text',
                text: `She leans into you, and her hand settles on your knee. The formation light paints slow patterns on the bare stone as the clouds thin overhead, and neither of you moves to leave.`,
              },
            ],
          },
        ],
      },
    ],
  },
};
