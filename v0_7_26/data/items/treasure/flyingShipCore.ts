import { TreasureItem } from '../../../types';
import icon from '../../../assets/item/treasure/flyingShipCore.png';

export const flyingShipCore: TreasureItem = {
  kind: 'treasure',
  name: 'Flying Ship Core',
  description:
    'A core to an expensive flying ship. Inscribed delicately to allow control of the various energies that propel the ship.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};

export const flyingShipCorePlus: TreasureItem = {
  kind: 'treasure',
  name: 'Flying Ship Core+',
  description:
    'A core to an expensive flying ship. Inscribed delicately to allow control of the various energies that propel the ship.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};

export const flyingShipCoreS: TreasureItem = {
  kind: 'treasure',
  name: 'Flying Ship Core S',
  description:
    'A core to an expensive flying ship. Inscribed delicately to allow control of the various energies that propel the ship.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
};

export const flyingShipCores = [flyingShipCore, flyingShipCorePlus, flyingShipCoreS];
