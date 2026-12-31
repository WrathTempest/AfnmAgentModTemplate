import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinChoker, jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinDomTraits } from './dualCultivationTraits';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../locations/locationNames';

export const daoPartnerDom: CharacterRelationshipDefinition = {
  requiredApproval: 20,
  relationshipCategory: 'Intimate',
  name: 'Dao Partner',
  tooltip:
    'Jiaohua Lin is your Dao partner. She gave you her control, and wears the proof at her throat.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She catches your hand and falls into step at your shoulder, the choker glinting at her throat. "Where to, {forename}?"`,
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
        text: `"I will be waiting." She lifts your hand and presses her forehead to your knuckles before letting go.`,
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
        text: `Jiaohua is tracing the fracture with one finger when you arrive. "There you are. I can get us through this time, {forename}." She pulls the satchel from her shoulder and nods at the mat on the floor. "I came prepared."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"So did I."`,
            children: [
              {
                kind: 'text',
                text: `You pull a gold choker from inside your robe, its links fine and close-set, a single clasp seated at the front.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her eyes drop to the choker in your hand and her fingers reach for it. You pull it back, out of her reach. "A collar, {forename}." Her voice drops. "Do you have any idea what you are asking me to wear?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I know exactly what I am asking."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'blushing',
                text: `"Nobody collars a Lin princess." Her fingers rise to the hollow of her own throat. She stands there for two breaths, thumb pressing against the spot where the clasp would sit, her eyes on yours. Then her chin lifts. "And I have been waiting for you to bring one, {forename}. Put it on me."`,
              },
            ],
          },
          {
            text: `"Tell me."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"I am a Lin princess. Nobody has ever collared me." Her fingers trace the hollow of her throat, pressing against the skin. She holds your gaze, and the corner of her mouth shifts. "I am asking you to be the first, {forename}. Put it on me."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You step close and fasten the clasp at the hollow of her throat. The gold rests at her collarbone, her pulse beating visible beneath it.`,
      },
      {
        kind: 'flag',
        flag: jiaohuaLinChoker,
        value: '1',
        global: true,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Now. Tell me what you changed."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"Me." She grins, one finger at the clasp of the choker. "I have been training to hold the synchronization longer." She presses her palms to the wall. "I will not fight you this time, {forename}."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `Your robe drops to your waist as you step behind her. You pull the sash from her robe and she goes still, hands flat against the stone, waiting. The silk winds around her wrists and through the deepest groove, pulling tight.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `She tests the binding and it holds, the choker shifting against her collarbone. "Oh, that is good, {forename}. Keep going."`,
      },
      {
        kind: 'text',
        text: `You tear a strip from the hem of your robe and knot it across her eyes. Her breathing changes, sharp and shallow against the stone. You work the clasp at her collar and push the fabric from her shoulders until her spine is bare against {your chest/the softness of your chest}, your palm flat over the center of her spine as qi floods into the meridian.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `The choker presses against her throat as she swallows. "I can feel the channels, {forename}. I am right here. Do not let go."`,
      },
      {
        kind: 'text',
        text: `Your arm comes around her waist and draws her back against you as the formation channels on both sides of the plate glow steady, copper-gold and violet feeding toward the cracked center in matched pulses. The fracture in the plate brightens.`,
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
            text: `The qi locks through her spine. The grooves under her bound hands flare white and the fracture splits wide, light pouring through the crack. She pulls hard against the sash, the choker gold against her bare throat, her back arching against {your chest/the softness of your chest} as the wall grinds apart and cold air floods the corridor.`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: `The synchronization fights you, her qi surging and scattering before it locks. The grooves under her bound hands glow white, the fracture splits wide, and light floods through as the wall grinds apart. Cold air rushes across your bare skin from the space beyond, her breath ragged against the stone, the choker catching the light flooding through the crack.`,
          },
        ],
        traits: jiaohuaLinDomTraits,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
      {
        kind: 'text',
        text: `You unknot the sash from her wrists and pull the blindfold from her eyes. Jiaohua blinks against the light and leans into you, her robe still bunched at her elbows. You draw her wrists in and run your thumbs along the inside of each one before folding her arms in against you.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her forehead drops against your shoulder. "{forename}." She breathes your name against your skin, then laughs, low and unsteady. "I trained for weeks and you still had to hold me through it."`,
      },
      {
        kind: 'text',
        text: `Cold air moves across your bare skin from the gap in the wall.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'startled',
        text: `She lifts her head, eyes wide. Her hands find her robe and pull it over her shoulders as she grabs the lantern off the floor. "Come, {forename}. Come, come."`,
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
        pose: 'pointing',
        text: `"Hold the light here, {forename}." She pulls a measuring cord from her satchel and stretches it between two carved cities on the fourth continent, then walks it across to the Nine Mountains. The choker glints at her throat as she holds the cord up for you to see. The span is the same.`,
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
        pose: 'examining',
        text: `She does not look up from the parchment. "Years at that wall, {forename}." The choker shifts at her throat as she leans over the ink, the brush steady now. "And here I am, wearing your collar, copying the find of a lifetime." She glances up at you. "I could get used to this." The brush returns to the stone. "When my family sees this, Hao will choke on his own tongue."`,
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
        text: `She looks up from her work the moment you enter and the brush goes down without hesitation. One finger traces the choker at her throat. "Lock the door." She rises from the desk. "I have been thinking about this for hours, {forename}."`,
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
        text: `She sags against you, her forehead pressing to your shoulder, her breath unsteady. "Yours, {forename}." Her hand finds yours and her fingers lace through yours, squeezing once. "Every time."`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her qi surges against yours and she catches it a beat too late. She laughs under her breath, unsteady. "Old reflex." Her fingers lace through yours. "Again. I have it this time."`,
      },
    ],
  },
};
