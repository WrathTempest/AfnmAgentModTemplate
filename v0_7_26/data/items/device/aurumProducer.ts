import { DeviceItem } from '../../../types';
import { aurum } from '../../crops/soilConditions';

import universalFertilizerIcon from '../../../assets/item/devices/source2.png';

export const aurumProducer: DeviceItem = {
  kind: 'device',
  name: 'Gilded Essence Lantern',
  description:
    'An ornate lantern crowned with burnished metal, its crystalline chambers glowing with refined light. Jade tassels sway from golden chains as it suffuses the soil with aurum essence, the precious condensation of wealth and prosperity.',
  icon: universalFertilizerIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  valueTier: 2,
  deviceEffects: [
    {
      type: 'universalSoil',
      soilConditions: [aurum.name],
    },
  ],
};
