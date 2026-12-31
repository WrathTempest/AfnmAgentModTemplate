import { CharacterRelationshipDefinition } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';
import { ziLiangDualCultivationTraits } from './dualCultivationTraits';

export const ziLiangHeartBound: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Heart Bound',
  tooltip:
    'You and Zi Liang are bound at the heart. His strength is yours, your path is his, and nothing in this world or the next will change that.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Always." He is already on his feet. "Lead the way."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.35,
          scalesWithCharisma: true,
          stat: 'power',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.28,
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
        intensity: { value: 0.14, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'surveyor',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I'll be back soon. The road misses me, but not as much as I'll miss you."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: ziLiangDualCultivationTraits,
    intro: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `Zi Liang hooks a finger through your belt and pulls you toward him. "Come here. I'm done being patient."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.5',
      },
      {
        kind: 'approval',
        character: ziLiangName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'He knows you by now. Knows where to press, where to linger, where the lightest touch makes your breath catch. The qi between you runs so deep it barely registers as separate anymore.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `His teeth graze your shoulder and his arms tighten around you. "You're everything, {forename}. Everything."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'You both misjudge the angle and crack foreheads. The pain is sharp and immediate.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `"Ow." He rubs his forehead, grinning. "That one was yours." He tilts your chin up and kisses the spot. "Try again."`,
      },
    ],
  },
};
