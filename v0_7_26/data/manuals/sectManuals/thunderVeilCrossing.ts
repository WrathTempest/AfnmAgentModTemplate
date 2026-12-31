import { ManualItem } from '../../../types';
import { chargedMist } from '../../techniques/cloud/manual/3/chargedMist';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { emboldeningShroud } from '../../techniques/cloud/2/emboldeningShroud';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { megavolt } from '../../techniques/cloud/3/megavolt';

export const thunderVeilCrossingManual: ManualItem = {
  name: 'Thunder Veil Crossing',
  icon: chargedMist.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: chargedMist.name,
  style: {
    name: 'Thunder Veil Crossing',
    stances: [
      {
        name: 'Cast Off',
        stance: [
          gatherClouds.name,
          controlledTempest.name,
          lingeringSpiritDew.name,
          thunderClap.name,
          galeShroud.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Mist on the Water',
        stance: [
          flashStorm.name,
          suppressingGale.name,
          emboldeningShroud.name,
          soothingMist.name,
          emboldeningShroud.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Cross the Channel',
        stance: [
          flashStorm.name,
          emboldeningShroud.name,
          soothingMist.name,
          emboldeningShroud.name,
          soothingMist.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Thunder to Port',
        stance: [
          gatherClouds.name,
          soothingMist.name,
          chargedMist.name,
          lightningStrike.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Thunder to Starboard',
        stance: [
          gatherClouds.name,
          emboldeningShroud.name,
          chargedMist.name,
          lightningStrike.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Veil the Landing',
        stance: [
          gatherClouds.name,
          controlledTempest.name,
          suppressingGale.name,
          lingeringSpiritDew.name,
          emboldeningShroud.name,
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
    "Nature shows two faces to the world, one moment serene and beautiful, the next fierce and destructive. Cloud affinity qi arts channel this raw fury, unleashing the devastation of natural disasters upon one's enemies. As the storm grows, so too does the destruction visited upon those caught within, building to an inevitable crescendo of violence. This manual teaches the practitioner to gather Cloud qi and release it in wild, unrestrained torrents that mirror heaven's wrath itself.",
  stacks: 1,
  rarity: 'qitouched',
};
