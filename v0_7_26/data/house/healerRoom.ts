import { HealthAndSafety } from '@mui/icons-material';
import { HealerRoom } from '../../types/house';

export const healerRoom: HealerRoom = {
  kind: 'healer',
  name: 'Healing Chamber',
  description:
    'A complex collection of herbs, pills, and poultices are stored in this room, along with a number of medical texts. Within the occupier can focus on their own health, and can recover from injuries and illnesses far quicker than they would otherwise.',
  icon: HealthAndSafety,
  realm: 'meridianOpening',
  rarity: 'empowered',
  buildMonths: 3,
};
