import icon from '../../../assets/manual/cloudManual.png';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { windCutter } from '../../techniques/cloud/1/windCutter';
import { ManualItem } from '../../../types';
import { windWall } from '../../techniques/cloud/1/windWall';

export const suddenSquallManual: ManualItem = {
  name: 'Sudden Squall',
  icon: icon,
  realm: 'bodyForging',
  style: {
    name: 'Sudden Squall',
    stances: [
      {
        name: 'Gusting Assault',
        stance: [gatherClouds.name, windWall.name, windCutter.name],
      },
    ],
  },
  kind: 'manual',
  highlightTechnique: windCutter.name,
  description:
    'Diao Gian distributed the lesser Cloud arts freely on her travels. Sudden Squall was particularly valued by cultivators too weak to sustain a storm. The form requires only a small gathering of clouds, enough to raise a wall of wind against the first attack and still leave the cultivator a cutting gust with which to answer.',
  stacks: 1,
  rarity: 'qitouched',
};
