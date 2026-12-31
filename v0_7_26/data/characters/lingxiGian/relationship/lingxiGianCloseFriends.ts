import { CharacterRelationshipDefinition } from '../../../../types/character';
import { maxRealmAffinity } from '../../../../util/maxRealmAffinity';
import {
  shenHendaCityName,
  shenHendaWatchtowerFormationName,
  shenHendaWatchtowerName,
} from '../../../locations/locationNames';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianCloseFriends: CharacterRelationshipDefinition = {
  requiredApproval: 15,
  relationshipCategory: 'Friendly',
  name: 'Close Friends',
  tooltip: 'As close as friends can be, Lingxi Gian trusts you completely.',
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
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.1,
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
        control: { value: 0.07, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 4,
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
    name: 'Echoes of the Storm',
    tooltip: 'Lingxi Gian appears to be observing something in the night sky.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'text',
        text: "Walking through the city late at night, you notice flashes of lightning illuminating the clouds above, but something seems strange about them. There's a... pattern, obscured just enough by your current view to be unreadable. Curiosity burning within you, you let your feet carry you to the northern watchtower.",
      },
      { kind: 'location', location: shenHendaWatchtowerName },
      {
        kind: 'text',
        text: 'Lingxi Gian is already there, standing in silence with her back to you, her gaze fixed on the stormy horizon. From here you can see the dance of the lightning more clearly, a strange pattern that twists and spirals through the clouds.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Read the lightning.',
            condition: {
              kind: 'affinity',
              element: 'cloud',
              amount: maxRealmAffinity.qiCondensation,
            },
            children: [
              { kind: 'location', location: shenHendaWatchtowerFormationName },
              {
                kind: 'text',
                text: 'You focus on the lightning, letting your affinity with the clouds guide your vision. The patterns become clearer, a series of intricate spirals that seem to pulse with energy. A formation, one on a truly incomprehensible scale. And one that seems to be growing more unstable by the moment.',
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"It's a formation?"`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'startled',
                text: `"You can read it?" She says, turning to you with a look of surprise. "I'm impressed. Most people can't see past the surface of the storm. But yes, it's a formation."`,
              },
            ],
          },
          {
            text: 'Greet her',
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                text: `"{forename}, what do you see. Up there?" She asks, gesturing at the sky without turning to you.`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I don't know, lightning?"`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"No, it's a formation." She says, turning to you. "But I can't blame you for not seeing it. Most people can't see past the surface of the storm."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'startled',
        text: `"The power involved in making something like this... Every time I see it, it takes my breath away." She turns back to the lightning, resting her arms on the railing encircling the tower edge.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"It's an echo of my ancestor's fall. Qi control formations, still active after all these years. We Gian are supposed to maintain them, keep them from destabilizing but..." She trails off, her fingers absently tracing patterns in the air. "How can we maintain something made by the ninth realm? Even if my incompetent cousins were focused on anything other than their own power, they couldn't do it."`,
      },
      {
        kind: 'text',
        text: 'A sudden surge of unnatural lightning illuminates her face, and you notice the dark circles under her eyes, the slight tremor in her usually steady hands.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Do you know what happens when these formations fail completely?" She asks, her voice growing quiet. "The sky will tear itself apart."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Tear itself apart?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"It is said that before Diao Gian made all... that." She waves a hand at the flashing power illuminating the sky. "Beasts filled the sky, creatures of lightning and storm and fury. After she made it, the skies became safe. Well, comparatively so anyway."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"If those stories are true, if the formation fails, outbreaks like the Leishe will no longer be 'outbreaks' but a simple fact of life. And yet, no one else seems to care, not my father the patriarch, no one but me. And I am powerless to do anything, forced to stand here and slowly watch my ancestral duties crumble."`,
      },
      {
        kind: 'text',
        text: 'Lightning crackles around her fingers as she speaks, arcing brighter with each word. In the sporadic illumination, you notice the tight set of her mouth, the slight crease between her brows.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'sad',
        text: `"Sometimes I wonder if anyone else even sees what's happening. The signs are there, but the other nobles are too caught up in their games of status and marriage to notice our world is changing. The qi is rising, everywhere. Did you know that?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I haven't noticed"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"It's not only the qi. The beasts are growing more numerous, more powerful. Ancient formations, made by the progenitors, are bit-by-bit failing. Everything is falling apart, and no one seems to care." She lets out a long sigh and slumps.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Step closer and join her at the edge',
            children: [
              {
                kind: 'text',
                text: "You move to stand beside her, your shoulders almost touching as you both look out at the troubled sky. The air tingles with electricity, though whether from the distant storms or her presence, you're not sure.",
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `Her voice softens. "You know, {forename}, sometimes I think you're the only one who actually listens. Not to the Gian name, or the tournament victories, but to me."`,
      },
      {
        kind: 'text',
        text: 'She turns to face you. The strange lightning catches the lines of her face, and for the first time you see no trace of the stiff, measured posture she usually holds.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"Would you... would you help me investigate this? I know it's asking a lot, but I trust your judgment. And perhaps..." She pauses, a slight flush colouring her cheeks that has nothing to do with the cold night air. "Perhaps together we might see what others have missed."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'd be honoured to help"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smiling',
                text: `A genuine smile breaks through her usual cold demeanour. "Thank you. I..." She catches herself, composure returning. "Come, there's something I want to show you."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'With a graceful gesture, she forms a platform of crackling energy beside her. Together, you step onto it, and with a crack of thunder, it launches into the night sky. The city lights twinkle below while the strange lightning dances in the clouds above.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Up here, you can see them clearly - the old formation anchor points." She points to several distant peaks, each occasionally illuminated by unnatural lightning. "Something is driving them into overdrive, and I intend to find out what."`,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Her hand brushes against yours as she lowers it. "Thank you for being here, {forename}. It's... nice not to face these mysteries alone."`,
      },
    ],
  },
};
