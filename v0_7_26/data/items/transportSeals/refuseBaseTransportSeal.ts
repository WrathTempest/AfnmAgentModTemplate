import { TransportSealItem } from '../../../types/item';
import { refuseShowerHiddenBaseName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/refuseSeal.png';

export const refuseShowerHiddenBaseSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: refuseShowerHiddenBaseName,
  name: 'Transport Seal (Refuse Shower Hidden Base)',
  description:
    'A transport seal that can instantly send the user to the hidden base within the Refuse Shower. A sense of the chaos at the location emanates from the seal.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
