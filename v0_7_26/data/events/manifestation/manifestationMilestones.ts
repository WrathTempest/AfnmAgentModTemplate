import { tr } from '../../../util/translation';
import type { EventStep } from '../../../types/event';
import {
  MANIFESTATION_FOCUS_VALUE_AGENCY,
  MANIFESTATION_FOCUS_VALUE_CREATIVITY,
  MANIFESTATION_FOCUS_VALUE_EMPATHY,
  MANIFESTATION_PENDING_ASPECT_AGENCY,
  MANIFESTATION_PENDING_ASPECT_CREATIVITY,
  MANIFESTATION_PENDING_ASPECT_EMPATHY,
  MANIFESTATION_SET_FOCUS,
} from '../../../store/slices/manifestation/manifestationFlags';
import { MANIFESTATION_CHARACTER_NAME } from '../../../util/buildManifestationCharacter';

/**
 * Builders for manifestation milestone event sequences.
 *
 * All text is gender-neutral by design: subjects are the manifestation's
 * name or the player ('you'); pronouns are 'they/them/their' when needed.
 *
 * Each builder returns `EventStep[]` to be wrapped in a GameEvent for
 * `startEvent`.
 *
 * Choices set flags that `drainManifestationChoiceFlags` consumes on the
 * next tick; flag names and value encoding live in `manifestationFlags.ts`.
 */

// ====================================================================
// BIRTH
// ====================================================================

export const buildManifestationBirthSteps = (manifestationName: string): EventStep[] => [
  {
    kind: 'text',
    text: tr(
      'You press the figment outward through your qi. The qi pours from you in a bright current and pools on the ground at arm’s reach, then thickens, takes shape, takes weight. Where it gathered, {name} stands and draws their first breath.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'text',
    text: tr(
      '{name} lifts both hands and turns them one way, then the other, then closes them into fists at their sides. They take a single step toward you, stop, and look at your face.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'speech',
    character: MANIFESTATION_CHARACTER_NAME,
    text: tr(
      'I have a shape of my own now. What would you have me learn first?',
      undefined,
      'manifestation-event',
    ),
  },
  {
    kind: 'choice',
    choices: [
      {
        text: tr('"Make things. Find your craft."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will go out and learn how the world bends. Thank you for the start.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_CREATIVITY,
            value: '3',
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_CREATIVITY,
          },
        ],
      },
      {
        text: tr(
          '"Learn from the people you meet. Listen first, act second."',
          undefined,
          'manifestation-event',
        ),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'I will sit with them, then, and carry their stories.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_EMPATHY,
            value: '3',
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_EMPATHY,
          },
        ],
      },
      {
        text: tr(
          '"Learn your own strength. Act on your own judgement."',
          undefined,
          'manifestation-event',
        ),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will go and act on my own, with you in my mind.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_AGENCY,
            value: '3',
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_AGENCY,
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: tr(
      '{name} dips their head to you, turns, and walks off at a steady pace.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
];

// ====================================================================
// ASPECT FILLED (CREATIVITY / EMPATHY / AGENCY)
// ====================================================================

export const buildAspectFilledCreativitySteps = (manifestationName: string): EventStep[] => [
  {
    kind: 'text',
    text: tr(
      '{name} finds you with both hands out, holding a folded cloth bundle. The fabric is worn at the corners and marked with road dust.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'speech',
    character: MANIFESTATION_CHARACTER_NAME,
    text: tr(
      'I wanted you to see this. It took me a long time, and it is rough in places, but I made every part myself.',
      undefined,
      'manifestation-event',
    ),
  },
  {
    kind: 'choice',
    choices: [
      {
        text: tr('"Honest work is enough."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will keep working at it, slow and honest.',
              undefined,
              'manifestation-event',
            ),
          },
        ],
      },
      {
        text: tr('"Show me how you made it."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr('Sit with me. The trick is to go slow.', undefined, 'manifestation-event'),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_EMPATHY,
            value: '1',
          },
        ],
      },
      {
        text: tr(
          '"Take it to someone who needs it. I have enough."',
          undefined,
          'manifestation-event',
        ),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'I will. There is someone I have been thinking of.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_AGENCY,
            value: '1',
          },
        ],
      },
    ],
  },
];

