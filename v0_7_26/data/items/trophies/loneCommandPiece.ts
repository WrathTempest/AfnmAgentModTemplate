import type { TrophyItem } from '../../../types/item';
import icon from '../../../assets/item/trophy/LoneCommandPiece.png';

export const loneCommandPiece: TrophyItem = {
  kind: 'trophy',
  name: 'Lone Command Piece',
  hint: 'Win a group battle with only yourself deployed.',
  description:
    'A campaign board commemorating a battle you won alone. A single jade horse marks your position on the field.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_LONE_COMMAND_PIECE',
};
