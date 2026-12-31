import { CharacterRelationshipDefinition } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';
import { ziLiangDualCultivationTraits } from './dualCultivationTraits';
import { liangTiaoVillageName } from '../../../locations/locationNames';

export const ziLiangDaoPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Dao Partner',
  tooltip:
    'Your souls resonate in perfect harmony, united in love and purpose. Together you forge a new path for all who wish to cultivate.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Together?" He is already reaching for his pack. "Always."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.31,
          scalesWithCharisma: true,
          stat: 'power',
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
        intensity: { value: 0.12, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    expeditionRole: {
      role: 'surveyor',
      rarity: 'resplendent',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"The students need me for a while, but my heart stays with you."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Hall He Built',
    tooltip: 'Zi Liang has finished the new teaching hall. He wants you to see it first.',
    locationOverride: liangTiaoVillageName,
    event: [
      {
        kind: 'text',
        text: 'The new hall sits at the end of a dirt road on the eastern edge of the village, still smelling of fresh timber and lacquer. Zi Liang is on the floor inside with a formation plate in his lap, inscribing the last of the qi circulation arrays by hand. Sawdust clings to his knees and forearms.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'thoughtful',
        text: `"Twelve weeks." He sets the plate into the floor slot without looking up. "Cut the timber, laid the foundation, carved every formation plate myself." The plate clicks into place and glows faint blue, joining the ring of eleven others already set into the floor. "This is the first hall that belongs to no one. No sect seal, no patron, no favors owed."`,
      },
      {
        kind: 'text',
        text: 'The hall is plain but solid. Sleeping mats are stacked against one wall, a water basin in the corner, a writing desk with ink and brushes laid out. The formation ring in the floor is designed for group breathing exercises. You can feel the qi draw from it already, gentle and even, pulling from the ground itself.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You built this with your own hands."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'smiling',
                text: `"Every joint, every plate." He stands and brushes sawdust from his knees. "The Forgelord's apprentice showed me the joinery. Took me four attempts to get the roof beams right."`,
              },
            ],
          },
          {
            text: 'Run your hand along the nearest wall beam.',
            children: [
              {
                kind: 'text',
                text: 'The wood is smooth under your fingers, sanded down by hand. The joints are tight but not perfect, the work of someone who learned as he went.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I wanted you here before anyone else." He turns to face you. The evening light through the open doorway catches the sawdust still in his hair. "Because I built it for both of us."`,
      },
      { kind: 'pose', character: ziLiangName, pose: 'offering' },
      {
        kind: 'text',
        text: 'He pulls a thin wooden plaque from the writing desk. Two names are carved into it, yours and his, side by side. The characters are the same careful hand as the formation inscriptions.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Both of us."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `"I've been carrying this work alone because I thought that was the point. That it had to cost me something to mean something." He sets the plaque on the desk. "I was wrong. I want you beside me. Not visiting. Beside me."`,
              },
            ],
          },
          {
            text: 'Touch the carved names.',
            children: [
              { kind: 'pose', character: ziLiangName, pose: 'thoughtful' },
              {
                kind: 'text',
                text: 'The grooves are deep and clean. He spent time on these.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'sensuous',
                text: `"I carved those first. Before the roof beams, before the formation plates." His voice drops. "I knew what this hall was for before I cut the first timber."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `Zi Liang sets the plaque down and steps toward you. His calloused fingers brush the inside of your wrist before closing around it. "The formation can wait." His voice is low. "I can't."`,
      },
      {
        kind: 'dualCultivation',
        character: ziLiangName,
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
            text: 'He pulls you down onto the sleeping mats and the formation plates catch the overflow, firing one by one around you until the whole hall glows blue-white. His mouth finds the hollow of your throat and stays there.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'blushing',
            text: `"I built this for us." His breath is ragged against your skin. "Every beam. Every plate. All of it was for this."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'His knee catches the edge of a formation plate and the glow stutters out. You both freeze, tangled together on the mats, before his laugh breaks the silence.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'blushing',
            text: `"I should have put the mats down first." He pulls you back against him. "Forget the plates."`,
          },
        ],
        traits: ziLiangDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'text',
        text: 'The formation plates have settled into a low, steady glow. The hall smells of fresh timber and sweat and lacquer. Zi Liang is lying on his back beside you, one arm across your chest, sawdust still in his hair.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'flushed',
        text: `"First students arrive in the morning." He turns his head to look at you. "We should probably move the mats before then."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay.',
            children: [
              {
                kind: 'text',
                text: 'Neither of you moves. The plates glow faint blue around you as the last of the daylight leaves the doorway.',
              },
            ],
          },
        ],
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
        text: `Zi Liang's hand slides along your jaw and tilts your face toward his. "I've been thinking about you all day."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: ziLiangName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'His weight settles over you, warm and unhurried. Every place his skin touches yours hums with shared qi, and neither of you is in any rush to stop.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `He presses his mouth to your shoulder. "There. Right there. Don't stop."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'The qi slips before it settles. You both pull back, breathing hard, and his laugh comes out shaky.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `"That one's on me." He pulls you back in. "Again. I'll get it this time."`,
      },
      {
        kind: 'text',
        text: 'You settle in and try again, adjusting your breathing until the qi between you steadies.',
      },
    ],
  },
};
