import { TransportSealItem } from '../../../types/item';
import { shenHendaCityName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/shenHendaSeal.png';

export const shenHendaTransportSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: shenHendaCityName,
  name: 'Transport Seal (Shen Henda City)',
  description:
    'A transport seal that can instantly send the user to Shen Henda City. Though convenient for lone travellers, the seal does not allow the transport of goods, and therefore sees surprisingly little usage.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
