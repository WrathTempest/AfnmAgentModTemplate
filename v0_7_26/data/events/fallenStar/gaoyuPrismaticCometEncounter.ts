import { LocationEvent } from '../../../types/location';
import { getNumericReward } from '../../../util/getNumericReward';
import { shardsV } from '../../items/technique/shard';
import { prismaticComet } from '../../monsters/fallenStar/prismaticComet';
import { createWorldRejectedEnemy } from './createWorldRejectedEnemy';

const gaoyuPrismaticCometFound = 'gaoyuPrismaticCometFound';

const gaoyuPrismaticComet = createWorldRejectedEnemy(
  prismaticComet,
  'World-Rejected Prismatic Comet',
  0.0003,
  0.008,
);

export const gaoyuPrismaticCometEncounter: LocationEvent = {
  rarity: 'transcendent',
  pity: true,
  condition: `${gaoyuPrismaticCometFound} == 0`,
  event: [
    {
      kind: 'text',
      text: 'A lance of ruby fire punches through the cloud below and sears across the plateau. You drop flat as it passes overhead, close enough to bake the moisture from your sleeves. The cliff edge erupts behind you and showers your back with chips of hot stone.',
    },
    {
      kind: 'text',
      text: 'A horned shape heaves out of the cloud, its body black enough to swallow the daylight around it. Three fires burn among its hooked limbs, ruby, sapphire, and emerald, each dragging a different colour through the mist. It surges over the ledge and rakes the plateau with limbs that leave smoking grooves in the rock.',
    },
    {
      kind: 'text',
      text: "Mist beads on your sleeves, cool against your skin. You feel ambient qi saturating every drop. Along the creature's outline, black matter peels away in ribbons, and one hooked limb thins, breaks, and scatters as sparks before it can reach the rock.",
    },
    {
      kind: 'text',
      text: 'The emerald fire gutters out with half the creature still hanging below the ledge. It gathers the ruby and sapphire flames against its shrinking chest and hauls itself higher. A hooked limb snaps against the ledge, dropping the creature until only two claws hold it above the clouds. Ruby light floods the stone around you.',
    },
    {
      kind: 'flag',
      flag: gaoyuPrismaticCometFound,
      value: '1',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Retreat along the shelf and watch',
          children: [
            {
              kind: 'text',
              text: 'You retreat along the shelf until the broken mass can no longer reach you. It drifts after you, scraping a black line across the rock, before the last light in its core goes dark. The body comes apart and falls through the cloud as a trail of coloured sparks.',
            },
          ],
        },
        {
          text: 'Meet it at the cliff edge',
          children: [
            {
              kind: 'combat',
              enemies: [gaoyuPrismaticComet],
              victory: [
                {
                  kind: 'text',
                  text: 'The black mass strikes the shelf hard enough to crack the rock. Ten crystal splinters remain solid among its scattered fires, and several spirit stones lie wedged in the stone beneath it.',
                },
                {
                  kind: 'dropItem',
                  items: shardsV.map((shard) => ({ item: { name: shard.name }, amount: '1' })),
                  count: '10',
                },
                {
                  kind: 'money',
                  amount: '' + getNumericReward(900, 'meridianOpening', 'Early'),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'A burst of ruby fire forces you back from the edge. Before the creature can turn on you again, its lowest light gutters out. The rest of its body unravels into coloured sparks that the plateau wind scatters through the cloud below.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
