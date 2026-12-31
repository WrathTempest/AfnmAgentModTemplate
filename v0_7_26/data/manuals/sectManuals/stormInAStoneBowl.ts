import { ManualItem } from '../../../types';
import { stormsAssault } from '../../techniques/cloud/manual/2/stormsAssault';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { windWall } from '../../techniques/cloud/1/windWall';
import { emboldeningShroud } from '../../techniques/cloud/2/emboldeningShroud';

export const stormInAStoneBowlManual: ManualItem = {
  name: 'Storm in a Stone Bowl',
  icon: stormsAssault.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: stormsAssault.name,
  style: {
    name: 'Storm in a Stone Bowl',
    stances: [
      {
        name: 'Gather at the Rim',
        stance: [gatherClouds.name, controlledTempest.name, thunderClap.name, galeShroud.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Strike the Rim',
        stance: [
          buildingStorm.name,
          lingeringSpiritDew.name,
          suppressingGale.name,
          lightningStrike.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Cloud the Bowl',
        stance: [buildingStorm.name, lightningStrike.name, windWall.name, emboldeningShroud.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Cross the Lip',
        stance: [buildingStorm.name, lightningStrike.name, gatherClouds.name, stormsAssault.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Draw the Shroud',
        stance: [buildingStorm.name, suppressingGale.name, galeShroud.name, emboldeningShroud.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Wind, rain, lightning, and clouds merge together, condensing into storms of exponentially fearsome power. Acquired from a fallen cultivator's cave domain in the 413th year of the Jinshu calendar, this manual reveals a free cultivator's personal insights into Cloud affinity's fundamental truth: the denser your storm, the fiercer it rages.",
  stacks: 1,
  rarity: 'qitouched',
};
