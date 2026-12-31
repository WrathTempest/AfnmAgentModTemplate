import { CharacterRelationshipDefinition } from '../../../../types';
import { mountainviewPassName } from '../../../locations/locationNames';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianBloodSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Blood Sibling',
  tooltip:
    'A bond sealed by shared purpose and chosen over all other ties. Lingxi Gian trusts you above anyone in her world.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Together, then. I would have it no other way."`,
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
          value: 2,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.245,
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
        control: { value: 0.11, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Lost Anchor',
    tooltip:
      'Lingxi Gian has located one of the missing anchor points. She wants you with her when she inspects it.',
    locationOverride: mountainviewPassName,
    event: [
      {
        kind: 'text',
        text: 'Wind pulls at the pass where the trail drops to loose scree and stunted trees. Lingxi Gian stands at the edge with her hair tied back against it, a coordinate tablet in one hand and a thin copper formation probe already extended over the drop.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"The coordinates put the anchor point somewhere below this ridge." She holds the probe out over the drop. The inscribed lines along its shaft glow faintly, pulling toward the slope. "There. Buried, most likely. The original surveyors would have placed it where the bedrock runs closest to the surface."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Start down the slope with her.',
            children: [
              {
                kind: 'text',
                text: 'The scree shifts under your feet as you descend. Lingxi picks a path along the exposed rock spine where the footing is solid, checking the probe every few steps.',
              },
            ],
          },
          {
            text: `"How far down?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"The probe's range is about forty paces at this sensitivity." She is already moving down the slope. "Stay close. The scree is unstable."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: lingxiGianName, pose: 'examining' },
      {
        kind: 'text',
        text: "Thirty paces down the ridge, the probe flares white in Lingxi's hand. She crouches and brushes loose stone away from a patch of flat rock. Beneath the debris, carved lines emerge, the same angular script you have seen on the anchor points in the city. This one is wider than those, the carved channels deeper, and the stone around it is discolored in a pattern that radiates outward like the spokes of a wheel.",
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'examining',
        text: `"Intact." Lingxi runs the probe along the carved channels. The measurement arrays pulse as they read. "The resonance is low but present. This point has been drawing qi on its own for centuries with no maintenance at all." She frowns. "That should not be possible. The city anchor points lose fifteen percent a month without active input."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Examine the discolored stone.',
            children: [
              {
                kind: 'text',
                text: 'A darker grain runs through the rock from the anchor channels outward in straight lines. You trace one with your finger and find it warm, pulsing at regular intervals against your skin.',
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `Lingxi leans over to look at where your finger rests. "Those lines connect to the bedrock. The anchor is drawing qi from the mountain itself." She sits back. "The city points are surface installations. This one is tied to the geology."`,
              },
            ],
          },
          {
            text: `"What's different about this one?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `Lingxi traces the carved channels with the probe, then follows one of the discolored lines into the surrounding stone. "The city anchor points are surface installations, set into paving stones. This one is tied directly to the bedrock. It's drawing qi from the mountain."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"The formation was never meant to rely on cultivator maintenance alone." Lingxi stands and looks up the ridge toward the pass, then down the slope toward the valley. "The outer anchor points were designed to sustain themselves from geological qi. The inner points, the ones my family maintains, were always supposed to be supplementary."`,
      },
      {
        kind: 'text',
        text: 'She pulls the coordinate tablet from her belt and studies the positions of the other missing anchor points, holding it against the landscape.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"My family's records describe twenty-three anchor points that require quarterly maintenance. They treat those points as the entire formation." She taps the tablet. "They are the least important part. The real structure is these outer points, self-sustaining, built into the mountains themselves. And nobody in the Gian family has checked them in three hundred years."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"If the outer ring is failing, the inner points can't compensate."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smiling',
                text: `"Precisely." She allows herself a thin smile. "And if the outer ring can be restored, the inner points become secondary. The formation stabilizes on its own. My father's permission becomes irrelevant."`,
              },
            ],
          },
          {
            text: `"How many of the other seven are still active?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'offering',
                text: `"I intend to find out." She marks the mountainview anchor with a circle on the tablet and adds a note in her precise handwriting. "If even half of them are intact like this one, the formation's decline can be reversed."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'text',
        text: 'You climb back up to the pass together. Lingxi studies the tablet for the first few minutes, then starts talking through the geology of each missing anchor site, which rock compositions hold qi longest, which slopes face the right direction.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `Lingxi stops at the trailhead and tucks the tablet into her belt. "Seven more points. I am going to find every one of them." She looks at you. "I would not have found this without you, {brother/sister}."`,
      },
      {
        kind: 'text',
        text: 'She turns down the road toward the lowlands, already pulling the tablet back out before she has taken ten steps.',
      },
    ],
  },
};
