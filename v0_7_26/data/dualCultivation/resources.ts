import { IntimateResource } from '../../types/dualCultivation';
import { Translatable } from '../../types/translatable';
import { tr } from '../../util/translation';

import painIcon from '../../assets/dualCultivation/pain.png';
import harmonyIcon from '../../assets/dualCultivation/harmony.png';
import excitementIcon from '../../assets/dualCultivation/excitement.png';
import rhythmIcon from '../../assets/dualCultivation/rhythm.png';

export const dualCultivationResourceInfo: Record<
  IntimateResource,
  { name: string; displayName?: Translatable; icon: string; tooltip: string }
> = {
  pain: {
    name: 'Pain',
    displayName: tr('Pain', {}, 'intimateResource'),
    icon: painIcon,
    tooltip:
      "Each point above your partner's pain threshold reduces satisfaction by <num>5</num> points per turn.",
  },
  harmony: {
    name: 'Harmony',
    displayName: tr('Harmony', {}, 'intimateResource'),
    icon: harmonyIcon,
    tooltip: 'Restore <num>3</num> energy per turn. Decays by 1 each turn.',
  },
  excitement: {
    name: 'Excitement',
    displayName: tr('Excitement', {}, 'intimateResource'),
    icon: excitementIcon,
    tooltip: 'Each point increases satisfaction gains by <num>10%</num>. Decays by 1 each turn.',
  },
  rhythm: {
    name: 'Rhythm',
    displayName: tr('Rhythm', {}, 'intimateResource'),
    icon: rhythmIcon,
    tooltip:
      'Each point reduces energy cost by <num>10%</num>, up to a maximum of <num>50%</num>. Decays by 1 each turn.',
  },
};
