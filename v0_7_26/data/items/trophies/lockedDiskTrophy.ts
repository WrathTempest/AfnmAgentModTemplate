import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/lockedDiskTrophy.png';

export const lockedDiskTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Locked Disk Trophy',
  description:
    'A trophy from the Lu Bu Lin festival in Liang Tiao Village, awarded to those that can halt the rotation of all three celestial disks.',
  hint: 'Won from the Lu Bu Lin festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_LOCKED_DISK',
};
