import { TransportSealItem } from '../../../types';
import { shenTianCourtName } from '../../locations/locationNames';
import icon from '../../../assets/item/transportSeal/gildedSeal.png';

export const gildedSeal: TransportSealItem = {
  kind: 'transport_seal',
  destination: shenTianCourtName,
  name: 'Gilded Transport Seal',
  description:
    'An extremely rare seal typically found only in the hands of the most affluent members of the court. Their busy schedule prohibits the waste of time and the limited usage and expenditure of commonly circulated seals cannot keep up with their usage. Designed to store multiple saved locations, this reusable seal allows transport across Linghe with ultimate convenience.',
  omni: true,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  hideRealmTier: true,
  valueTier: 0,
};
