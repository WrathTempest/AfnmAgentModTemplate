import { ManualItem } from '../../../types';
import { ragingDerecho } from '../../techniques/cloud/manual/2/ragingDerecho';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { windWall } from '../../techniques/cloud/1/windWall';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { emboldeningShroud } from '../../techniques/cloud/2/emboldeningShroud';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';

export const rollingSquallFormationManual: ManualItem = {
  name: 'Rolling Squall Formation',
  icon: ragingDerecho.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: ragingDerecho.name,
  style: {
    name: 'Rolling Squall Formation',
    stances: [
      {
        name: 'Read the Front',
        stance: [gatherClouds.name, controlledTempest.name, windWall.name, thunderClap.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Brace the Train',
        stance: [
          lingeringSpiritDew.name,
          windWall.name,
          emboldeningShroud.name,
          suppressingGale.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Gather the Squall',
        stance: [buildingStorm.name, emboldeningShroud.name, windWall.name, ragingDerecho.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Roll the Front',
        stance: [
          controlledTempest.name,
          suppressingGale.name,
          emboldeningShroud.name,
          ragingDerecho.name,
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
    'A caravan cultivator crossing the plains once watched the front rank of his wagons overturn in order, from the first team to the last. The wind that caught them held its strength over the whole length of the road. He spent the rest of the journey on foot, with ample time to consider how such a storm sustained itself. This manual is the fruit of that journey. Wind, mist and thunder each lend a different strength to the advancing front.',
  stacks: 1,
  rarity: 'qitouched',
};
