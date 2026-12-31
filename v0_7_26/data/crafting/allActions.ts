import { bankedFurnaceActions } from './bankedFurnaceActions';
import { CraftingTechnique } from '../../types/craftingTechnique';
import { buffActions } from './buffActions';
import { cascadingFusion } from './cascadingFusion';
import { celadonFlameActions } from './celadonFlameActions';
import { completionActions } from './completionActions';
import { conditionActions } from './conditionActions';
import { conditionBuffActions } from './conditionBuffActions';
import { delayActions } from './delayActions';
import { focusActions } from './focusActions';
import { bondedFlameActions } from './bondedFlameActions';
import { forgelordActions } from './forgelordActions';
import { insightActions } from './insightActions';
import { interlacingStabilize } from './interlacingStabilize';
import { makerActions } from './makerActions';
import { jadeSerpentActions } from './jadeSerpentActions';
import { mountainActions } from './mountainActions';
import { newGameActions } from './newGameActions';
import { chenmaiAuctionActions } from './chenmaiAuctionActions';
import { ninePeaksActions } from './ninePeaksActions';
import { perfectionActions } from './perfectionActions';
import { poolActions } from './poolActions';
import { pressureActions } from './pressureActions';
import { riskyActions } from './riskyActions';
import { stabilizeActions } from './stabilizeActions';
import { starObserverActions } from './starObserverActions';
import { stellarActions } from './stellarActions';
import { taiKongCraftingActions } from './taiKongActions';
import { waitAction } from './waitAction';
import { dropletActions } from './dropletActions/dropletActions';

export const craftingTechniques = [
  ...bankedFurnaceActions,
  ...completionActions,
  ...perfectionActions,
  ...stabilizeActions,
  ...buffActions,
  ...insightActions,
  ...focusActions,
  ...delayActions,
  ...riskyActions,
  ...conditionActions,
  ...newGameActions,
  ...poolActions,
  ...celadonFlameActions,
  ...forgelordActions,
  ...bondedFlameActions,
  ...pressureActions,
  ...stellarActions,
  ...mountainActions,
  ...ninePeaksActions,
  ...conditionBuffActions,
  waitAction,
  ...starObserverActions,
  cascadingFusion,
  interlacingStabilize,
  ...makerActions,
  ...taiKongCraftingActions,
  ...chenmaiAuctionActions,
  ...jadeSerpentActions,
  ...dropletActions,
];

export const craftingTechniqueMap: { [key: string]: CraftingTechnique } = craftingTechniques.reduce(
  function (map, obj) {
    map[obj.name] = obj;
    return map;
  },
  {},
);
