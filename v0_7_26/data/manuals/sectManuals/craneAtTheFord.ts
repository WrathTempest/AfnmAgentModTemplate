import { ManualItem } from '../../../types';
import { adamantPulse } from '../../techniques/fist/manual/1/adamantPulse';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { meteorKick } from '../../techniques/fist/1/meteorKick';

export const craneAtTheFordManual: ManualItem = {
  name: 'Crane at the Ford',
  icon: adamantPulse.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: adamantPulse.name,
  style: {
    name: 'Crane at the Ford',
    stances: [
      {
        name: 'Find the Ford',
        stance: [craneStance.name, adamantPulse.name, advancingFist.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Break the Surface',
        stance: [visualiseSuccess.name, rippleFist.name, rippleFist.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Crane Takes Flight',
        stance: [craneStance.name, rippleFist.name, meteorKick.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "A simple yet effective introduction to the Nine Mountain Sect's speciality, this manual teaches the fundamentals of Fist. Though such techniques may look simple to the eyes of the untrained, the golden power held in the style pioneered by Ying Meihua can devastate even the most mighty of foes.",
  stacks: 1,
  rarity: 'qitouched',
};
