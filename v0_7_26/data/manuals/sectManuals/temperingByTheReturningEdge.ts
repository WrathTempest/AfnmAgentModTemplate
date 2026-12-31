import { ManualItem } from '../../../types';
import { forgeShavings } from '../../techniques/weapon/manual/2/forgeShavings';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';

export const temperingByTheReturningEdgeManual: ManualItem = {
  name: 'Tempering by the Returning Edge',
  icon: forgeShavings.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: forgeShavings.name,
  style: {
    name: 'Tempering by the Returning Edge',
    stances: [
      {
        name: 'Dress the Edge',
        stance: [hammerAnvil.name, forgeFleetingShield.name, igniteFurnace.name, hammerFoe.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Work the Filings',
        stance: [
          spinGrinder.name,
          forgeDancingDagger.name,
          forgeDancingSword.name,
          forgeUnstableAutomaton.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Gather the Filings',
        stance: [
          forgeShavings.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Brace the Shield',
        stance: [
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Peen the Edge',
        stance: [
          hammerFoe.name,
          reinforceWeaponry.name,
          createWeakpoint.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Clever utilization separates good Weapon users from great ones, and even the shavings from a dancing dagger are worth keeping. Temper the edge, gather the metal it sheds and return to the anvil. With every exchange your arsenal grows. The fearsome potential of these arts lies in their adaptability.',
  stacks: 1,
  rarity: 'qitouched',
};
