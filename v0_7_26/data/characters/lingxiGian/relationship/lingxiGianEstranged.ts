import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';
import { shenHendaCityStreetName } from '../../../locations/locationNames';

export const lingxiGianEstranged: CharacterRelationshipDefinition = {
  relationshipCategory: 'Neutral',
  requiredApproval: 5,
  name: 'Estranged',
  tooltip:
    'You hurt Lingxi deeply by using her as a weapon against her own brother. She barely acknowledges your presence.',
  progressionEvent: {
    name: 'Frozen Ground',
    tooltip:
      'Lingxi has been avoiding you for weeks. You spot her working alone in a courtyard in Shen Henda.',
    locationOverride: shenHendaCityStreetName,
    event: [
      {
        kind: 'text',
        text: `You find Lingxi in a side courtyard off the main street, seated cross-legged before a small cauldron hissing with pale vapour, reagent bundles arranged in neat rows on the flagstones around her. She sees you the moment you step through the archway, and her hands go still.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"I am working."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I know. I wanted to see you."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'stern',
                text: `Lingxi's jaw tightens. She turns back to the cauldron and adjusts a reagent bundle without looking at you. "Wanting and deserving are not the same thing."`,
              },
            ],
          },
          {
            text: `"Can we talk?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'stern',
                text: `"You are talking. I have not asked you to." She adjusts a reagent bundle, her focus fixed on the cauldron.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You stay, and the silence stretches out between you, filled only by the low hiss of the cauldron and the distant noise of the market. Lingxi works through three cycles of reagent infusion without acknowledging you again.`,
      },
      { kind: 'pose', character: lingxiGianName, pose: 'weary' },
      {
        kind: 'text',
        text: `When the fourth cycle finishes, she sits back on her heels and stares at the courtyard wall, shoulders rigid.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'sad',
        text: `"I spent years learning not to be someone's tool." Her voice is quiet and aimed at the wall. "And then you stood in front of Shiao and used me as one anyway."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I know what I did. I'm not here to make excuses."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `Lingxi is quiet for a long time. The cauldron's vapour thins to nothing. "That is the first thing you have said that I believe." She still does not look at you. "I am not ready to forgive you. But I will not tell you to leave."`,
              },
            ],
          },
          {
            text: `"I was wrong. I've had a lot of time to think about why."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sad',
                text: `"Time." A breath that is almost a laugh. "Time is what I needed from you. Not words." She reaches for the next reagent bundle and pauses, her hand hovering. "I am not ready. But you can stay. For now."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You sit on the flagstones at the edge of the courtyard and wait while she works. She does not speak again, and she does not ask you to go.`,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
    ],
  },
};
