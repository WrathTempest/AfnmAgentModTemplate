import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const morningPracticeEncounter: CharacterEncounter = {
  id: 'jiaohuaLinMorningPractice',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  cooldown: { min: 4, max: 8 },
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'text',
      text: `You cross the training ground beside the tomb and stop when you see her. Jiaohua stands in the center of the clearing with her arms extended and her palms turned upward, eyes closed. Pale light pools above her right hand, cold and silver-blue. Above her left, the light burns gold, hot enough that the air above it shimmers.`,
    },
    {
      kind: 'text',
      text: `She shifts her weight to the left foot and the silver light surges while the gold dims, the transition fast, the two energies trading dominance in a single breath before she shifts again and they reverse. Moonrise to sunrise, sunrise to moonrise, the alternating glow casting shifting colour across her face while sweat darkens the collar of her robe and her breathing comes steady and controlled.`,
    },
    {
      kind: 'text',
      text: `You are close enough to feel the temperature shifts on your skin, warm then cold then warm again, before she hears someone approaching.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'text',
              text: `The light fades from her hands. She lowers her arms and looks at you, her pupils still narrowed to points, the muscles around her jaw still tight. A breath passes before her face eases and she blinks.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"There you are." She crosses the clearing toward you, her stride loose from the workout, and catches the front of your robe. Her fingers twist in the fabric and she pulls you down until your forehead touches hers, her skin hot and damp from the exercise. "Good. I want to show you the new transition. Stand behind me and put your hands on my shoulders. You will feel the channel switch through the contact."`,
            },
            {
              kind: 'text',
              text: `She turns and you position your hands where she directed. She runs the form again, and through your palms you feel the celestial qi route and reroute inside her, the cold moonrise channels giving way to the burning sunrise paths and back again. The speed of the switch sends a jolt through your own meridians each time.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"Feel that jolt? That is where most opponents break." Her voice is steady despite the sweat running down her neck. "By the time they adjust to the cold, I am already burning them."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `The light fades. She opens her eyes and finds you watching, and the set of her jaw softens.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"How long have you been standing there?" She pushes damp hair from her forehead with the back of her wrist. "Good, I need you. The transition is still half a second too slow and I cannot find the block on my own."`,
            },
            {
              kind: 'text',
              text: `She walks toward you, rolling her shoulders loose, and stops at arm's reach. The heat from her skin carries on the morning air.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"Tell me what you saw." She turns her palms up, the channels still faintly glowing. "You were watching the switch. Where does it stall? I trust your eye more than my own right now, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She drops her arms and shakes out her hands. "{forename}! You caught me in the middle of transition drills." She rolls her neck. "The moonrise-to-sunrise switch is still slower than I want it. Half a second too long between the channel routes, and it is driving me mad."`,
            },
            {
              kind: 'text',
              text: `She picks up a water flask from the edge of the clearing and drinks, then tosses it to you.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"If you have time, spar with me for a few rounds. I need someone who will not fold the moment I switch from cold to heat. You are one of the only people I trust to push back hard enough for the drill to matter."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `The light fades from her hands as she notices you, straightening to brush sweat-damp hair from her face.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Ah, {forename}!" She flexes her fingers. "I am running transition drills. The moonrise-to-sunrise switch is the foundation of everything House Lin teaches, and mine is still not fast enough. Can you believe that? Me, not fast enough." She picks up her water flask. "Stay and watch if you like. You might learn something."`,
            },
          ],
        },
      ],
    },
  ],
};
