import { ManualItem } from '../../../types';
import { overloadCore } from '../../techniques/weapon/manual/4/overloadCore';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { stormOfSteel } from '../../techniques/weapon/4/stormOfSteel';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';

export const yuMaiCoreDemolitionMethodManual: ManualItem = {
  name: 'Yu Mai Core Demolition Method',
  icon: overloadCore.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: overloadCore.name,
  style: {
    name: 'Yu Mai Core Demolition Method',
    stances: [
      {
        name: 'Clear the Lower Gallery',
        stance: [
          hammerAnvil.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          forgeUnstableGuardian.name,
          hammerAnvil.name,
          regenerativeMetal.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Shore the Roof',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          hammerAnvil.name,
          replicateMaterials.name,
          forgeUnstableAutomaton.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Arm the Escort',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          replicateMaterials.name,
          forgeDancingSword.name,
          forgeDancingAxe.name,
          forgeDancingDagger.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Hold the Gallery Mouth',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          spinGrinder.name,
          igniteFurnace.name,
          stormOfSteel.name,
          stormOfSteel.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Drop the Crossbeam',
        stance: [
          forgeBerserkDrone.name,
          overloadCore.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          stormOfSteel.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Recover the Scrap',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          efficientRepurposing.name,
          replicateMaterials.name,
          stormOfSteel.name,
          regenerativeMetal.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Efficient Repurposing', check: '<', value: 2 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    "When beasts broke through a lower gallery of Yu Mai, the mine escort had until the last miner reached the gate to draw his puppets back. Quite often one was too badly damaged to answer. An escort captain learned to drive what qi remained in such a puppet straight into its core. The blast checked the beasts long enough for the gate to close, and scraps of the broken frame flew all the way back to its master's hands. His successors still teach the form for use in a fighting withdrawal.",
  stacks: 1,
  rarity: 'qitouched',
};
