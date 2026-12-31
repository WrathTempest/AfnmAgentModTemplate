import { ManualItem } from '../../../types';
import { mistWreathedForm } from '../../techniques/cloud/manual/6/mistWreathedForm';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { windWall } from '../../techniques/cloud/1/windWall';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
import { bitterCold } from '../../techniques/cloud/5/bitterCold';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { stormSeed } from '../../techniques/cloud/6/stormSeed';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { abundantDew } from '../../techniques/cloud/5/abundantDew';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { chillingShroud } from '../../techniques/cloud/6/chillingShroud';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { creepingFrost } from '../../techniques/cloud/5/creepingFrost';
import { fulguration } from '../../techniques/cloud/5/fulguration';

export const mistwalkingFormsManual: ManualItem = {
  name: 'Mistwalking Forms',
  icon: mistWreathedForm.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: mistWreathedForm.name,
  style: {
    name: 'Mistwalking Forms',
    stances: [
      {
        name: 'Draw the Mantle',
        stance: [
          bottledStorm.name,
          controlledTempest.name,
          windWall.name,
          mistWreathedForm.name,
          windWall.name,
          stormSurgeGenerator.name,
          windWall.name,
          bitterCold.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Hold the Fold',
        stance: [
          windWall.name,
          buildingStorm.name,
          stormSeed.name,
          suppressingGale.name,
          buildingStorm.name,
          mistWreathedForm.name,
          mistWreathedForm.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Turn in the Mist',
        stance: [
          flashStorm.name,
          stormSeed.name,
          bitterCold.name,
          lingeringSpiritDew.name,
          risingGale.name,
          abundantDew.name,
          controlledTempest.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Walk the Gale',
        stance: [
          hurricaneFury.name,
          stormSeed.name,
          chillingShroud.name,
          chillingShroud.name,
          risingGale.name,
          chillingShroud.name,
          lightningStrike.name,
          howlingWall.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Strike through the Shroud',
        stance: [
          suppressingGale.name,
          stormSurgeGenerator.name,
          mistWreathedForm.name,
          risingGale.name,
          lingeringSpiritDew.name,
          abundantDew.name,
          creepingFrost.name,
          fulguration.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Storm Surge Generator', check: '<', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    'Diao Gian travelled light, a habit much admired by her followers and seldom so well understood. A lone cultivator with a wound across the back might have a hundred li to walk before there was anyone to dress it. One of the wanderers who followed her road learned to carry a mantle of mist through every turn of a fight. Even when a blow took him unawares, enough of its force could pass through the mist for him to finish the journey on his own feet.',
  stacks: 1,
  rarity: 'qitouched',
};
