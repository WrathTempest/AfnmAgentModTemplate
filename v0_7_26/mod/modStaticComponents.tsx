import { modExposedComponents } from './modExposedComponents';
import { getModCoreComponents } from './modComponentRegistry';
import { GameButton } from '../components/mui/GameButton';
import { GameIconButton } from '../components/mui/GameIconButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../components/tooltip/TooltipLine';
import MemoBackgroundImage from '../components/mui/BackgroundImage';
import { ChildhoodIcon } from '../components/game/ChildhoodIcon';
import { childhoodGlyphs } from '../components/game/ChildhoodGlyphs';
import { physicalStatToIcon } from '../components/game/physicalStatIcons';

export const modStaticComponents = {
  ...modExposedComponents,
  get GameDialog() {
    return getModCoreComponents().GameDialog;
  },
  GameButton,
  GameIconButton,
  ChildhoodIcon,
  childhoodGlyphs,
  physicalStatToIcon,
  BackgroundImage: MemoBackgroundImage,
  get PlayerComponent() {
    return getModCoreComponents().PlayerComponent;
  },
  get VirtualInventoryGrid() {
    return getModCoreComponents().VirtualInventoryGrid;
  },
  GameTooltip,
  GameTooltipBox,
  TooltipLine,
};

export type ModStaticComponents = typeof modStaticComponents;
