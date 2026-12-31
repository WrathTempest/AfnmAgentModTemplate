import { ManualItem } from '../../../types';
import { shockingResidue } from '../../techniques/cloud/manual/3/shockingResidue';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { windWall } from '../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { megavolt } from '../../techniques/cloud/3/megavolt';

export const returningThunderMethodManual: ManualItem = {
  name: 'Returning Thunder Method',
  icon: shockingResidue.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: shockingResidue.name,
  style: {
    name: 'Returning Thunder Method',
    stances: [
      {
        name: 'Hang the Bell',
        stance: [
          gatherClouds.name,
          galeShroud.name,
          thunderClap.name,
          gatherClouds.name,
          windWall.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Strike the Copper',
        stance: [
          suppressingGale.name,
          gatherClouds.name,
          windWall.name,
          gatherClouds.name,
          lightningStrike.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Hold the Charge',
        stance: [galeShroud.name, gatherClouds.name, windWall.name, windWall.name, risingGale.name],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Raise the Gale',
        stance: [
          hurricaneFury.name,
          shockingResidue.name,
          risingGale.name,
          lightningStrike.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Ring the Bell Again',
        stance: [
          hurricaneFury.name,
          risingGale.name,
          lightningStrike.name,
          windWall.name,
          megavolt.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'It was common practice among the Gian to disperse the charge of a lightning strike before drawing fresh clouds. An impatient disciple who omitted this precaution found his second gathering so dense that his teacher had to call the spar to a halt. Repeating the feat proved a much harder matter. This manual records the method he eventually mastered, retaining enough thunder after the first bolt to bring a whole bank of clouds down at his call.',
  stacks: 1,
  rarity: 'qitouched',
};
