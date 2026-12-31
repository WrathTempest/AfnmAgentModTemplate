import { TransportSealItem } from '../../../types/item';
import { jadeSerpentSectName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/TransportSealJadeSerpentSect.png';

export const jadeSerpentTransportSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: jadeSerpentSectName,
  name: 'Transport Seal (Jade Serpent Sect)',
  description:
    'A transport seal that can instantly send the user to the Jade Serpent Sect. Unlike many other sects, the Jade Serpent welcome outsiders into their sect compound, encouraging them to work on the behalf of its members in return for favour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  hideRealmTier: true,
};
