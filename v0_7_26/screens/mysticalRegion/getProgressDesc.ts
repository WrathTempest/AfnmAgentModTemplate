import { RegionProgress } from '../../types';
import { t } from '../../util/translation';

export const getProgressDesc = (progress: RegionProgress): string => {
  switch (progress) {
    case 'mob':
      return t('Encounter an enemy');
    case 'elite':
      return t('Encounter a hard enemy');
    case 'boss':
      return t('Encounter a brutal enemy');
    case 'curse':
      return t('Gain a curse and a reward');
    case 'blessing':
      return t('Gain a blessing');
    case 'reward':
      return t('Receive all the earned rewards and complete the Mystical Region');
    case 'pedestal':
      return t('Sacrifice a Spirit Core to gain a reward');
    case 'glitch':
      return t('Access the _)*$ at the £%*!=+-)& h$=*+');
  }
};
