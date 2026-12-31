import { DeviceItem } from '../../../types';
import { arcana } from '../../crops/soilConditions';

import universalFertilizerIcon from '../../../assets/item/devices/source1.png';

export const arcanaProducer: DeviceItem = {
  kind: 'device',
  name: 'Arcane Phylactery',
  description:
    'A faceted vessel of darkened crystal, sealed beneath a golden crown. Azure light pulses within its depths, leaking traces of brilliant-white arcana, infusing the crops surrounding it with a mystical energy that sharpens their essence.',
  icon: universalFertilizerIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 2,
  deviceEffects: [
    {
      type: 'universalSoil',
      soilConditions: [arcana.name],
    },
  ],
};
