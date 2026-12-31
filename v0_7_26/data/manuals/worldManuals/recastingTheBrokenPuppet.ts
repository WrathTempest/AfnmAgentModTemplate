import { ManualItem } from '../../../types';
import { reforgeTheFallen } from '../../techniques/weapon/manual/6/reforgeTheFallen';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { forgeUnstableCommander } from '../../techniques/weapon/6/forgeUnstableCommander';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeUnstableWeaponlord } from '../../techniques/weapon/6/forgeUnstableWeaponlord';
import { forgeUnstableRipper } from '../../techniques/weapon/5/forgeUnstableRipper';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { forgeDancingChainWhip } from '../../techniques/weapon/5/forgeDancingChainWhip';
import { repairPuppets } from '../../techniques/weapon/2/repairPuppets';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { magneticAlignment } from '../../techniques/weapon/6/magneticAlignment';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { forgeDancingFatecleaver } from '../../techniques/weapon/4/forgeDancingFatecleaver';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeReinforcementOrb } from '../../techniques/weapon/5/forgeReinforcementOrb';
import { stormOfSteel } from '../../techniques/weapon/4/stormOfSteel';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';

export const recastingTheBrokenPuppetManual: ManualItem = {
  name: 'Recasting the Broken Puppet',
  icon: reforgeTheFallen.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: reforgeTheFallen.name,
  style: {
    name: 'Recasting the Broken Puppet',
    stances: [
      {
        name: 'Share the Pattern',
        stance: [
          endlessShattering.name,
          hammerAnvil.name,
          forgeFleetingShield.name,
          igniteFurnace.name,
          forgeUnstableGuardian.name,
          forgeFleetingShield.name,
          hammerAnvil.name,
          replicateMaterials.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Raise the Frames',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          forgeFleetingShield.name,
          replicateMaterials.name,
          regenerativeMetal.name,
          forgeFleetingShield.name,
          forgeUnstableCommander.name,
          forgeUnstableAutomaton.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Arm the Puppets',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          forgeUnstableWeaponlord.name,
          forgeUnstableRipper.name,
          forgeFleetingShield.name,
          spinGrinder.name,
          forgeDancingAxe.name,
          forgeDancingChainWhip.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Catch the Impression',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          reforgeTheFallen.name,
          repairPuppets.name,
          forgeDancingDagger.name,
          forgeFleetingShield.name,
          magneticAlignment.name,
          forgeDancingSpear.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Mend the Joints',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          forgeDancingFatecleaver.name,
          forgeDancingSword.name,
          regenerativeMetal.name,
          forgeFleetingShield.name,
          forgeReinforcementOrb.name,
          repairPuppets.name,
        ],
        stanceRule: { kind: 'opener', position: 4 },
      },
      {
        name: 'Temper the Blades',
        stance: [
          endlessShattering.name,
          forgeFleetingShield.name,
          stormOfSteel.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Recast the Frame',
        stance: [
          endlessShattering.name,
          efficientRepurposing.name,
          forgeFleetingShield.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          regenerativeMetal.name,
          repairPuppets.name,
          reforgeTheFallen.name,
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
    "A broken puppet is of little use to the disciple who must still hold the ground on which it fell. In the workshops of the Jade Serpent Sect it became customary for master and pupil to share command of a single construct. The pupil sent it forward and the master waited for the instant its governing pattern failed. Catch that last impression whilst the metal is still falling, and the whole frame can be forged anew. The pupil's final exercise was to perform both parts alone.",
  stacks: 1,
  rarity: 'qitouched',
};
