import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';
import { piLipDualCultivationTraits } from './dualCultivationTraits';
import { liangTiaoVillageName } from '../../../locations/locationNames';

export const piLipDaoPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Dao Partner',
  tooltip:
    "Your souls are bound together, your cultivation paths forever intertwined. Pi Lip's love for you grows stronger with each passing day.",
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `Pi Lip's eyes light up. "Together we're unstoppable. Let's go."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 5,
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
        intensity: { value: 0.09, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.09, scalesWithCharisma: true, stat: 'control' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'archaeologist',
      rarity: 'resplendent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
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
    name: 'What He Makes For You',
    tooltip:
      'Pi Lip has finished something he has been building since the day he knew he loved you. Find him at his workshop.',
    locationOverride: liangTiaoVillageName,
    event: [
      {
        kind: 'text',
        text: "Pi Lip's workshop in Liang Tiao is the tidiest you have ever seen it. The talisman racks are pushed to the walls. The central workbench holds a single cloth, folded, with a small object resting on top of it. Pi Lip is sitting on a stool with his back to the door when you arrive, and he turns when you step inside.",
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Good. You're here." He stands and moves aside so you can see the workbench clearly. "I've been trying to find a way to say something and I keep getting it wrong, so I decided to build it instead."`,
      },
      {
        kind: 'text',
        text: 'On the cloth sits a talisman unlike any he has made before. The inscription lines are finer than thread, the arrays interlocked in a pattern that loops back on itself without end. The metal is the same iron-grey as the talisman you already carry, but the edges are inlaid with a red lacquer that traces a vein-like path around the frame. When you step closer, the two talismans pull toward each other, not hard, just a recognition.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"Our bond through the talisman we share, it's already strong. I know that. But I wanted to do this properly." He picks up the new talisman and holds it out, balanced on his palm. "This one doesn't protect against beast waves. The arrays don't monitor distance or measure danger. It just... finds the other one. You, in other words. Wherever you are."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Pick it up.',
            children: [
              {
                kind: 'text',
                text: 'The metal is warm from his hands. The moment your fingers close around it, both talismans pulse together, a single beat, and then settle.',
              },
            ],
          },
          {
            text: `"You built me something that finds me."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"I build things for the people I care about." He watches your face carefully. "I've never built anything like this before."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `"I've been trying to tell you that I want this to be permanent. Not just a bond while we cultivate together or while we're close. I mean the whole thing. You, and me, and whatever path we build." He has gone very still, his hands clasped in front of him, knuckles white. "If you want that."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Step toward him.',
            children: [
              {
                kind: 'text',
                text: 'You close the distance between you. His breath comes out slow, like he has been holding it since you walked through the door.',
              },
            ],
          },
          {
            text: `"I want that."`,
            children: [
              {
                kind: 'text',
                text: 'His shoulders drop. He exhales. The white goes out of his knuckles.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `Pi Lip reaches up and touches your face with one hand, rough-tipped fingers careful against your jaw. "I've been building things my whole life. But I've never wanted to hold anything the way I want to hold you right now."`,
      },
      {
        kind: 'dualCultivation',
        character: piLipName,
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
            text: 'He pulls you down onto the workshop floor, his back against the bench, and his hands find the ties of your robe with a sureness that makes your breath catch. The talismans pulse warm against bare skin where they press between you.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'blushing',
            text: `His mouth drags along your collarbone, breath ragged. "Stay. Stay right there. Don't move."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'His elbow catches the edge of the workbench and a stack of talisman blanks clatters to the floor. You both freeze, tangled together, and his laugh shakes through you where your chests are pressed together.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'blushing',
            text: `"Ignore that." He pulls you back down. "I'll clean it up later."`,
          },
        ],
        traits: piLipDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      {
        kind: 'text',
        text: 'Later, the workshop is quiet. The two talismans rest side by side on the cloth where the new one had been waiting, still pulsing together at the same slow rate. Pi Lip sits at the workbench with his notebook open but has written nothing in it for a long while.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'flushed',
        text: `"The Forgelord used to say the best thing a craftsman can make is something that lasts longer than he does." He looks at the talismans, then at you. "I think I finally understand what he meant."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay.',
            children: [
              {
                kind: 'text',
                text: 'He closes the notebook. The workshop settles around you, warm and close, smelling of iron and lacquer and old wood.',
              },
            ],
          },
        ],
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
        text: `Pi Lip catches your wrist as you pass his workbench and pulls you toward him. "The talisman can wait. You can't."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: piLipName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'His hands know you by now, every place that makes you gasp, every place that makes you pull him closer. His mouth finds the spot below your ear and stays there until your fingers tighten in his hair.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `"You're shaking." His thumb traces your hip. "Good."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'He shifts his weight and your knee hits the edge of something metal under the blankets. The pain is sharp and immediate.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `"That was a formation gauge. I should have moved it." He is already pulling you back. "Come here. Forget the gauge."`,
      },
    ],
  },
};
