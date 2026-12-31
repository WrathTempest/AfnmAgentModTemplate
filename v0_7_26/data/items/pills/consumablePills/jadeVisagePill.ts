import { AppearanceChangePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/jadeVisage.png';

export const jadeVisagePillName = 'Jade Visage Pill';

export const jadeVisagePill: AppearanceChangePillItem = {
  pillKind: 'appearance_change',
  name: jadeVisagePillName,
  description: `A legendary pill refined from the essence of the Heavenly Mirror Lake. Those who consume it find their very form becoming malleable as clay, allowing them to reshape their physical appearance at will. The effects are permanent once the transformation settles, making it highly coveted among cultivators seeking a fresh start or those who wish to walk a different path.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  kind: 'pill',
};
