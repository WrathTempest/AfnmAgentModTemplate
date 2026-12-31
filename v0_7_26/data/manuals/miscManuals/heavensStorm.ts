import { ManualItem } from '../../../types';
import icon from '../../../assets/manual/cloudManual.png';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { windCutter } from '../../techniques/cloud/1/windCutter';
import { windWall } from '../../techniques/cloud/1/windWall';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { ballLightning } from '../../techniques/cloud/2/ballLightning';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { slipstream } from '../../techniques/cloud/4/slipstream';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';

export const heavensStorm: ManualItem = {
  kind: 'manual',
  highlightTechnique: megavolt.name,
  style: {
    name: "Heaven's Storm",
    stances: [
      {
        name: 'Oppressive Storm',
        stance: [
          bottledStorm.name,
          gatherClouds.name,
          lightningStrike.name,
          lightningStrike.name,
          cracklingShield.name,
          megavolt.name,
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'Reflective Gales',
        stance: [
          bottledStorm.name,
          suppressingGale.name,
          galeShroud.name,
          windCutter.name,
          windWall.name,
          risingGale.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'Snap Storm',
        stance: [
          hurricaneFury.name,
          slipstream.name,
          crushingDownpour.name,
          ballLightning.name,
          buildingStorm.name,
          supercellCyclone.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
    ],
  },
  name: "Heaven's Storm",
  description:
    'When the heavens raged, the storms that resulted sundered the lands. When destruction is the end goal, this manual guides the user towards wrecking havoc through the power of the storms.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
