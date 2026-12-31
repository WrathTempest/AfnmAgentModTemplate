import { ManualItem } from '../../../types';
import { defensiveShards } from '../../techniques/weapon/manual/1/defensiveShards';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';

export const ironFilingsGuardManual: ManualItem = {
  name: 'Iron Filings Guard',
  icon: defensiveShards.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: defensiveShards.name,
  style: {
    name: 'Iron Filings Guard',
    stances: [
      {
        name: 'Shake the Apron',
        stance: [hammerAnvil.name, hammerAnvil.name, defensiveShards.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Hammer the Edge',
        stance: [forgeDancingSword.name, hammerFoe.name, createWeakpoint.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Screen of Filings',
        stance: [reinforceWeaponry.name, reinforceWeaponry.name, forgeFleetingShield.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'A Jinshu apprentice was charged for every blade he broke in practice. The children of wealthy families could afford to begin again with sound metal. Those who had worked off the price of a single blade at the bellows generally took the pieces home in their aprons. This elementary defence is their contribution to the Weapon arts. Whilst the dancing sword occupies a foe, the fragments of its less fortunate predecessors gather about the cultivator to ward off the return blow.',
  stacks: 1,
  rarity: 'qitouched',
};
