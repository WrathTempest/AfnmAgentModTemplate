import stepGlitch from '../../assets/screens/mysticalRegion/glitch.png';
import stepBlessing from '../../assets/screens/mysticalRegion/stepBlessing.png';
import stepCurse from '../../assets/screens/mysticalRegion/stepCurse.png';
import stepEncounter from '../../assets/screens/mysticalRegion/stepEncounter.png';
import stepEncounterBoss from '../../assets/screens/mysticalRegion/stepEncounterBoss.png';
import stepEncounterElite from '../../assets/screens/mysticalRegion/stepEncounterElite.png';
import stepPedestal from '../../assets/screens/mysticalRegion/stepPedestal.png';
import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';

import { RegionProgress } from '../../types/mysticalRegion';

export const getStepImg = (step: RegionProgress): string => {
  switch (step) {
    case 'mob':
      return stepEncounter;
    case 'elite':
      return stepEncounterElite;
    case 'boss':
      return stepEncounterBoss;
    case 'curse':
      return stepCurse;
    case 'blessing':
      return stepBlessing;
    case 'reward':
      return stepReward;
    case 'pedestal':
      return stepPedestal;
    case 'glitch':
      return stepGlitch;
  }
};
