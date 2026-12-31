import { CharacterRelationshipDefinition } from '../../../../types/character';
import { firstMountainName } from '../../../locations/locationNames';
import { metalAndBloodQuestComplete } from '../../../quests/questFlags';
import { piLipName } from '../piLipFlags';

export const piLipSwornSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 20,
  name: 'Sworn Sibling',
  tooltip:
    'Considers you his sworn companion. Someone he can entrust his life to, and will stop at nothing to come to your aid when necessary.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"You want me to travel with you for a bit? Sure! I would love to."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Lead on."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 3,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.07,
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
        intensity: { value: 0.08, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.08, scalesWithCharisma: true, stat: 'control' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"It's been fun, but I need to focus on my own project and my own cultivation for a bit."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I'll see you later, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Dawn Promise',
    tooltip: 'Pi Lip has asked to meet you at dawn atop the First Mountain.',
    requirement: {
      condition: `${metalAndBloodQuestComplete}`,
      tooltip: "Help Pi Lip uncover more of the Azurite Empire's secrets.",
    },
    event: [
      {
        kind: 'location',
        location: firstMountainName,
      },
      {
        kind: 'text',
        text: 'The sun has barely begun to paint the sky in shades of gold when you arrive at the summit. Pi Lip is already there, sitting cross-legged before a small array of items laid out on a cloth: two cups, a pot of tea, and what appears to be an artifact in progress.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"You came." His voice is soft, almost surprised, despite the certainty with which he had set out the second cup.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Of course I did."`,
            children: [
              {
                kind: 'text',
                text: 'A gentle smile breaks across his face as he gestures for you to sit.',
              },
            ],
          },
          {
            text: `"What's all this about?"`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'worried' },
              {
                kind: 'text',
                text: 'He gestures for you to sit, a nervous energy in his movements.',
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: piLipName, pose: 'offering' },
      {
        kind: 'text',
        text: 'He pours the tea with practised grace, the steam curling between you in the crisp morning air. The familiar scent of spirit herbs fills your nose - this is no ordinary tea.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"I've been thinking about what you said that night in the workshop. About always being there." He pauses, fingers tracing the rim of his cup. "It made me realize something."`,
      },
      { kind: 'pose', character: piLipName, pose: 'examining' },
      {
        kind: 'text',
        text: 'He picks up the artifact from the cloth, turning it over in his hands. You recognize it as the protective talisman he was working on that night, now completed but unactivated.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'worried',
        text: `"I finally solved it. The activation array. Instead of using..." He swallows hard. "Instead of using what the original diagrams called for, I found that two willing souls could form the connection. Two people choosing to protect each other."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Let him continue',
            children: [
              {
                kind: 'text',
                text: 'He takes a deep breath, his hands trembling slightly as he holds the talisman.',
              },
            ],
          },
          {
            text: `"You want us to test it?"`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'blushing' },
              {
                kind: 'text',
                text: 'His eyes meet yours, and his hands tighten around the talisman.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"The original Azurite designs... I think they used enslaved souls, bound unwillingly into the artifacts. I couldn't figure out any other reason that they would whisper. That they would feel alive." His voice drops to barely above a whisper. "But two people choosing this freely, swearing to stand for one another... that's different. That's stronger."`,
      },
      { kind: 'pose', character: piLipName, pose: 'examining' },
      {
        kind: 'text',
        text: `He breaks the talisman in half, the <elem>weapon</elem> arrays glowing softly along the break. As he holds out one half, his hand trembles slightly.`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'offering',
        text: `"I want you to have half. As a bond between us." He takes a deep breath, his next words coming out in a rush. "But before you take it, you should know... I feel our bond has already grown strong. I feel closer to you than to anyone else in the world. If you don't feel the same, we can still share this bond as {brother/sister}s. But if you do..."`,
      },
      {
        kind: 'text',
        text: 'He trails off, eyes fixed on the talisman half in his outstretched hand.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take his hand along with the talisman (Become Lovers)',
            children: [
              { kind: 'pose', character: piLipName, pose: 'startled' },
              {
                kind: 'text',
                text: 'Your fingers close around his, talisman and all. The arrays along the break flare white, and Pi Lip stares at your joined hands.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"Are you sure? Once we do this, our paths will be forever intertwined. Our cultivation, our futures..."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I want to walk this path with you"`,
                    children: [
                      { kind: 'pose', character: piLipName, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: 'The talisman pulses between your joined hands. Something shifts in your chest, a steady warmth that settles and stays.',
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: piLipName,
                        path: 'lovers',
                      },
                      {
                        kind: 'text',
                        text: 'You watch the sun come up over the Nine Mountains with his hand still in yours, the talisman warm between your palms.',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: 'Accept the talisman formally (Stay Friends)',
            children: [
              { kind: 'pose', character: piLipName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'You take the talisman with both hands, maintaining a respectful distance. Understanding flickers across his face, followed by a gentle smile.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"Siblings, then," he says softly, no trace of disappointment in his voice. "I would be honoured to walk beside you as such."`,
              },
              {
                kind: 'text',
                text: 'The talisman glows steadily in your hand, warm against your palm.',
              },
              {
                kind: 'selectRelationshipPath',
                character: piLipName,
                path: 'sworn',
              },
              {
                kind: 'text',
                text: 'You watch the sun come up over the Nine Mountains together, passing the tea back and forth until the pot is empty.',
              },
            ],
          },
        ],
      },
    ],
  },
  platonicProgressionEvent: {
    event: [
      {
        kind: 'location',
        location: firstMountainName,
      },
      {
        kind: 'text',
        text: 'The sun has barely begun to paint the sky in shades of gold when you arrive at the summit. Pi Lip is already there, sitting cross-legged before a small array of items laid out on a cloth: two cups, a pot of tea, and what appears to be an artifact in progress.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'offering',
        text: `"You came." He sets the talisman down on the cloth and gestures at the second cup.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Of course I did."`,
            children: [
              {
                kind: 'text',
                text: 'A gentle smile breaks across his face as he gestures for you to sit.',
              },
            ],
          },
          {
            text: `"What's all this about?"`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'worried' },
              {
                kind: 'text',
                text: 'He gestures for you to sit, a nervous energy in his movements.',
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: piLipName, pose: 'offering' },
      {
        kind: 'text',
        text: 'He pours the tea with practised grace, the steam curling between you in the crisp morning air. The familiar scent of spirit herbs fills your nose - this is no ordinary tea.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"I've been thinking about what you said that night in the workshop. About always being there." He pauses, fingers tracing the rim of his cup. "It made me realize something."`,
      },
      { kind: 'pose', character: piLipName, pose: 'examining' },
      {
        kind: 'text',
        text: 'He picks up the artifact from the cloth, turning it over in his hands. You recognize it as the protective talisman he was working on that night, now completed but unactivated.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'worried',
        text: `"I finally solved it. The activation array. Instead of using..." He swallows hard. "Instead of using what the original diagrams called for, I found that two willing souls could form the connection. Two people choosing to protect each other."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Let him continue',
            children: [
              {
                kind: 'text',
                text: 'He takes a deep breath, his hands trembling slightly as he holds the talisman.',
              },
            ],
          },
          {
            text: `"You want us to test it?"`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'serious' },
              {
                kind: 'text',
                text: 'His eyes meet yours, and his hands tighten around the talisman.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"The original Azurite designs... I think they used enslaved souls, bound unwillingly into the artifacts. I couldn't figure out any other reason that they would whisper. That they would feel alive." His voice drops to barely above a whisper. "But two willing souls, choosing to bind their fates together... that's different. That's stronger."`,
      },
      { kind: 'pose', character: piLipName, pose: 'examining' },
      {
        kind: 'text',
        text: `He breaks the talisman in half, the <elem>weapon</elem> arrays glowing softly along the break. As he holds out one half, his arm is steady.`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'offering',
        text: `"I want you to have half. As a bond between sworn companions. Someone I know will be there when it matters."`,
      },
      { kind: 'pose', character: piLipName, pose: 'smiling' },
      {
        kind: 'text',
        text: 'You take it with both hands. The arrays along the break flare white, a pulse of warmth spreading up through your palms.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `He wraps his fingers around his half, and the light steadies. "Sworn companions, then." He tucks the fragment away. "I would be honoured to walk beside you."`,
      },
      {
        kind: 'selectRelationshipPath',
        character: piLipName,
        path: 'sworn',
      },
      {
        kind: 'text',
        text: 'You watch the sun come up over the Nine Mountains together, passing the tea back and forth until the pot is empty.',
      },
    ],
  },
};
