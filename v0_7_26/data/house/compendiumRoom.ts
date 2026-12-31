import { LibraryBooks } from '@mui/icons-material';
import { CompendiumRoom } from '../../types/house';

export const compendiumRoom: CompendiumRoom = {
  kind: 'compendium',
  name: 'Compendium Room',
  description:
    "In the center of this room stands an orb twinned with another in one of Forgelord's Workshops. Through it the Forge Spirit beyond can be communicated with, and the complex compendium of materials Forgelord kept accessed.",
  icon: LibraryBooks,
  realm: 'qiCondensation',
  rarity: 'empowered',
  buildMonths: 5,
};
