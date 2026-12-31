import { TreasureItem } from '../../../../types';
import putridSoilIconAsset from '../../../../assets/item/treasure/PutridSoil.png';

export const putridSoil: TreasureItem = {
  kind: 'treasure',
  name: 'Putrid Soil',
  description:
    'Soil teeming with all manner of invasive parasitic life. Careful management of the parasites within can create a symbiotic relationship with plants that have shortcomings too minute for a cultivator to remedy.',
  icon: putridSoilIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
