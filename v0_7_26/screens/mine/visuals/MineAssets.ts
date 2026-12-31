import wall from '../../../assets/screens/mine/atmosphere/wall.webp';
import grain from '../../../assets/screens/mine/atmosphere/grain-source.webp';
import meridianOpening from '../../../assets/screens/mine/strata/yinying-meridian-opening-previous.webp';
import qiCondensation from '../../../assets/screens/mine/strata/yinying-qi-condensation-previous.webp';
import coreFormation from '../../../assets/screens/mine/strata/yinying-core-formation-previous.webp';
import pillarCreation from '../../../assets/screens/mine/strata/yinying-pillar-creation-previous.webp';
import lifeFlourishing from '../../../assets/screens/mine/strata/yinying-life-flourishing-previous.webp';
import yumaiPillarCreation from '../../../assets/screens/mine/strata/yumai-pillar-creation-previous.webp';
import yumaiLifeFlourishing from '../../../assets/screens/mine/strata/yumai-life-flourishing-previous.webp';
import type { MineTheme } from './VisualTypes';

export function mineAssets(theme: MineTheme): {
  wall: string;
  grain: string;
  materials: readonly string[];
} {
  return {
    wall,
    grain,
    materials:
      theme === 'yumai'
        ? [
            yumaiPillarCreation,
            yumaiPillarCreation,
            yumaiPillarCreation,
            yumaiLifeFlourishing,
            yumaiLifeFlourishing,
          ]
        : [meridianOpening, qiCondensation, coreFormation, pillarCreation, lifeFlourishing],
  };
}
