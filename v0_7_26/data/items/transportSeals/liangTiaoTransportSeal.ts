import { TransportSealItem } from '../../../types/item';
import { liangTiaoVillageName } from '../../locations/locationNames';

import icon from '../../../assets/item/transportSeal/liangTiaoSeal.png';

export const liangTiaoTransportSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: liangTiaoVillageName,
  name: 'Transport Seal (Liang Tiao Village)',
  description:
    'A transport seal that can instantly send the user to Liang Tiao Village. It holds a strong affinity with the transportation array that produced it, allowing the user to always find their way home.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  hideRealmTier: true,
  valueTier: 0,
};
