import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';
import { piLipDualCultivationTraits } from './dualCultivationTraits';

export const piLipHeartBound: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Heart Bound',
  tooltip:
    'You and Pi Lip are bound at the heart. What he builds, he builds for both of you. What you face, you face together.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I was hoping you'd ask. Let me grab my tools."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 24,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 7,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.105,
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
        intensity: { value: 0.1, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.1, scalesWithCharisma: true, stat: 'control' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'archaeologist',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I've got something I want to finish for you. I'll find you when it's done."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: piLipDualCultivationTraits,
    intro: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `Pi Lip sets down the talisman he was working on and turns to face you. "I know that look. Come here."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.5',
      },
      {
        kind: 'approval',
        character: piLipName,
        amount: '1',
      },
      {
        kind: 'text',
        text: "His hands move with a craftsman's sureness, finding every place that undoes you, unhurried and thorough. His weight settles over you and his breath is warm against your throat.",
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `His teeth graze your shoulder and his arms lock around you. "More. I'm not done with you."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'You both misjudge the angle and crack heads. The pain blooms sharp between your eyes.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `"Ow." He rubs his forehead, grinning. "Your fault. You moved." He pulls you back in by the waist. "Try again."`,
      },
    ],
  },
};
