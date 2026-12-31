import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/buzzingRuinsFormation.png';

export const buzzingRuinsFormation: TreasureItem = {
  kind: 'treasure',
  name: 'Buzzing Ruins Formation',
  description: 'A repaired formation found within the Buzzing Ruins.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const perfectBuzzingRuinsFormation: TreasureItem = {
  kind: 'treasure',
  name: 'Perfect Buzzing Ruins Formation',
  description: 'A perfectly repaired formation found within the Buzzing Ruins.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const buzzingRuinsFormations = [buzzingRuinsFormation, perfectBuzzingRuinsFormation];
