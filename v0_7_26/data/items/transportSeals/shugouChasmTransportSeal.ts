import { TransportSealItem } from '../../../types/item';
import { shugouChasmName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/shugouChasmSeal.png';

export const shugouChasmSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: shugouChasmName,
  name: 'Transport Seal (Shugou Chasm)',
  description:
    'A transport seal that can instantly send the user to the sanctuary in the Shugou Chasm.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  hideRealmTier: true,
};
