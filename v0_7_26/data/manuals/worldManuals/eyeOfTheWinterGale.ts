import { ManualItem } from '../../../types';
import { glacialCoreSeal } from '../../techniques/cloud/manual/5/glacialCoreSeal';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { bitterCold } from '../../techniques/cloud/5/bitterCold';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { windWall } from '../../techniques/cloud/1/windWall';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { tailwind } from '../../techniques/cloud/4/tailwind';
import { creepingFrost } from '../../techniques/cloud/5/creepingFrost';
import { ballLightning } from '../../techniques/cloud/2/ballLightning';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { megavolt } from '../../techniques/cloud/3/megavolt';

export const eyeOfTheWinterGaleManual: ManualItem = {
  name: 'Eye of the Winter Gale',
  icon: glacialCoreSeal.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: glacialCoreSeal.name,
  style: {
    name: 'Eye of the Winter Gale',
    stances: [
      {
        name: 'Chill the Stone',
        stance: [
          bottledStorm.name,
          stormSurgeGenerator.name,
          galeShroud.name,
          suppressingGale.name,
          gatherClouds.name,
          bitterCold.name,
          buildingStorm.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Raise the Wall',
        stance: [
          flashStorm.name,
          windWall.name,
          thunderClap.name,
          bitterCold.name,
          windWall.name,
          buildingStorm.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Freeze the Rim',
        stance: [
          flashStorm.name,
          galeShroud.name,
          suppressingGale.name,
          risingGale.name,
          stormSurgeGenerator.name,
          tailwind.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Storm over Ice',
        stance: [
          risingGale.name,
          creepingFrost.name,
          glacialCoreSeal.name,
          risingGale.name,
          ballLightning.name,
          risingGale.name,
          fulguration.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Lightning in the Gale',
        stance: [
          hurricaneFury.name,
          risingGale.name,
          lightningStrike.name,
          windWall.name,
          lightningStrike.name,
          risingGale.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Seal the Eye',
        stance: [
          suppressingGale.name,
          ballLightning.name,
          windWall.name,
          stormSurgeGenerator.name,
          creepingFrost.name,
          fulguration.name,
          glacialCoreSeal.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Creeping Frost', check: '<', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Break the Frost',
        stance: [
          hurricaneFury.name,
          risingGale.name,
          lightningStrike.name,
          lightningStrike.name,
          windWall.name,
          lightningStrike.name,
          megavolt.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Gale', check: '>', value: 74 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    'A cultivator caught in a Gian winter storm would ordinarily gather a barrier and trust it to turn the sleet. The author of this manual made a study of opponents who did just that. She fixed a heart of cold against the barrier itself, where every fresh blow drove the frost a little deeper. Her fellow disciples learned to fear the still air at the centre of her gale long before she had the rank to teach them why.',
  stacks: 1,
  rarity: 'qitouched',
};
