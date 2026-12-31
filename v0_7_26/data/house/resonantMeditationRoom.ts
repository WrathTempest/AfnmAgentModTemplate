import { SelfImprovement } from '@mui/icons-material';
import type { BuffRoom } from '../../types/house';

export const resonantMeditationRoom: BuffRoom = {
  kind: 'buff',
  name: 'Resonant Meditation Chamber',
  description:
    'As the Nine Mountain Sect took in teachings from other schools, its masters began fitting their cultivation halls with ever more specialised chambers. Each was refined in isolation, until visiting disciples discovered that the rooms interfered with one another when used together. Research into those failures produced a chamber that could coordinate the surrounding formations, strengthening the effects they imparted. Its makers kept the method within the sect, while wealthy patrons elsewhere continued paying to rebuild halls whose finest rooms worked against each other.',
  realm: 'pillarCreation',
  rarity: 'incandescent',
  icon: SelfImprovement,
  buildMonths: 6,
  moneyCost: 0,
  buffs: [],
  valueTier: 0,
  otherRoomEffectBonus: 0.5,
};
