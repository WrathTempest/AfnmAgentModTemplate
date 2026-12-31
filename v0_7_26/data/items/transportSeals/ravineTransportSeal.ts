import type { TransportSealItem } from '../../../types/item';
import { demonicStrongholdName } from '../../locations/locationNames';
import icon from '../../../assets/item/transportSeal/nineMountainSeal.png';

export const ravineTransportSeal: TransportSealItem = {
  kind: 'transport_seal',
  name: 'Transport Seal (Ravine Branch)',
  description:
    'The Nine Mountain emblem is pressed into this transport seal. A second inscription along its edge connects it to the receiving formation at the ravine branch.',
  destination: demonicStrongholdName,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  hideRealmTier: true,
};
