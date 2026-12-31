import { ManualItem } from '../../../types';
import { vitalHarmony } from '../../techniques/fist/manual/2/vitalHarmony';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';

export const unbrokenStrideBoxingManual: ManualItem = {
  name: 'Unbroken Stride Boxing',
  icon: vitalHarmony.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: vitalHarmony.name,
  style: {
    name: 'Unbroken Stride Boxing',
    stances: [
      {
        name: 'Cross the Courtyard',
        stance: [
          aggressiveAdvance.name,
          backstep.name,
          aggressiveAdvance.name,
          flashingFootwork.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Close the Distance',
        stance: [flashingFootwork.name, backstep.name, vitalHarmony.name, aggressiveAdvance.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Strike in Passing',
        stance: [vitalHarmony.name, backstep.name, crashingMountain.name, rippleFist.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Recover the Step',
        stance: [
          flashingFootwork.name,
          backstep.name,
          visualiseSuccess.name,
          visualiseSuccess.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'This manual represents years of accumulated wisdom on the art of dispatching opponents with precision and grace. The first section teaches practiced, methodical movements that follow the flow of Fist qi, empowering yourself whilst closing distance for the decisive strike. Each advancing strike carries that Flow into the next, leaving your adversary little room to recover their footing.',
  stacks: 1,
  rarity: 'qitouched',
};
