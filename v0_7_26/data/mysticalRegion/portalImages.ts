import blessingPortal from '../../assets/screens/mysticalRegion/blessingPortal.png';
import bossPortal from '../../assets/screens/mysticalRegion/bossPortal.png';
import cursePortal from '../../assets/screens/mysticalRegion/cursePortal.png';
import elitePortal from '../../assets/screens/mysticalRegion/elitePortal.png';
import normalPortal from '../../assets/screens/mysticalRegion/normalPortal.png';
import rewardPortal from '../../assets/screens/mysticalRegion/rewardPortal.png';
import type { RegionProgress } from '../../types/mysticalRegion';

export const portalImages: Record<RegionProgress, string> = {
  mob: normalPortal,
  elite: elitePortal,
  boss: bossPortal,
  blessing: blessingPortal,
  curse: cursePortal,
  glitch: cursePortal,
  reward: rewardPortal,
  pedestal: rewardPortal,
};
