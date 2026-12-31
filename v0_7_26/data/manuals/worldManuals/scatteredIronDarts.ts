import { ManualItem } from '../../../types';
import { splinterBore } from '../../techniques/weapon/manual/6/splinterBore';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeUnstableCommander } from '../../techniques/weapon/6/forgeUnstableCommander';
import { forgeUnstableWeaponlord } from '../../techniques/weapon/6/forgeUnstableWeaponlord';
import { forgeDancingChainWhip } from '../../techniques/weapon/5/forgeDancingChainWhip';
import { magneticAlignment } from '../../techniques/weapon/6/magneticAlignment';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { forgeUnstableRipper } from '../../techniques/weapon/5/forgeUnstableRipper';
import { repairPuppets } from '../../techniques/weapon/2/repairPuppets';
import { livingMetalShell } from '../../techniques/weapon/5/livingMetalShell';
import { stormOfSteel } from '../../techniques/weapon/4/stormOfSteel';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { forgeShardCannon } from '../../techniques/weapon/4/forgeShardCannon';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';

export const scatteredIronDartsManual: ManualItem = {
  name: 'Scattered Iron Darts',
  icon: splinterBore.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: splinterBore.name,
  style: {
    name: 'Scattered Iron Darts',
    stances: [
      {
        name: 'Comb the Yard',
        stance: [
          endlessShattering.name,
          hammerAnvil.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          hammerAnvil.name,
          forgeFleetingShield.name,
          replicateMaterials.name,
          forgeUnstableGuardian.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Empty the Barrow',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          efficientRepurposing.name,
          replicateMaterials.name,
          forgeFleetingShield.name,
          regenerativeMetal.name,
          forgeUnstableAutomaton.name,
          forgeUnstableCommander.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Sort the Iron',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          replicateMaterials.name,
          forgeUnstableWeaponlord.name,
          forgeFleetingShield.name,
          forgeDancingChainWhip.name,
          magneticAlignment.name,
          spinGrinder.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Clad the Frame',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          forgeUnstableRipper.name,
          repairPuppets.name,
          livingMetalShell.name,
          replicateMaterials.name,
          stormOfSteel.name,
          magneticAlignment.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Bore the Second Barrel',
        stance: [
          livingMetalShell.name,
          efficientRepurposing.name,
          igniteFurnace.name,
          livingMetalShell.name,
          regenerativeMetal.name,
          stormOfSteel.name,
          forgeShardCannon.name,
          splinterBore.name,
        ],
        stanceRule: { kind: 'opener', position: 4 },
      },
      {
        name: 'Sight Along the Barrel',
        stance: [
          forgeBerserkDrone.name,
          livingMetalShell.name,
          replicateMaterials.name,
          stormOfSteel.name,
          repairPuppets.name,
          livingMetalShell.name,
          createWeakpoint.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Test the Bore',
        stance: [
          forgeBerserkDrone.name,
          livingMetalShell.name,
          efficientRepurposing.name,
          replicateMaterials.name,
          livingMetalShell.name,
          regenerativeMetal.name,
          reinforceWeaponry.name,
          splinterBore.name,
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
    'A free cultivator who could scarcely afford the sweepings of a Jinshu forge developed this art. On the page where he draws his fragment cannon, you can see the second barrel sketched in darker ink alongside the first. Below it he records how deep the darts sank into the forge door after each alteration. He sold the manual for enough to clear his debt to the forge.',
  stacks: 1,
  rarity: 'qitouched',
};
