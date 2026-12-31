import type { LocationEvent } from '../../../types/location';
import { syntheticZealFound } from '../../flags/eventFlags';
import { syntheticZealTalisman } from '../../items/talisman/syntheticZealTalisman';
import { lastSparringPuppet } from '../../monsters/coreFormation/lastSparringPuppet';

export const lastSparringPartner: LocationEvent = {
  rarity: 'transcendent',
  pity: true,
  condition: `${syntheticZealFound} == 0`,
  event: [
    {
      kind: 'text',
      text: 'You hear wood striking stone out among the dunes. A puppet stands in a ring of paving stones, tapping a practice sword against the edge of a slab. As you draw level with it, its single arm slides along a brass rail to the shoulder nearest you. A bronze heart hangs by a red cord over its leather chest pad.',
    },
    {
      kind: 'text',
      text: 'The puppet taps the heart with its sword. A barrier springs up close against its chest, scattering the sand caught under the cord. The puppet salutes you with the worn blade and waits at the edge of the ring.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Accept the bout.',
          children: [
            {
              kind: 'combat',
              enemies: [lastSparringPuppet],
              victory: [
                {
                  kind: 'text',
                  text: 'The practice sword falls from the brass fingers. When you stoop to return it, the puppet holds out the bronze heart. It waits for you to take the cord before closing its hand around the hilt.',
                },
                {
                  kind: 'addItem',
                  item: {
                    name: syntheticZealTalisman.name,
                    hiddenPotential: syntheticZealTalisman.minimumPotential,
                  },
                  amount: '1',
                },
                { kind: 'flag', flag: syntheticZealFound, value: '1', global: true },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'The flat of the wooden blade catches you across the ribs and sends you stumbling off the paving stones. The puppet stops at the edge of the ring and salutes.',
                },
              ],
            },
          ],
        },
        { text: 'Leave the ring.', children: [{ kind: 'exit' }] },
      ],
    },
  ],
};
