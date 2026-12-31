import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianDualCultivationTraits } from './dualCultivationTraits';
import { starDrapedPeakName } from '../../../locations/locationNames';

export const lingxiGianDaoPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Dao Partner',
  tooltip:
    'Your souls resonate in perfect harmony, your combined power touching the very heavens themselves. Together, you maintain the ancient duties while forging a new path forward.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smug',
        text: `"I can be convinced to lend you some aid. I am the best, after all."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Lead on."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.21,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 1,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.231,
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
    expeditionRole: {
      role: 'stabilizer',
      rarity: 'resplendent',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `"While this excursion has been interesting, I have my own life to attend to."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Until fate pushes together again, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Last Anchor',
    tooltip:
      'Lingxi has found the final outer anchor point. She wants you there when she seals it.',
    locationOverride: starDrapedPeakName,
    event: [
      {
        kind: 'text',
        text: 'The peak above the treeline is the same bare rock and driving wind you remember, but Lingxi has been here before you. Eleven formation plates are already set in a circle around the central stone, her handwriting marking each inscription, her footprints in the frost between them. She is standing at the anchor point itself, a copper probe in one hand and a letter in the other.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"This is the last one." Lingxi holds the probe over the carved channels and it flares immediately, brighter than any of the others. "The highest point in the outer ring. The records described it as the keystone. If this anchor is healthy, the entire formation stabilizes on its own." She tucks the probe into her belt. "I rode up at dawn to survey it. It is intact."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What's the letter?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'worried',
                text: `Lingxi's hand tightens around the paper. "My father. He found out about the outer anchor work and issued a formal notice rescinding my access to the family's formation resources. The inner anchor points, the sealed records, the family seals." She sets the letter on the anchor stone and puts the probe on top of it. "The outer ring makes House Gian's role supplementary. If anyone understood that, it would mean admitting that three centuries of Gian stewardship amounted to maintaining the least important part of the formation." Her jaw tightens. "He would rather the formation fail than let the family look foolish."`,
              },
            ],
          },
          {
            text: `"You found them all."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smiling',
                text: `"Eight anchor points in seven months." The corner of her mouth lifts. "My father chose this morning to send a formal notice stripping my access to the family's formation resources." She folds the letter once, precise. "The outer ring proves that House Gian has been maintaining the wrong part of the formation for three hundred years. He would rather I stop than let that become public knowledge."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'The letter sits on the anchor stone under the weight of the probe. The wind presses against your back and drags loose grit across the carved channels, and the inscriptions in the formation plates catch the grey light and hold it.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"The outer ring was always the real formation. The inner anchor points my family maintains are supplementary. The founders built this structure to sustain itself from the mountain's own qi, and it has. Eight points, untouched for centuries, still drawing power from the bedrock." She turns to face you. "When we seal this one, the formation completes its own circuit. My father's resources become irrelevant."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `Lingxi looks at you steadily, the wind pulling a strand of hair across her face. "I am aware of what I am choosing. I have been aware since the first anchor point." She pushes the hair aside. "I am choosing this. I am choosing you. House Gian's expectations ended when I rode out to Mountainview Pass without my father's permission, and I have not looked back once."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"He won't let this go."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'stern',
                text: `"No. He will not." She is unsurprised. "He will escalate. There will be public censure, pressure on anyone who assists me, possibly an attempt to claim the outer anchor points under House Gian authority." A pause, dry and precise. "He can try. The outer ring has no Gian seal on a single stone."`,
              },
            ],
          },
          {
            text: `"You are sure?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sensuous',
                text: `Lingxi holds your gaze. "I have been certain since the archive. I simply needed time to put everything in order before I said so." The probe continues to glow, steady on the anchor stone. "I am saying so now."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'She picks up the probe and sets it back in her belt, then gathers the letter and folds it once more into a tight square.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi moves to the center of the formation circle and turns to face you, her hands still at her sides. "Diao Gian built this entire formation. All of it. A progenitor's work, meant to pull qi from the sky and bury it where beasts cannot reach." She looks at the carved channels beneath her feet. "The keystone draws more qi than I can supply alone. Diao Gian could have sealed it with a thought, but we are not progenitors." She is perfectly composed, but the composure looks like effort for the first time since you have known her. "I rode up here alone and waited for you." Her chin lifts. "I think you know why."`,
      },
      {
        kind: 'dualCultivation',
        character: lingxiGianName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.5',
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '1',
          },
          {
            kind: 'text',
            text: 'You pull her in and the composure she carries like armor comes apart under your hands. The eleven plates flare in sequence around you, catching the overflow. Her head falls back and her fingers dig into your shoulders, holding on, her breath coming in sharp gasps against the cold air.',
          },
          {
            kind: 'text',
            text: 'When the formation settles to a low glow, Lingxi is pressed against you with her face against your neck, her breathing uneven, her hair loose from its tie and spread across your chest.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `"There." She does not lift her head from your shoulder. Her hand finds yours against the anchor stone. "The formation does not need us anymore." A pause. "I, however, do."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'A gust of wind off the peak drives through the circle and the cold hits bare skin. The plates flicker and dim. Lingxi presses herself against the lee side of the anchor stone, arms crossed against the chill.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'blushing',
            text: `"Too exposed." She pushes her hair from her face, still catching her breath. Her hand reaches for yours. "Out of the wind. Please."`,
          },
        ],
        traits: lingxiGianDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'text',
        text: 'The formation plates hold their low glow as the clouds thin overhead, the outer ring complete for the first time in three centuries. Lingxi is sitting against the anchor stone beside you, the folded letter somewhere in her belt and her probe back in her hand, reading the resonance levels out of habit.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'flushed',
        text: `"The inner anchor points will show the improvement within a week. My father will know what happened when he reads those records. He will understand that the outer ring is complete, that it requires no Gian resources, and that I am the one who restored it." She sets the probe down. "I want him to understand that."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay on the peak until the cold sets in.',
            children: [
              {
                kind: 'text',
                text: 'The formation light shifts as the clouds break above you, slow-moving patterns drifting across the bare rock. Lingxi leans into your side and does not move to leave.',
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sensuous',
                text: `"There will be others. There is always more work." Her thumb traces your knuckles. "But that is later."`,
              },
            ],
          },
        ],
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: lingxiGianDualCultivationTraits,
    intro: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi turns from her work and her eyes find yours. The composure holds for a moment, then her gaze drops to your mouth. "I have been waiting for you to come over here for the last hour."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: lingxiGianName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'You close the distance and her breath catches before you even touch her. She is still under your hands at first, precise and controlled, and then the control slips and her back arches and her fingers curl into the fabric beneath her.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Her eyes are closed and her head is turned to the side, throat bared. "I cannot-" Her breath hitches. "Do not stop. Please."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'Your elbow catches a side table and something ceramic hits the floor. The sound is sharp in the quiet room.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi flinches at the sound, then settles back against you. "It was not important." Her eyes are half-closed. "Come back."`,
      },
    ],
  },
};
