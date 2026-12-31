import { TransportSealItem } from '../../../types';
import { rogueTradeHubName } from '../../locations/locationNames';
import icon from '../../../assets/item/transportSeal/tradeHubTransportSeal.png';

export const tradeHubSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: rogueTradeHubName,
  name: 'Transport Seal (Trade Hub)',
  description:
    'A transport seal that can instantly send the user to the sanctuary in the Trade Hub.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  hideRealmTier: true,
};
