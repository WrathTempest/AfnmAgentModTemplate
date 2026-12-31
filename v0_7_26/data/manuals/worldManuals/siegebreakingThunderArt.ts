import { ManualItem } from '../../../types';
import { monsoonRupture } from '../../techniques/cloud/manual/6/monsoonRupture';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { deluge } from '../../techniques/cloud/5/deluge';
import { windWall } from '../../techniques/cloud/1/windWall';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { headwind } from '../../techniques/cloud/4/headwind';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { stormSeed } from '../../techniques/cloud/6/stormSeed';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { shockSurge } from '../../techniques/cloud/6/shockSurge';
import { slipstream } from '../../techniques/cloud/4/slipstream';
import { megavolt } from '../../techniques/cloud/3/megavolt';

export const siegebreakingThunderArtManual: ManualItem = {
  name: 'Siegebreaking Thunder Art',
  icon: monsoonRupture.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: monsoonRupture.name,
  style: {
    name: 'Siegebreaking Thunder Art',
    stances: [
      {
        name: 'Gather Above the Fort',
        stance: [
          bottledStorm.name,
          deluge.name,
          windWall.name,
          thunderClap.name,
          windWall.name,
          buildingStorm.name,
          suppressingGale.name,
          windWall.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Breach the Wall',
        stance: [
          headwind.name,
          buildingStorm.name,
          windWall.name,
          stormSurgeGenerator.name,
          buildingStorm.name,
          windWall.name,
          buildingStorm.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Flood the Ditch',
        stance: [
          headwind.name,
          risingGale.name,
          stormSeed.name,
          suppressingGale.name,
          risingGale.name,
          windWall.name,
          risingGale.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Strike the Tower',
        stance: [
          headwind.name,
          risingGale.name,
          stormSeed.name,
          monsoonRupture.name,
          windWall.name,
          lightningStrike.name,
          risingGale.name,
          lightningStrike.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Cross the Moat',
        stance: [
          headwind.name,
          stormSurgeGenerator.name,
          risingGale.name,
          windWall.name,
          monsoonRupture.name,
          shockSurge.name,
          suppressingGale.name,
          slipstream.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Storm Surge Generator', check: '<', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Shatter the Gate',
        stance: [
          headwind.name,
          risingGale.name,
          stormSeed.name,
          monsoonRupture.name,
          windWall.name,
          lightningStrike.name,
          lightningStrike.name,
          megavolt.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Gale', check: '>=', value: 60 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    'A Cloud cultivator once broke a fortified position by gathering a monsoon over its walls and loosing his thunder into the heart of it. The accounts sung in his honour give the impression that the siege ended with a single stroke. The villages below the fort kept a rather different reckoning. Three harvests were lost along the river, and it is from their claims for the flooded fields that later teachers recovered the length and order of his preparations.',
  stacks: 1,
  rarity: 'qitouched',
};
