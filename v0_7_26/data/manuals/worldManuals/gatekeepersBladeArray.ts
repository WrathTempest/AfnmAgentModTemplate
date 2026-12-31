import { ManualItem } from '../../../types';
import { gateOfAThousandBlades } from '../../techniques/weapon/manual/5/gateOfAThousandBlades';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { forgeDancingChainWhip } from '../../techniques/weapon/5/forgeDancingChainWhip';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';

export const gatekeepersBladeArrayManual: ManualItem = {
  name: "Gatekeeper's Blade Array",
  icon: gateOfAThousandBlades.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: gateOfAThousandBlades.name,
  style: {
    name: "Gatekeeper's Blade Array",
    stances: [
      {
        name: 'Span the Road',
        stance: [
          forgeBerserkDrone.name,
          igniteFurnace.name,
          hammerFoe.name,
          forgeFleetingShield.name,
          spinGrinder.name,
          replicateMaterials.name,
          forgeUnstableGuardian.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Bar the Crossing',
        stance: [
          forgeBerserkDrone.name,
          regenerativeMetal.name,
          forgeDancingChainWhip.name,
          forgeDancingDagger.name,
          forgeDancingSword.name,
          forgeDancingSpear.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Raise the Portcullis',
        stance: [
          forgeBerserkDrone.name,
          efficientRepurposing.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
          gateOfAThousandBlades.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Drop the Blades',
        stance: [
          forgeBerserkDrone.name,
          hammerFoe.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
          gateOfAThousandBlades.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'Under the Jinshu Empire, certain toll gates had neither doors nor bars. The official stationed there commanded an array of dancing weapons sufficient to fill the breadth of the road. A traveller might pass beneath their edges every day of his life without seeing a single one descend. This manual preserves the part of the art which so few lived to observe. Every blade the cultivator has gathered enters the same stroke, bearing all the temper bestowed upon it since its forging.',
  stacks: 1,
  rarity: 'qitouched',
};
