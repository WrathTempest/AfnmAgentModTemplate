import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinSubTraits } from './dualCultivationTraits';

export const heartBoundSub: CharacterRelationshipDefinition = {
  requiredApproval: 25,
  relationshipCategory: 'Intimate',
  name: 'Heart Bound',
  tooltip: 'You and Jiaohua Lin share a heart bond. You are hers, wholly and willingly.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `She runs a finger along the gold choker at your collar and presses her lips to your knuckles. "Mine." She draws back just enough to meet your eyes. "And you have all of me. Let us go."`,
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
        text: `She touches the choker at your collar, straightening it with two fingers and running her thumb to the clasp before her hand drops to your shoulder. She squeezes once. "Take care of yourself out there, {forename}. Return to me soon."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: jiaohuaLinSubTraits,
    intro: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She curls her hand around the choker and draws you close. "I have been thinking about you all day, {forename}." Her thumb traces the choker to the clasp at your throat. "On your knees. Let me look at you."`,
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
        text: `Her fingers card through your hair. "Oh, you have outdone yourself. I am very, very pleased with you."`,
      },
      {
        kind: 'text',
        text: `She draws you down until your head rests against her shoulder, her hand warm and steady between your shoulder blades. She stays like that until your breathing slows.`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She draws back and her hands cup your face, thumbs at your cheekbones, eyes on yours, unhurried. "Hey. Look at me, {forename}. Are you all right? Is something worrying you?"`,
      },
    ],
  },
};
