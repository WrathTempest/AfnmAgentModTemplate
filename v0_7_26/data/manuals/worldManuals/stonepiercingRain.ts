import { ManualItem } from '../../../types';
import { dropsOfCalamity } from '../../techniques/cloud/manual/5/dropsOfCalamity';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
import { windWall } from '../../techniques/cloud/1/windWall';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { headwind } from '../../techniques/cloud/4/headwind';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { deluge } from '../../techniques/cloud/5/deluge';
import { tailwind } from '../../techniques/cloud/4/tailwind';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { slipstream } from '../../techniques/cloud/4/slipstream';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';

export const stonepiercingRainManual: ManualItem = {
  name: 'Stonepiercing Rain',
  icon: dropsOfCalamity.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: dropsOfCalamity.name,
  style: {
    name: 'Stonepiercing Rain',
    stances: [
      {
        name: 'Wet the Step',
        stance: [
          bottledStorm.name,
          stormSurgeGenerator.name,
          windWall.name,
          soothingMist.name,
          buildingStorm.name,
          windWall.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Bore Through',
        stance: [
          headwind.name,
          windWall.name,
          buildingStorm.name,
          suppressingGale.name,
          galeShroud.name,
          deluge.name,
          buildingStorm.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Widen the Hollow',
        stance: [
          headwind.name,
          windWall.name,
          deluge.name,
          buildingStorm.name,
          windWall.name,
          stormSurgeGenerator.name,
          tailwind.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Wash Out the Grit',
        stance: [
          headwind.name,
          buildingStorm.name,
          galeShroud.name,
          suppressingGale.name,
          buildingStorm.name,
          deluge.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Cut a Channel',
        stance: [
          headwind.name,
          risingGale.name,
          lightningStrike.name,
          windWall.name,
          risingGale.name,
          lightningStrike.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Follow the Current',
        stance: [
          headwind.name,
          risingGale.name,
          suppressingGale.name,
          stormSurgeGenerator.name,
          risingGale.name,
          deluge.name,
          slipstream.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Storm Surge Generator', check: '<', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Split the Stone',
        stance: [
          hurricaneFury.name,
          dropsOfCalamity.name,
          risingGale.name,
          crushingDownpour.name,
          deluge.name,
          deluge.name,
          deluge.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Gale', check: '>', value: 64 }] }],
          rootOperator: 'AND',
          maxCount: 2,
        },
      },
    ],
  },
  description:
    'High on the slopes of Lu Yushan, a Heavenly Sword disciple spent a season sheltering below an overhang where the rain fell in a single heavy stream. By autumn it had bored a hole in the step outside his door. The monsoon forms he brought down from that retreat compress the work of a season into a few exchanges. Each drop falls with the weight of those that gathered before it, until the last downpour can pound through the ground on which an opponent stands.',
  stacks: 1,
  rarity: 'qitouched',
};
