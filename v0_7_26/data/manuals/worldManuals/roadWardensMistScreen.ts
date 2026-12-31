import { ManualItem } from '../../../types';
import { denseMist } from '../../techniques/cloud/manual/1/denseMist';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../techniques/cloud/1/windWall';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';

export const roadWardensMistScreenManual: ManualItem = {
  name: "Road Warden's Mist Screen",
  icon: denseMist.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: denseMist.name,
  style: {
    name: "Road Warden's Mist Screen",
    stances: [
      {
        name: 'Ring the Bell',
        stance: [gatherClouds.name, windWall.name, thunderClap.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Lightning at the Turn',
        stance: [windWall.name, lightningStrike.name, lightningStrike.name],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Clouds', check: '>=', value: 9 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Mist on the Road',
        stance: [soothingMist.name, buildingStorm.name, denseMist.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'Of the many villages that received Diao Gian on her travels, one kept her mist teachings in the care of the young cultivators who watched its road. Their difficulty was the first rush of a beast wave. A disciple struck down before his storm could gather was of little service to the people behind him. The wardens learned to draw the cloud close about their shoulders and hold their ground within it. Travellers who saw them at their posts gave the style the name by which it is still taught.',
  stacks: 1,
  rarity: 'qitouched',
};
