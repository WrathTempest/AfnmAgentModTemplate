import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const coldWeatherEncounter: CharacterEncounter = {
  id: 'jiaohuaLinColdWeather',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `Your breath comes out in thin clouds that dissolve against the ceiling as you push further into the corridors. Condensation beads on the stone walls and soaks through your sleeves where you brush against them. The formation-lanterns here burn low and blue, barely enough light to read by, and the cold settles into your joints with each step.`,
    },
    {
      kind: 'text',
      text: `Jiaohua sits cross-legged on a flat rock near the third junction, a formation-lantern at her feet, her outer robe pulled tight around her shoulders with frost crystals lining the collar where her breath has frozen against the fabric. A survey chart is spread across her knees and a stick of charcoal sits motionless in her hand, her fingertips white where they grip the edges of the parchment.`,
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
              pose: 'offering',
              text: `She spots you and holds out one hand. "Sit. You are warmer than this rock."`,
            },
            {
              kind: 'text',
              text: `You settle beside her. She leans into your shoulder, and the cold radiates off her in waves, seeping through your sleeve where her arm presses against yours. Her grip on your arm is firm despite the stiffness in her fingers.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"I have been down here since the fourth hour. The formation lines are clearest when the stone contracts in the cold." She turns the survey chart toward you with her free hand. "Look. The secondary lattice is fully visible for the first time since we started the survey. I need another hour to finish mapping it."`,
            },
            {
              kind: 'text',
              text: `Her shoulder digs into yours as she traces a line on the chart with the charcoal, the cold having locked the ink in her spare brush and left a thin skin of ice floating in the water dish beside the lantern. She does not ask you to leave, and her weight against your side increases by slow degrees as the hour passes and the blue light picks out the formation grooves in the stone around you.`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `She looks up when she hears your footsteps. Her hands go still in her lap, and the charcoal slips from her stiff fingers onto the parchment, leaving a dark mark across the diagram. She stares at it, then at you.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"I should have moved an hour ago. I got caught up." She pulls her robe tighter but stays where she is. "Would you walk with me to the main corridors, {forename}? I have been sitting too long and I think my legs have forgotten how to work."`,
            },
            {
              kind: 'text',
              text: `She holds out one hand for you to pull her up. Her fingers are cold when yours close around them, the joints stiff and slow to grip. You haul her to her feet and she stamps the numbness out of her legs, wincing, the survey chart rolled under her arm.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"The cold makes the formation lines visible. That is the only reason I stay down here this long." She flexes her free hand, working the colour back into her fingertips. "Next time I will bring a second robe. Or ask you to come earlier."`,
            },
            {
              kind: 'text',
              text: `You walk together toward the main corridors. The air warms by slow degrees, and the condensation on the walls thins to a faint dampness. She keeps close enough that her arm brushes yours in the narrow passage, the survey chart tucked between you.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `She notices you and rises, shaking her hands loose as the charcoal drops from numb fingers and rolls across the flat rock.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"The cold makes the dormant channels visible! Wonderful for research, terrible for fingers." She pulls her robe tighter with a sharp tug and scoops up the charcoal. "I was about to take a break. Walk with me, {forename}? The main corridors are warmer."`,
            },
            {
              kind: 'text',
              text: `You walk together up the passage. The formation-lanterns brighten from blue to amber as the air warms, and she rolls the survey chart between her palms to keep her hands moving. The colour returns to her fingertips by the time you reach the second junction, and she tucks the chart into her sleeve and straightens her collar where the frost has dampened the fabric.`,
            },
          ],
        },
      ],
    },
  ],
};
