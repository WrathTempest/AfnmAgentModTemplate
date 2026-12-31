import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinDomTraits } from './dualCultivationTraits';

export const heartBoundDom: CharacterRelationshipDefinition = {
  requiredApproval: 25,
  relationshipCategory: 'Intimate',
  name: 'Heart Bound',
  tooltip:
    'You and Jiaohua Lin share a heart bond. She gave up control for you, and would do it again.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `The choker glints at her throat as she falls into step beside you. "Lead the way, {forename}. I am yours."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.266,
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
        stabilityCostReduction: { value: 11, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'qiflow',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `She catches your hand and presses her lips to your knuckles, the choker glinting at her throat as she looks up at you. "Take care of yourself out there, {forename}. Come back to me."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: jiaohuaLinDomTraits,
    intro: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She reaches up and touches the choker at her throat, her eyes finding yours across the room. "I am all yours tonight, {forename}." She steps close. "Show me what you want."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.5',
      },
      {
        kind: 'approval',
        character: jiaohuaLinName,
        amount: '1',
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She curls against you, drawing idle shapes on your skin with one fingertip. "Do not move. Not yet. I want to stay here a little longer."`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She laughs, breathless, and presses her forehead against yours. "That was my fault. Let me try again. I want to get this right for you."`,
      },
    ],
  },
};
