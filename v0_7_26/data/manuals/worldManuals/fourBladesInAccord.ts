import { ManualItem } from '../../../types';
import { focusedHoning } from '../../techniques/weapon/manual/3/focusedHoning';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';

export const fourBladesInAccordManual: ManualItem = {
  name: 'Four Blades in Accord',
  icon: focusedHoning.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: focusedHoning.name,
  style: {
    name: 'Four Blades in Accord',
    stances: [
      {
        name: 'Stock the Armoury',
        stance: [
          forgeBerserkDrone.name,
          igniteFurnace.name,
          forgeFleetingShield.name,
          spinGrinder.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Set the Array',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          forgeDancingSword.name,
          forgeDancingSpear.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Test Every Edge',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          focusedHoning.name,
          createWeakpoint.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Strike the Flat',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          focusedHoning.name,
          hammerFoe.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'An inspector of the Jinshu armies could condemn an entire array for a single poor edge. Young armourers bitterly resented the practice until they saw a spirit beast turn the first blade aside and pass unscathed through the gap where the rest should have met it. The inspection forms preserved in this manual demand an equal temper across the whole array. Once a cultivator can keep several edges true at once, even the lightest of his dancing weapons can take its proper place in the assault.',
  stacks: 1,
  rarity: 'qitouched',
};