export const buildAspectFilledEmpathySteps = (manifestationName: string): EventStep[] => [
  {
    kind: 'text',
    text: tr(
      'You find {name} sitting beside a stranger, both of them quiet. {name} stands at your approach and crosses to you with soft, careful steps.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'speech',
    character: MANIFESTATION_CHARACTER_NAME,
    text: tr(
      'Most people only need someone beside them. That has been the hardest part to learn.',
      undefined,
      'manifestation-event',
    ),
  },
  {
    kind: 'choice',
    choices: [
      {
        text: tr(
          '"That is a hard thing to learn. I am proud of you."',
          undefined,
          'manifestation-event',
        ),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr('Thank you. I will keep listening.', undefined, 'manifestation-event'),
          },
        ],
      },
      {
        text: tr('"Take that into your craft now."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'You are right. The hands learn the same way ears do.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_CREATIVITY,
            value: '1',
          },
        ],
      },
      {
        text: tr('"Take that strength out into the world now."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'I will. There is plenty out there waiting for me.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_AGENCY,
            value: '1',
          },
        ],
      },
    ],
  },
];

export const buildAspectFilledAgencySteps = (manifestationName: string): EventStep[] => [
  {
    kind: 'text',
    text: tr(
      '{name} arrives with road dust on their boots and a cleaned, bandaged cut down one forearm, grinning broadly.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'speech',
    character: MANIFESTATION_CHARACTER_NAME,
    text: tr(
      'I chose every step today. Even the bad ones. They were mine.',
      undefined,
      'manifestation-event',
    ),
  },
  {
    kind: 'choice',
    choices: [
      {
        text: tr('"Then they were worth taking."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr('I think so. I will keep walking.', undefined, 'manifestation-event'),
          },
        ],
      },
      {
        text: tr('"Let me see the wound."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr('It is fine. Thank you for asking.', undefined, 'manifestation-event'),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_EMPATHY,
            value: '1',
          },
        ],
      },
      {
        text: tr(
          '"Make me something from this story when you can."',
          undefined,
          'manifestation-event',
        ),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'I will. Working takes time, but I have plenty of it.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_PENDING_ASPECT_CREATIVITY,
            value: '1',
          },
        ],
      },
    ],
  },
];

// ====================================================================
// FOCUS SELECTOR
// ====================================================================

export const buildFocusSelectorSteps = (manifestationName: string): EventStep[] => [
  {
    kind: 'text',
    text: tr(
      '{name} pauses, head tilted toward you.',
      { name: manifestationName },
      'manifestation-event',
    ),
  },
  {
    kind: 'speech',
    character: MANIFESTATION_CHARACTER_NAME,
    text: tr(
      'What would you have me look at, in the months ahead?',
      undefined,
      'manifestation-event',
    ),
  },
  {
    kind: 'choice',
    choices: [
      {
        text: tr('"Your craft."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will keep at the making, and bring you what comes of it.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_CREATIVITY,
          },
        ],
      },
      {
        text: tr('"The people you meet."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will sit longer with the ones I meet, and listen before I speak.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_EMPATHY,
          },
        ],
      },
      {
        text: tr('"What you choose to do."', undefined, 'manifestation-event'),
        children: [
          {
            kind: 'speech',
            character: MANIFESTATION_CHARACTER_NAME,
            text: tr(
              'Then I will keep choosing my own steps, even the hard ones.',
              undefined,
              'manifestation-event',
            ),
          },
          {
            kind: 'flag',
            global: true,
            flag: MANIFESTATION_SET_FOCUS,
            value: MANIFESTATION_FOCUS_VALUE_AGENCY,
          },
        ],
      },
    ],
  },
];
