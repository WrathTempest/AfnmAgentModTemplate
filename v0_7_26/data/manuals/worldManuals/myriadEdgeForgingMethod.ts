import { ManualItem } from '../../../types';
import { forgeMyriadBlade } from '../../techniques/weapon/manual/5/forgeMyriadBlade';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { forgeDancingChainWhip } from '../../techniques/weapon/5/forgeDancingChainWhip';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';

export const myriadEdgeForgingMethodManual: ManualItem = {
  name: 'Myriad Edge Forging Method',
  icon: forgeMyriadBlade.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: forgeMyriadBlade.name,
  style: {
    name: 'Myriad Edge Forging Method',
    stances: [
      {
        name: 'Light the Furnace',
        stance: [
          igniteFurnace.name,
          forgeFleetingShield.name,
          hammerFoe.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          forgeFleetingShield.name,
          forgeUnstableGuardian.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Recover the Scrap',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          efficientRepurposing.name,
          forgeFleetingShield.name,
          forgeUnstableAutomaton.name,
          regenerativeMetal.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Assemble the Arsenal',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          forgeDancingChainWhip.name,
          forgeDancingDagger.name,
          forgeDancingSpear.name,
          forgeFleetingShield.name,
          forgeDancingSword.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'First Welding Heat',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          spinGrinder.name,
          forgeDancingAxe.name,
          forgeMyriadBlade.name,
          forgeFleetingShield.name,
          regenerativeMetal.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Fold the Edges',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          forgeDancingDagger.name,
          forgeMyriadBlade.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          efficientRepurposing.name,
        ],
        stanceRule: { kind: 'opener', position: 4 },
      },
      {
        name: 'Work the Billet',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          hammerFoe.name,
          forgeFleetingShield.name,
          efficientRepurposing.name,
          regenerativeMetal.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Test the Weld',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          createWeakpoint.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Temper the Blade',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          createWeakpoint.name,
          forgeFleetingShield.name,
          hammerFoe.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Two Jinshu workshops once divided a commission between them. One supplied a sword, spear and dagger, each tempered by a master of its craft. The other sent a single cultivator to wield them. At the trial he called the three weapons together and struck with one blade. The patrons offered to pay for the winning weapon. All three smiths came forward. Their dispute did much to publicise a method of forging that might otherwise have remained a workshop secret.',
  stacks: 1,
  rarity: 'qitouched',
};
