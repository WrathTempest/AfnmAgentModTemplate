import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/coreFragment.png';

export const coreFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Core Fragment',
  description:
    'A fragment of a nascent core formed within the body of a spirit beast. It can be processed to extract the qi within, and converted into spirit stones. Strangely, these see a distinct resemblance to the core of a slain cultivator, though using one extracted from a person to produce spirit stones is condemned as a heinous act.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
