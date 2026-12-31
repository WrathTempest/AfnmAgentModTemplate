import { LocationEvent } from '../../../types/location';
import { getNumericReward } from '../../../util/getNumericReward';
import { shardsV } from '../../items/technique/shard';
import { starEater } from '../../monsters/fallenStar/starEater';
import { createWorldRejectedEnemy } from './createWorldRejectedEnemy';

const shouStarEaterFound = 'shouStarEaterFound';

const shouStarEater = createWorldRejectedEnemy(
  starEater,
  'World-Rejected Star Eater',
  0.00007,
  0.0014,
);

export const shouStarEaterEncounter: LocationEvent = {
  rarity: 'transcendent',
  pity: true,
  condition: `${shouStarEaterFound} == 0`,
  event: [
    {
      kind: 'text',
      text: 'The hill bucks beneath your boots. Soil bursts from its crest as a black claw punches through the turf and rakes a trench down the slope. You catch yourself on a stone. On the far side, a second claw hooks over the ridge and drags the rest of the creature into view.',
    },
    {
      kind: 'text',
      text: 'The beast hauls itself forward on two massive forelimbs, one dragging uselessly behind it. Cracked stone plates cover a body larger than a Xiaobu, and blue crystal burns in the gaps. Its weight crushes the grass flat while black crust sloughs from its belly and crumbles in the air.',
    },
    {
      kind: 'text',
      text: "Ambient qi rests warm against your skin. Where it touches the beast's exposed crystal, the blue surface clouds over and pale fractures race inward. A black plate falls into the grass and turns to grit before the beast lifts its white, skull-shaped face toward you.",
    },
    {
      kind: 'text',
      text: 'The beast lunges while another fracture splits its chest. Its wounded forelimb collapses halfway through the charge, giving you time to throw yourself down the slope before the other claw tears through the turf behind you. More of its shell crumbles as it drags itself around to follow.',
    },
    { kind: 'flag', flag: shouStarEaterFound, value: '1', global: true },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Stay out of its reach',
          children: [
            {
              kind: 'text',
              text: 'You lower yourself behind the ridge and keep the creature in sight through the grass. It drags itself three steps down the slope before its front limbs fold and the weight of its shell drives them into the soil.',
            },
            {
              kind: 'text',
              text: 'Pale fractures spread from every joint until the black plates split apart. Blue fragments scatter down the slope, bright enough to colour the grass around them, then turn cloudy and collapse into powder. Within a few breaths, the wind lifts the last blue-grey dust from the grass.',
            },
          ],
        },
        {
          text: 'Attack while it is dying',
          children: [
            {
              kind: 'text',
              text: 'You step over the ridge and release your qi. The creature tears one forelimb free of the earth and turns on you. Its claws strike deep enough to throw clods of soil across the hillside, even as pale fractures spread through the limb.',
            },
            {
              kind: 'combat',
              enemies: [shouStarEater],
              victory: [
                {
                  kind: 'text',
                  text: 'The stone across its chest finally splits. Black plates turn grey and break apart beneath your hands as you pull ten crystal splinters from the collapsing shell. Several spirit stones lie wedged in the soil beneath its chest.',
                },
                {
                  kind: 'dropItem',
                  items: shardsV.map((shard) => ({ item: { name: shard.name }, amount: '1' })),
                  count: '10',
                },
                {
                  kind: 'money',
                  amount: '' + getNumericReward(800, 'bodyForging', 'Early'),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'One sweep of its arm tears the ground open in front of you. You retreat beyond the ridge before the next can land. When you look back, the creature is on its side, clawing furrows into the earth while pale fractures race across its body.',
                },
                {
                  kind: 'text',
                  text: 'The orange light behind its eyes goes dark. Blue fragments spill from the broken shell, turn cloudy in the grass, and collapse into powder before you can approach again.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
