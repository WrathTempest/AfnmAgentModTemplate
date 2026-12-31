import { ModeOfTravel } from '@mui/icons-material';
import { TeleportRoom } from '../../types/house';

export const teleportationRoom: TeleportRoom = {
  kind: 'teleport',
  name: 'Transport Array',
  description:
    'The intricate array inscribed into the floor of this room allows one to attune a Transport Seal to its location. When empowered with Qi at a later time, this seal can be used to transport the user instantly back to this point.',
  icon: ModeOfTravel,
  realm: 'qiCondensation',
  rarity: 'empowered',
  buildMonths: 4,
};
