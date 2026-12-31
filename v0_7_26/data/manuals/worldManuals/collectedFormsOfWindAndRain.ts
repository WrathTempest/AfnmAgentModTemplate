import { ManualItem } from '../../../types';
import { stormGenesis } from '../../techniques/cloud/manual/4/stormGenesis';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { vitalMist } from '../../techniques/cloud/4/vitalMist';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { windWall } from '../../techniques/cloud/1/windWall';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { emboldeningShroud } from '../../techniques/cloud/2/emboldeningShroud';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { megavolt } from '../../techniques/cloud/3/megavolt';

export const collectedFormsOfWindAndRainManual: ManualItem = {
  name: 'Collected Forms of Wind and Rain',
  icon: stormGenesis.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: stormGenesis.name,
  style: {
    name: 'Collected Forms of Wind and Rain',
    stances: [
      {
        name: 'Wind and Water',
        stance: [
          bottledStorm.name,
          controlledTempest.name,
          galeShroud.name,
          crushingDownpour.name,
          thunderClap.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Gather the Front',
        stance: [
          flashStorm.name,
          vitalMist.name,
          suppressingGale.name,
          windWall.name,
          lingeringSpiritDew.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Shelter the Centre',
        stance: [
          flashStorm.name,
          windWall.name,
          buildingStorm.name,
          emboldeningShroud.name,
          emboldeningShroud.name,
          windWall.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Build the Cyclone',
        stance: [
          flashStorm.name,
          controlledTempest.name,
          suppressingGale.name,
          galeShroud.name,
          emboldeningShroud.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Feed the Cyclone',
        stance: [
          flashStorm.name,
          windWall.name,
          lingeringSpiritDew.name,
          vitalMist.name,
          galeShroud.name,
          supercellCyclone.name,
        ],
        stanceRule: { kind: 'opener', position: 4 },
      },
      {
        name: 'Split the Clouds',
        stance: [
          flashStorm.name,
          risingGale.name,
          emboldeningShroud.name,
          lightningStrike.name,
          windWall.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Seed the Next Storm',
        stance: [
          risingGale.name,
          controlledTempest.name,
          vitalMist.name,
          lingeringSpiritDew.name,
          galeShroud.name,
          stormGenesis.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Controlled Tempest', check: '<', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    "Few wandering cultivators have the good fortune to inherit a complete Cloud style. One may know how to raise a gale powerful enough to strip a hillside and still have to take shelter when it rains. The travellers who compiled this manual shared their teachings in return for a place by one another's fires. Their common exercise begins with a gathering of clouds. What each pupil can draw from it depends on which aspects of the storm they have already learned to sustain.",
  stacks: 1,
  rarity: 'qitouched',
};
