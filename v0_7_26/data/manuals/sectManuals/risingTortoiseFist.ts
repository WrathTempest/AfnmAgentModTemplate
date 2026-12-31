import { ManualItem } from '../../../types';
import { ripplingUppercut } from '../../techniques/fist/manual/4/ripplingUppercut';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { backstep } from '../../techniques/fist/2/backstep';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { sacrificialThrow } from '../../techniques/fist/3/sacrificialThrow';

export const risingTortoiseFistManual: ManualItem = {
  name: 'Rising Tortoise Fist',
  icon: ripplingUppercut.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: ripplingUppercut.name,
  style: {
    name: 'Rising Tortoise Fist',
    stances: [
      {
        name: 'Low Bank',
        stance: [
          turtleInfusion.name,
          craneStance.name,
          backstep.name,
          visualiseSuccess.name,
          visualiseSuccess.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Gather at the Bank',
        stance: [
          turtleInfusion.name,
          craneStance.name,
          backstep.name,
          flashingFootwork.name,
          visualiseSuccess.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Lift the Bank',
        stance: [
          turtleInfusion.name,
          ripplingUppercut.name,
          backstep.name,
          ripplingUppercut.name,
          ripplingUppercut.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Return to Shelter',
        stance: [
          turtleInfusion.name,
          flashingFootwork.name,
          backstep.name,
          visualiseSuccess.name,
          visualiseSuccess.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    "Records overflow with tales of Progenitor Ying Meihua's devastating power, yet most miss the foundation beneath that strength: her meticulous study of beast essence and movement. Those who idolize her raw might overlook the truth written in her every motion, where each strike was deliberate and each step carefully calculated. Her focus remained absolute, transforming violence into something resembling dance. This manual preserves her earliest writings on achieving that flowing precision, teaching cultivators to blend bestial instinct with unwavering intent.",
  stacks: 1,
  rarity: 'qitouched',
};
