import { CharacterRelationshipDefinition } from '../../../../types/character';
import { southernWasteEntranceName } from '../../../locations/locationNames';
import { aeiMaName } from '../aeiMaFlags';

export const swornSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 20,
  name: 'Sworn Sibling',
  tooltip:
    'Your souls resonate with a profound connection, though its exact nature remains undefined.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `Aei Ma grins fiercely. "Ready to chase another star?"`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.21,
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
        qiCostReduction: { value: 7, scalesWithCharisma: true, stat: undefined },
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
        text: `"That was intense! No one else fights like you do."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Beyond the Veil',
    tooltip: 'Aei Ma has tracked the star to its landing site.',
    event: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename}, {forename}! You have to see this! I found it!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Found what?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"The falling star, the one from the scroll! I found where it landed, come on!" Grabbing your hand, she hops onto her flying sword and takes off, guiding you to the edge of the wasteland in the north.`,
      },
      {
        kind: 'location',
        location: southernWasteEntranceName,
      },
      {
        kind: 'text',
        text: 'You soar between rocky crags and desiccated trees, before coming to a sudden halt before a shattered outcropping. The very obvious site of some celestial impact. The crater itself writhes with unsettling energy, space itself seeming to twist and fold around its edges. At its center sits a pulsing crystal of pure amethyst light, each beat sending ripples of wrongness through the air.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"It's strange, isn't it. I've never seen anything like it." She frowns, her eyes narrowed in thought. "But it fell from the heavens, from the firmament. It must be important."`,
      },
      { kind: 'pose', character: aeiMaName, pose: 'startled' },
      {
        kind: 'text',
        text: 'As if in response, the crystal pulses violently. The air around it begins to tear, revealing glimpses of something vast and incomprehensible beyond - an endless sea of churning energy that seems to hunger for reality itself.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"We need to contain it! Quick, help me-" Her words cut off as the crystal explodes with light, pulling you both into someplace... <i>else</i>.`,
      },
      {
        kind: 'text',
        text: 'Your body vanishes, replaced by a sense of self that stretches beyond material concerns. The pulsing energy of your soul, exposed and raw, facing down that formless and hungry void. A thin bubble surrounds you, a shell just barely keeping that infinite ocean at bay. Yet it is weak, fragile, fractured in places that leak ripping and tearing feelers of that which lies <i>beyond</i>.',
      },
      { kind: 'pose', character: aeiMaName, pose: 'worried' },
      {
        kind: 'text',
        text: 'Terror grips you. The kind of fear that comes from knowing that you are nothing, that you are alone, that you are insignificant. If - no, when - the shell fails you will be snuffed out as if you never existed, consumed in an instant by that unstoppable hunger beyond. What can one {man/woman} do in the face of <i>that</i>? You begin to curl up in despair, the enormity of it all overwhelming you.',
      },
      {
        kind: 'text',
        text: 'Then, you feel a presence. <i>Another</i>, facing down the unstoppable void beside you. Aei Ma, just as shaken as you are, her soul bared just like yours. Instinctively, you reach for each other, anchoring yourselves against the overwhelming truth. Together you watch as the void lashes out on your bubble of resistance, each strike, each assault, weakening it further, opening the crash further. Soon it will break in. Soon it will be upon you. Soon-',
      },
      { kind: 'pose', character: aeiMaName, pose: 'weary' },
      {
        kind: 'text',
        text: 'Then, as suddenly as it began, the vision ends. The crystal shatters, the light fades, and you are left standing in the wasteland once more. Aei Ma is beside you, her hand still clasped in yours, her eyes wide and fearful.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"How..." her voice shakes, "What the heavens was that?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I think it was the firmament"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'worried',
                text: `"The firmament? If you're right... what does that mean for us?" She shivers. "What does that mean for the world?"`,
              },
            ],
          },
          {
            text: `"I think it was the demonic cultivators"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'worried',
                text: `"Those monsters? I can't believe they'd have the power to do something like that, but if I'm wrong..." She shivers. "What does that mean for the world?"`,
              },
            ],
          },
          {
            text: `"I have no idea"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `"No matter what it was, we have to stop it. If we don't..." She shivers. "What does that mean for the world?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"No matter what it means, we'll face it together"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Yes." She says, a smile breaking through her fear. "Yes, we will. Together."`,
      },
      { kind: 'pose', character: aeiMaName, pose: 'blushing' },
      {
        kind: 'text',
        text: 'She looks at you. Her hand has not left yours. The wind catches her hair across her face and she does not brush it away, and you can still feel the ghost of her soul pressed against yours, raw and close.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Kiss her (Become Lovers)',
            children: [
              { kind: 'pose', character: aeiMaName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'The world melts away in the warmth of her lips, a softness and a need that becomes all you can think about. You are both breathless when you finally break apart, a fierce smile twisting both your lips.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'blushing',
                text: `"Well," she says, pulling you in tight, "I guess I finally know you feel the same." She punches you affectionately on the shoulder. "Took you long enough."`,
              },
              {
                kind: 'selectRelationshipPath',
                character: aeiMaName,
                path: 'lovers',
              },
              { kind: 'pose', character: aeiMaName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'Before you can say anything, she steps forward and pulls you into another long kiss, before breaking away and pressing up to your side. You stand there, together, looking out over the crater and its strange twisted qi just taking in what you both experienced. The winds of the waste howl past you, sand blowing against your face in stinging waves.',
              },
            ],
          },
          {
            text: 'Embrace her (Stay Friends)',
            children: [
              { kind: 'pose', character: aeiMaName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'You pull her into a fierce hug, one that she returns just as fiercely. The touch of two people, two souls, taking some small comfort in the presence of another who has shared their fears.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"Thank you," she whispers. "For being there. Someone I can rely on, to fight beside, to trust. Together, we can overcome this threat, no matter what it is."`,
              },
              {
                kind: 'selectRelationshipPath',
                character: aeiMaName,
                path: 'sworn',
              },
              {
                kind: 'text',
                text: 'You stand together, looking out over the crater and its strange twisted qi, just taking in what you both experienced. The winds of the waste howl past you, sand blowing against your face in stinging waves.',
              },
            ],
          },
        ],
      },

      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Come on," she says finally, her old fire returning to her eyes. "We've got a world to protect. Together."`,
      },
    ],
  },
  platonicProgressionEvent: {
    event: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename}, {forename}! You have to see this! I found it!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Found what?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"The falling star, the one from the scroll! I found where it landed, come on!" Grabbing your hand, she hops onto her flying sword and takes off, guiding you to the edge of the wasteland in the north.`,
      },
      {
        kind: 'location',
        location: southernWasteEntranceName,
      },
      {
        kind: 'text',
        text: 'You soar between rocky crags and desiccated trees, before coming to a sudden halt before a shattered outcropping. The very obvious site of some celestial impact. The crater itself writhes with unsettling energy, space itself seeming to twist and fold around its edges. At its center sits a pulsing crystal of pure amethyst light, each beat sending ripples of wrongness through the air.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"It's strange, isn't it. I've never seen anything like it." She frowns, her eyes narrowed in thought. "But it fell from the heavens, from the firmament. It must be important."`,
      },
      { kind: 'pose', character: aeiMaName, pose: 'startled' },
      {
        kind: 'text',
        text: 'As if in response, the crystal pulses violently. The air around it begins to tear, revealing glimpses of something vast and incomprehensible beyond - an endless sea of churning energy that seems to hunger for reality itself.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"We need to contain it! Quick, help me-" Her words cut off as the crystal explodes with light, pulling you both into someplace... <i>else</i>.`,
      },
      {
        kind: 'text',
        text: 'Your body vanishes, replaced by a sense of self that stretches beyond material concerns. The pulsing energy of your soul, exposed and raw, facing down that formless and hungry void. A thin bubble surrounds you, a shell just barely keeping that infinite ocean at bay. Yet it is weak, fragile, fractured in places that leak ripping and tearing feelers of that which lies <i>beyond</i>.',
      },
      { kind: 'pose', character: aeiMaName, pose: 'worried' },
      {
        kind: 'text',
        text: 'Terror grips you. The kind of fear that comes from knowing that you are nothing, that you are alone, that you are insignificant. If - no, when - the shell fails you will be snuffed out as if you never existed, consumed in an instant by that unstoppable hunger beyond. What can one {man/woman} do in the face of <i>that</i>? You begin to curl up in despair, the enormity of it all overwhelming you.',
      },
      {
        kind: 'text',
        text: 'Then, you feel a presence. <i>Another</i>, facing down the unstoppable void beside you. Aei Ma, just as shaken as you are, her soul bared just like yours. Instinctively, you reach for each other, anchoring yourselves against the overwhelming truth. Together you watch as the void lashes out on your bubble of resistance, each strike, each assault, weakening it further, opening the crash further. Soon it will break in. Soon it will be upon you. Soon-',
      },
      { kind: 'pose', character: aeiMaName, pose: 'weary' },
      {
        kind: 'text',
        text: 'Then, as suddenly as it began, the vision ends. The crystal shatters, the light fades, and you are left standing in the wasteland once more. Aei Ma is beside you, her hand still clasped in yours, her eyes wide and fearful.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"How..." her voice shakes, "What the heavens was that?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I think it was the firmament"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'worried',
                text: `"The firmament? If you're right... what does that mean for us?" She shivers. "What does that mean for the world?"`,
              },
            ],
          },
          {
            text: `"I think it was the demonic cultivators"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'worried',
                text: `"Those monsters? I can't believe they'd have the power to do something like that, but if I'm wrong..." She shivers. "What does that mean for the world?"`,
              },
            ],
          },
          {
            text: `"I have no idea"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `"No matter what it was, we have to stop it. If we don't..." She shivers. "What does that mean for the world?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"No matter what it means, we'll face it together"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Yes." She says, a smile breaking through her fear. "Yes, we will. Together."`,
      },
      {
        kind: 'text',
        text: 'Aei Ma lets out a long breath. She grips your wrist once, firm, then releases it.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Thank you. For being here." She turns back toward the crater, jaw set. "Someone to fight beside, to trust. Whatever that thing is, we'll face it."`,
      },
      {
        kind: 'selectRelationshipPath',
        character: aeiMaName,
        path: 'sworn',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Come on." Her old fire returns to her eyes. "We've got a world to protect. Together."`,
      },
      {
        kind: 'text',
        text: 'You stand together, looking out over the crater and its strange twisted qi, taking in what you both experienced. The winds of the waste howl past you, sand blowing against your face in stinging waves.',
      },
    ],
  },
};
