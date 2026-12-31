import { ManualItem } from '../../../types';
import { drenchingDownpour } from '../../techniques/cloud/manual/4/drenchingDownpour';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { headwind } from '../../techniques/cloud/4/headwind';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { windWall } from '../../techniques/cloud/1/windWall';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { windCutter } from '../../techniques/cloud/1/windCutter';

export const rainAgainstTheGateManual: ManualItem = {
  name: 'Rain Against the Gate',
  icon: drenchingDownpour.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: drenchingDownpour.name,
  style: {
    name: 'Rain Against the Gate',
    stances: [
      {
        name: 'Unstopper the Storm',
        stance: [
          bottledStorm.name,
          galeShroud.name,
          suppressingGale.name,
          thunderClap.name,
          soothingMist.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Drive the Rain',
        stance: [
          headwind.name,
          buildingStorm.name,
          windWall.name,
          drenchingDownpour.name,
          galeShroud.name,
          buildingStorm.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Round the Gatepost',
        stance: [
          headwind.name,
          windWall.name,
          suppressingGale.name,
          crushingDownpour.name,
          buildingStorm.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Brace the Gate',
        stance: [
          headwind.name,
          buildingStorm.name,
          galeShroud.name,
          drenchingDownpour.name,
          risingGale.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Scour the Hinges',
        stance: [
          headwind.name,
          risingGale.name,
          windWall.name,
          windCutter.name,
          windCutter.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Flood the Threshold',
        stance: [
          headwind.name,
          risingGale.name,
          suppressingGale.name,
          drenchingDownpour.name,
          galeShroud.name,
          crushingDownpour.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            { conditions: [{ condition: 'Target: Crushing Downpour', check: '<', value: 1 }] },
          ],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    "A partial manual of an old Gian cultivation technique, most of its contents lost before reaching the Nine Mountain Sect's pavilion. Yet what survives holds considerable value, teaching cultivators to channel cloud affinity qi into a sudden, devastating storm that catches even the most vigilant opponents unprepared by its ferocity.",
  stacks: 1,
  rarity: 'qitouched',
};
