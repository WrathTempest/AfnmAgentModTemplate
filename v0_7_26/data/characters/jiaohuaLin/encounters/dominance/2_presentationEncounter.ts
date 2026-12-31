import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import {
  shenHendaCityName,
  linReceptionHallName,
  shenHendaCityStreetName,
  mausoleumGateName,
} from '../../../../locations/locationNames';
import { genericLinNoble } from '../../../genericNobleLinMan';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const presentationEncounter: CharacterEncounter = {
  id: 'jiaohuaLinPresentation',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} < 2`,
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `The upper city streets are quieter at dusk, the vendor stalls shuttered and the foot traffic thinned to a handful of cultivators heading home. You are cutting through the terrace district when a hand catches your elbow from behind and pulls you to a stop.`,
    },
    {
      kind: 'text',
      text: `Jiaohua steps around to face you. Her golden hair is pinned high above a dark jade robe with a stiff mandarin collar, and she smells of sandalwood and formation ink. She hooks her fingers into the crook of your elbow and turns you back the way you came.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text: `"Perfect timing! The Lin family is hosting tonight and the people worth knowing are already inside." She presses her shoulder against yours. "Stay close, {forename}. I will introduce you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Lead the way."`,
          children: [
            {
              kind: 'text',
              text: `You shift your elbow, letting her hand settle into a natural position against your forearm. Her grip loosens by a fraction, her thumb resting flat instead of hooked. The adjustment draws her half a step closer, her sleeve pressed flush against yours as you walk up the terrace steps.`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `"You could have asked."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Where is the fun in that?" She squeezes your arm.`,
            },
            {
              kind: 'text',
              text: `You tuck her arm tighter against your ribs and set the pace yourself, your stride long enough that she has to press close to keep up. Her hip bumps yours with every other step as you climb the terrace steps, and her fingers dig into the crook of your elbow to keep her balance.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'location',
      location: linReceptionHallName,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
    {
      kind: 'text',
      text: `She pulls you through the reception hall doors into a packed room. Heated wine steams on the serving tables and voices echo under the vaulted stone ceiling. Cultivators stand in loose clusters across the floor, and every third one wears Lin family jade.`,
    },
    {
      kind: 'text',
      text: `She steers you through the crowd with small pressures on your arm, guiding you around a knot of junior disciples comparing sword forms and past a pair of older women sharing a scroll, until you reach the wide staircase at the far wall where cooler air spills down from the terrace above.`,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
    {
      kind: 'text',
      text: `A man in layered grey silk stands at the terrace railing, a wine cup held loosely in thick fingers. The Lin family jade hangs from his belt on a braided cord. Deep lines bracket his mouth and deepen when he turns toward Jiaohua. His gaze moves from her face to the arm linked through yours, lingers there, then rises to meet your eyes.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [jiaohuaLinName],
      right: [genericLinNoble.name],
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `Jiaohua inclines her head, all warmth. "Elder! I am so glad you are here. I wanted to share our progress on the tomb's eastern wing. The deeper Mystical Regions have yielded more than we expected." Her fingers tighten on your arm. "The breakthrough came from a dual-branch qi method I developed during our sessions."`,
    },
    {
      kind: 'speech',
      character: genericLinNoble.name,
      text: `The elder turns toward you, his cup lowering to rest against the railing. "You are the one who has been running the deeper Mystical Regions, yes? I have read the expedition reports. You have survived regions my own people could not enter." He waits, watching your face.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smug',
      text: `Jiaohua answers before you can open your mouth. "Oh, {forename} is far too modest to tell you the details." She turns her body, angling herself between you and the elder so that his line of sight passes through her shoulder to reach you. "The next phase will require keys to the regions closest to the core. I have a proposal drafted, if you have a moment?"`,
    },
    {
      kind: 'text',
      text: `The elder listens while Jiaohua outlines the proposal. Twice he looks past her shoulder toward you, his mouth half-open. Both times Jiaohua shifts the topic before he speaks, her voice unhurried, her hand still locked on your arm. A draft from the open windows pushes the formation lanterns on their chains, and amber light slides across the silk banners overhead.`,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
    {
      kind: 'text',
      text: `The elder sets his wine cup on the railing and folds his arms. He looks directly at you, past Jiaohua's shoulder, and asks what you found in the deeper Mystical Regions. Jiaohua's fingers press into your forearm, a quick, sharp pulse of pressure.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Let her speak for you.`,
          children: [
            {
              kind: 'text',
              text: `The elder waits for you to answer. You glance at Jiaohua and she catches the look, stepping forward with a smile that covers the pause.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"The deeper Mystical Regions contain formations old enough to kill, and {forename} has survived every one of them. The passages open to sustained qi input at frequencies my researchers cannot produce." She angles her body between you and the elder, her hand still on your arm. "The next phase will tell us whether the core regions respond to the same method."`,
            },
            {
              kind: 'text',
              text: `The elder nods along, asks two clarifying questions about the annex seals, and excuses himself with a shallow bow.`,
            },
            {
              kind: 'setCharacter',
              character: jiaohuaLinName,
            },
            {
              kind: 'text',
              text: `Jiaohua guides you off the terrace and into a side corridor where the lantern light thins to a dim amber wash. The stone walls muffle the hall's noise to a low hum. She pushes you back against the wall with one hand flat on your chest and steps in close, her body a hand's width from yours.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `Jiaohua's fingers curl into the fabric of your robe at the chest, pulling the collar taut. She leans in until her breath is warm against your jaw. "You were perfect in there." Her thumb traces a line down the center of your chest and stops. "Same time next gathering. I will send for you."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDominance,
              value: `${jiaohuaLinDominance} + 1`,
              global: true,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
        {
          text: `Slip free of her arm and speak for yourself.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'stern' },
            {
              kind: 'text',
              text: `You slide your arm free of hers and step past her shoulder into the elder's line of sight. He watches you describe the deeper Mystical Regions, the ancient formations still active inside them, and when he asks how far past the outer layers you have reached you answer that one too while Jiaohua stands quiet behind you with her hands clasped at her waist.`,
            },
            {
              kind: 'text',
              text: `He thanks you both and takes his wine cup with him across the terrace.`,
            },
            {
              kind: 'setCharacter',
              character: jiaohuaLinName,
            },
            {
              kind: 'text',
              text: `Jiaohua catches your wrist the moment he turns away and pulls you into the side corridor, her stride quick enough that the amber lantern light smears as you pass through it. You let her pull you three steps before you plant your feet, turn her by the shoulder, and press her back against the stone wall. Her collar has shifted during the introductions and you straighten it, your fingers tracing the stiff mandarin collar down to the jade clasp at her throat while her chin lifts to give you room.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"You are not the one who should be dragging people into corridors, {forename}." Her shoulders press flat against the stone, her palms open at her sides.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Your collar was crooked."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'serious',
                      text: `Her fingers close around your wrist at her throat. "Elder Qiao makes no decisions. I was steering us toward someone who matters." Her grip tightens on your wrist, holding it against her throat. "Next time, tell me before you decide to speak for yourself. I would have made room for you."`,
                    },
                  ],
                },
                {
                  text: `"Next time, introduce me properly."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'blushing',
                      text: `Her fingers close around your wrist at her throat. "Next time, tell me beforehand that you want to be introduced." Her grip tightens on your wrist. "I would have let you speak, {forename}. All you had to do was ask."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
      ],
    },
  ],
};
