import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/ApexMenagerie.png';

export const apexMenagerie: TrophyItem = {
  kind: 'trophy',
  hint: 'Evolve every final tier lifeform.',
  name: 'Apex Menagerie',
  description:
    'A lacquered slate carved with the silhouette of every apex lifeform, awarded to a cultivator who has raised them all. Faint green light runs through the carvings when your qi touches the stone.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_APEX_MENAGERIE',
};
