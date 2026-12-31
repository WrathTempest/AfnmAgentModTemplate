import { DeviceItem } from '../../../types';
import { aurum } from '../../crops/soilConditions';

import aurumLanternIcon from '../../../assets/item/devices/source2.png';

export const imperfectAurumLantern: DeviceItem = {
  kind: 'device',
  name: 'Imperfect Aurum Lantern',
  description:
    'A flawed copy of the Gilded Essence Lantern, its jade chambers cloudy and golden chains tarnished. It produces aurum essence, but the imperfect condensation process imposes a strain on nearby crops, slowing their growth.',
  icon: aurumLanternIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  valueTier: 1,
  deviceEffects: [
    {
      type: 'universalSoil',
      soilConditions: [aurum.name],
    },
    {
      type: 'growthBoost',
      boostAmount: -0.2,
    },
  ],
};
