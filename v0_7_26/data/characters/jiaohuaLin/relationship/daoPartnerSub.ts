import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinSubTraits } from './dualCultivationTraits';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../locations/locationNames';

export const daoPartnerSub: CharacterRelationshipDefinition = {
  requiredApproval: 20,
  relationshipCategory: 'Intimate',
  name: 'Dao Partner',
  tooltip: 'Jiaohua Lin is your Dao partner, and you are hers completely.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `She traces the choker at your collar with one finger, her thumb resting over the clasp. "Ready, {forename}? Good {boy/girl}. Stay close."`,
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
        stabilityCostReduction: { value: 10, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    expeditionRole: {
      role: 'qiflow',
      rarity: 'resplendent',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `She smooths your robe at the collar and runs her thumb along the choker until she reaches the clasp, pressing it once. Her hand stays at the side of your neck for a moment. "Come back to me in one piece, {forename}." She holds your gaze. "I will notice if you do not."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Map Below',
    tooltip: 'Jiaohua Lin says the sealed wall is ready.',
    requirement: undefined,
    locationOverride: tombOfLuBuLinName,
    event: [
      {
        kind: 'location',
        location: tombSealedChamberName,
      },
      {
        kind: 'text',
        text: `The sealed chamber is different from the last time you were here. Jiaohua has pinned transcription sheets across the walls, her handwriting filling every margin. A thick silk mat covers the stone floor in front of the dead wall. Two formation-lanterns burn on iron brackets driven into the rock, and the sandalwood burner from her study sits in a niche beside them, the smoke curling through the cold air.`,
      },
      {
        kind: 'text',
        text: `The fracture in the formation plate is still visible, a pale line splitting the dark surface. Faint light flickers behind it.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `Jiaohua is tracing the fracture with one finger when you arrive. "There you are. I can get us through this time, {forename}." She shifts the satchel on her shoulder. "Weeks of practice. I can hold the frequency longer now."`,
      },
      {
        kind: 'text',
        text: `She reaches into the satchel and stops. Her fingers stay inside the leather, and her eyes move from the satchel to your face. The sandalwood smoke drifts between you. She pulls her hand free.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
      {
        kind: 'text',
        text: `A fine gold choker hangs from her fingers, its links catching the lantern light, a single clasp seated at the front. She holds it up between you, the clasp open, and her thumb runs along it once before she speaks.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `"I had this made for you." Her voice is quieter than usual, the brightness pulled back to something steady and deliberate. "Do you know what this is, {forename}?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Bare your throat.`,
            children: [
              {
                kind: 'text',
                text: `You tilt your chin up. Her breath catches, and the choker sways in her grip.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'flushed',
                text: `"Good." She steps close and fastens the clasp at the hollow of your throat. The gold sits cool against your skin, and her thumb traces the choker from clasp to collarbone before she lets go. "There. Perfect."`,
              },
            ],
          },
          {
            text: `"Tell me."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'blushing',
                text: `"It means you are mine, and I am yours." She steps close and lifts the choker to your throat, the clasp cold against the hollow. Her fingers work the metal shut and her thumb traces the choker once, pressing it flat against your skin. "There."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `She catches your hand and draws you toward the wall. "Good {boy/girl}. I have been waiting for this, {forename}." She presses your palms flat against the formation grooves.`,
      },
      {
        kind: 'text',
        text: `She pulls the sash from your robe and winds it around your wrists and through the deepest groove, pulling tight. She tears a strip from the hem of her own robe, knots it across your eyes, and everything goes dark. Her breath is warm against the back of your neck as she works the clasp at your collar and pushes the fabric from your shoulders. You hear the rustle of her own robe parting before bare skin presses against your back.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `The choker presses cool against your bare throat. "There you are, {forename}. Hold that for me. Just like that."`,
      },
      {
        kind: 'text',
        text: `Her hands at your shoulders turn you to face her, your back settling against the stone, your bound wrists stretched above your head. Her palm flattens over your heart and qi floods into the meridian. The formation grooves under your bound hands go hot, heat spreading through the stone into your skin.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `The choker shifts against your collarbone as she leans close. "I can feel the channels, {forename}. You are perfect. Hold still for me."`,
      },
      {
        kind: 'text',
        text: `Her hand finds your hip and pins you against the stone. The grooves under your palms pulse with heat, steady and matched, and a deep hum builds through the wall behind you. The stone vibrates against your spine.`,
      },
      {
        kind: 'dualCultivation',
        character: jiaohuaLinName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'approval',
            character: jiaohuaLinName,
            amount: '1',
          },
          {
            kind: 'text',
            text: `She sets the pace and holds it. Your qi locks to hers through every point where skin meets skin: her palm over your heart, her breasts against your chest, your bound wrists trembling in the grooves above your head. The stone under your hands burns white-hot and a crack splits through the wall with a sound that hits your chest. Her fingers close over the choker at your throat as the qi feedback surges through both of you, and the wall grinds apart behind you, cold air flooding across your bare skin from the space beyond.`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: `Your qi fights hers before it locks. Her fingers close over the choker at your throat as she holds you against the stone through the qi feedback tearing through both of you. The stone under your bound hands burns and a crack splits through the wall, the sound deep enough to shake your ribs. The wall grinds apart and cold air floods across your bare skin from the space beyond.`,
          },
        ],
        traits: jiaohuaLinSubTraits,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
      {
        kind: 'text',
        text: `She pulls the blindfold from your eyes and unknots the sash from your wrists. You blink against the light, your arms dropping free, the gold choker still cool at your throat. She draws you in as you find your footing.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her forehead presses to yours. "Good {boy/girl}, {forename}." She breathes your name, warm and close. "You held perfectly."`,
      },
      {
        kind: 'text',
        text: `Cold air moves across your bare skin from the gap in the wall.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'startled',
        text: `She lifts her head, eyes wide. She pulls your robe up over your shoulders and grabs the lantern off the floor. "Come, {forename}. Come, come."`,
      },
      {
        kind: 'text',
        text: `The ceiling stops you. A carving covers every span of it: mountain ranges scratched deep into stone, rivers traced in silver, coastlines, settlement marks in gold. You find the Nine Mountains range south of center and the Jade Forest east of it. Gold marks cluster thick around both, but your fingers trace the spot where Shen Henda stands and find bare stone. The pass where the sect keeps its gate is the same.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
      {
        kind: 'text',
        text: `Your fingers follow the coastline east past the Jade Forest. It curves into a peninsula thick with gold marks, then opens onto a second landmass, mountain ranges and silver river networks feeding into junction points. A third beyond that. A fourth. The carvings run all the way to the far wall.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `Jiaohua is already at the far wall, lantern held high. Her finger jumps across the ceiling, continent to continent. "One, two, three..." She keeps counting. "Eight." She looks at you. "{forename}, there are eight."`,
      },
      {
        kind: 'text',
        text: `You walk the perimeter together. The fourth landmass has peaks scratched so deep your fingertips catch in the grooves. The sixth has a river delta that fills half the wall, gold marks crowding its banks.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `She presses the lantern into your hands. "Hold this steady." She pulls a measuring cord from her satchel and stretches it between two carved cities on the fourth continent, then walks it across to the Nine Mountains. She holds the cord up. The span is the same.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Where did it all go?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `She lowers the cord. "I have no idea." Her eyes stay on the ceiling.`,
              },
            ],
          },
          {
            text: `Point out that the settlement marks on the known landmass do not match any existing city.`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"I saw." She runs her thumb across where Shen Henda stands and finds bare stone under her fingertip.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `She sets the lantern on the floor and pulls parchment and ink from her satchel. Her first line wavers, steadies, and begins copying the nearest section of ceiling.`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `She does not look up from the parchment. "Years at that wall, {forename}." The brush dips and returns to the stone. "And here you are, wearing my collar, holding my light while I copy the find of a lifetime." She glances up at you. "I could get used to this." The brush returns to the stone. "When my family sees this, Hao will choke on his own tongue."`,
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
        text: `She traces a finger along the choker at your throat, her smile bright. "Come here, {forename}. On your knees." Her thumb rests at the clasp, her touch unhurried. "There. Beautiful. Let me see you properly."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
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
        text: `Her hand drops from the choker and she presses her lips to your forehead. "Good {boy/girl}. Perfectly done, {forename}."`,
      },
      {
        kind: 'text',
        text: `She takes your wrists in both hands and runs her thumbs over the skin where the bindings held, then draws you close and lets you rest against her.`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her hand drops from the choker and her palm comes to rest flat over your heart, her voice going quiet. "Hey. Talk to me, {forename}. What is going on?"`,
      },
    ],
  },
};
