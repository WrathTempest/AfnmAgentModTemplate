import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../../locations/locationNames';
import { jiaohuaLinSubTraits, jiaohuaLinDomTraits } from '../../relationship/dualCultivationTraits';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const dualCultivationPracticeEncounter: CharacterEncounter = {
  id: 'jiaohuaLinDualCultivationPractice',
  condition: `(${devotedPath} || ${defiantPath})`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombSealedChamberName,
    },
    {
      kind: 'text',
      text: `You feel the privacy ward before you see it, a pressure against your skin as you cross the sealed threshold of the lower wing. The formation closes behind you and the corridor narrows to a single chamber lit by two formation-lanterns burning low on iron brackets. The air is warm and close, thick with sandalwood from a clay burner set into a wall niche.`,
    },
    {
      kind: 'text',
      text: `Jiaohua has cleared the survey equipment from the floor and replaced it with a thick silk mat, two cushions at one end, a stoppered ceramic bottle and two small cups on a stone tray beside them. Her outer robe is folded on a shelf cut into the wall, and the inner robe she wears is pale grey silk, the collar loose, the sash untied and draped across her shoulders. She turns when she hears your footsteps on the stone.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"Seal it." She watches you over her shoulder, one hand resting on the sash draped across her collarbones. "The ward is beside the entrance. Hold until the light dims."`,
            },
            {
              kind: 'text',
              text: `You press your palm flat against the stone and the formation plate pulses warm against your skin, the glow at the corridor's edge deepening and settling as the air in the chamber tightens. Jiaohua's gaze stays on you the entire time, and when you turn back to face her, she is already crossing the distance between you.`,
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'flushed' },
            {
              kind: 'text',
              text: `Her fingers find your collar first. She works the clasp open, her knuckles brushing the hollow of your throat, and pushes the outer fabric off your shoulders. The silk pools around your elbows before you can shrug free. Her palms settle flat against your chest, fingers spread, and she presses you backward one step, then another, until the backs of your knees hit the edge of the mat.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"Sit." Her hands slide from your chest to your shoulders and push down with steady pressure. "Four hours of formation work on the western wall today, {forename}. Do you know what I spent the whole time thinking about?"`,
            },
            {
              kind: 'text',
              text: `You sit. She follows you down, her knees settling on the mat on either side of your hips, and pulls the sash from her own shoulders. The inner robe falls open. She takes your hands and places them where she wants them, one on her waist, one at the small of her back, then leans forward until her mouth is beside your ear.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"Do not move your hands until I tell you."`,
            },
            {
              kind: 'text',
              text: `Her breath is warm against your neck. Her fingers work the remaining fabric from between your bodies, and her qi stirs at the contact, sunrise heat radiating from her palms wherever they press against bare skin. The formation-lanterns flicker as the celestial energy in the chamber shifts, drawn toward the two of you.`,
            },
            {
              kind: 'dualCultivation',
              character: jiaohuaLinName,
              traits: jiaohuaLinSubTraits,
              success: [
                {
                  kind: 'qi',
                  amount: 'maxqi * 0.3',
                },
                {
                  kind: 'approval',
                  character: jiaohuaLinName,
                  amount: '1',
                },
                {
                  kind: 'text',
                  text: `She sets the rhythm. Her weight shifts and presses you back against the silk, your shoulders flat on the mat, her knees tight on either side of your hips. Her hands find your wrists and pin them above your head, and the qi exchange follows the current she builds, sunrise heat flooding through your channels in long, deliberate pulses that peak when she presses down and release when she pulls back. The ward hums in time with the pulse between your bodies. When the energy crests, her grip on your wrists tightens hard enough to leave marks, and the celestial qi spills through both of you at once, gold and silver light spreading through your meridians.`,
                },
              ],
              failure: [
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  pose: 'blushing',
                  text: `Her hand closes around your jaw, tilting your face toward hers. "There you go, wandering off on me." She adjusts her position over you, her qi pressing against yours with renewed intent. "Focus on my voice, {forename}. We start again."`,
                },
              ],
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
            {
              kind: 'text',
              text: `The formation-lanterns have burned to amber and the ward still holds, a faint hum in the stone beneath your back. Residual qi traces silver and gold lines along Jiaohua's skin where it presses against yours: her shoulder, her hip, the arm draped across your chest. The sandalwood in the wall niche has burned to grey ash.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `She traces a line down the center of your chest with one finger, the touch idle, proprietary. "You did well." Her nail catches at your sternum. "The ward holds for another hour. I have not decided if I am finished with you."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `She watches you from the center of the mat, the sash trailing from her fingers. "You came." Her mouth lifts at one corner, and she sets the sash down. "Everything is ready. I prepared what I could."`,
            },
            {
              kind: 'text',
              text: `The ward is still open behind you. You reach for the formation plate and seal it yourself, the stone warm under your palm. When the light dims and the air tightens, Jiaohua's shoulders drop a fraction of an inch.`,
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
            {
              kind: 'text',
              text: `You cross the chamber to her. She holds still as you reach for the collar of her inner robe, her chin lifting to give you access to the fabric at her throat. Your fingers hook the silk and draw it back from her shoulders. She exhales when the cloth slides down her arms. Her hands rise toward your chest, then stop, hovering, waiting.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"Tell me what you want." Her fingers curl an inch from your collar. "I set everything up but this part is yours to..." She stops when your hand closes around her wrist and guides it to the clasp at your throat.`,
            },
            {
              kind: 'text',
              text: `She unfastens it. Her hands are steady now that you have given direction, and she strips the fabric from you with the same precision she uses on formation work, each motion deliberate, following the path you set. When the last layer falls, she stands bare in the lantern light, her golden hair loose against her shoulders, her eyes on your face.`,
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'flushed' },
            {
              kind: 'text',
              text: `You guide her down onto the mat. Her back settles against the silk, and she reaches for you, pulling you close. The first full contact of skin sends a pulse of celestial qi through your meridians, her moonrise cold against your warmth, the channels finding each other and opening. The formation-lanterns gutter as the energy in the chamber bends toward the two of you.`,
            },
            {
              kind: 'dualCultivation',
              character: jiaohuaLinName,
              traits: jiaohuaLinDomTraits,
              success: [
                {
                  kind: 'qi',
                  amount: 'maxqi * 0.3',
                },
                {
                  kind: 'approval',
                  character: jiaohuaLinName,
                  amount: '1',
                },
                {
                  kind: 'text',
                  text: `You direct and she follows. Your hand at her hip sets the pace, and the qi exchange runs where you send it, moonrise cold yielding to your current in long, slow pulls that build until her back arches off the silk. Her grip on your shoulders tightens with each wave, her breath ragged against your neck. When the energy peaks, she presses her face into the hollow of your throat, her whole body shaking, and the celestial qi breaks through both of you, gold and silver light filling the chamber.`,
                },
              ],
              failure: [
                {
                  kind: 'text',
                  text: `Her qi flares against yours, pushing hard before it stutters and drops. Her hands unclench from your shoulders, fingers spreading wide.`,
                },
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  pose: 'blushing',
                  text: `"I fought you again." She exhales, short and sharp, and opens her hands against your shoulders. "Show me. Guide my hands where they need to go. I will follow."`,
                },
              ],
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
            {
              kind: 'text',
              text: `The formation-lanterns have burned to amber and the ward still holds. Jiaohua lies against the silk beside you, her golden hair fanned across the mat, residual qi tracing silver and gold lines along her bare skin. The sandalwood in the wall niche has burned to grey ash.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `She turns her face toward you, her cheek warm against the silk. "You are very good at that, {forename}." Her hand finds yours and her fingers lace through. "I am glad you are."`,
            },
          ],
        },
      ],
    },
  ],
};
