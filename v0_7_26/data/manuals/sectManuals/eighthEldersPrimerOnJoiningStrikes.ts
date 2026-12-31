import { ManualItem } from '../../../types';
import { focusedMind } from '../../techniques/fist/manual/1/focusedMind';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { meteorKick } from '../../techniques/fist/1/meteorKick';

export const eighthEldersPrimerOnJoiningStrikesManual: ManualItem = {
  name: "Eighth Elder's Primer on Joining Strikes",
  icon: focusedMind.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: focusedMind.name,
  style: {
    name: "Eighth Elder's Primer on Joining Strikes",
    stances: [
      {
        name: 'Measure the Distance',
        stance: [craneStance.name, advancingFist.name, advancingFist.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Close the Gap',
        stance: [visualiseSuccess.name, focusedMind.name, meteorKick.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "This manual builds upon the basic 'Flow' tenets of Fist affinity techniques, placing heavy emphasis on focusing the mind and utilizing the body with precision. By executing attacks in harmony with combat's natural ripples, a cultivator can unleash progressively stronger strikes. Written during the 70th year of the Lu Bu Lin calendar, this text consolidates the school's fundamental teachings, distilling profound principles into accessible lessons for those at the beginning of their cultivation journey. The pavilion copy includes the precision exercises written personally by the 8th Elder of the Nine Mountain Sect for the first combination art to grace the sect's halls.",
  stacks: 1,
  rarity: 'qitouched',
};
