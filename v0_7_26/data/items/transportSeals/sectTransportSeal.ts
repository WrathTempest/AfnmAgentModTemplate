import { TransportSealItem } from '../../../types/item';
import { nineMountainSectName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/nineMountainSeal.png';

export const sectTransportSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: nineMountainSectName,
  name: 'Transport Seal (Nine Mountain Sect)',
  description:
    'A transport seal that can instantly send the user to the Nine Mountain Sect. Only disciples of the sect are permitted to own these, and any unauthorized use is punished with a swift execution.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
