import { addMetric } from '../util/playerMetrics';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ModReduxAPI } from '../types/mod';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';
import MemoBackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { GameIconButton } from '../components/mui/GameIconButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../components/tooltip/TooltipLine';
// Every tooltip variant the game uses, plus `ItemComponent` and the recipe
// display components, live in this helper so both the save-loaded path
// (`useModReduxAPI`) and the no-save path (`LoadedModsComponent`) can spread
// them into their `components` block without duplicating the 50+ imports.
import { modExposedComponents } from './modExposedComponents';
import { parseTooltipLine, expandTooltipTemplate } from '../components/tooltip/tooltipUtils';
import { expandTooltipTags } from '../components/tooltip/tooltipTagExpander';
import { navigate } from '../store/slices/screenSlice';
import {
  Buff,
  EnemyEntity,
  GameEvent,
  GameScreen,
  ItemDesc,
  PlayerEntity,
  ScreenEffectType,
} from '../types';
import { setFlag } from '../store/slices/gameDataSlice';
import { changeCurrentLocation } from '../store/slices/locationSlice';
import { applyViewportToActiveWorldMap } from './worldMapViewportRegistry';
import type { AppDispatch, RootState } from '../store';
import { addCraftingTechnique, addTechnique, updatePlayer } from '../store/slices/playerSlice';
import { advanceDays } from '../store/slices/calendarSlice';
import { addQuest } from '../store/slices/questSlice';
import {
  addFavour,
  addItem,
  addMoney,
  addRecipe,
  removeItem,
  toggleFavoriteItem,
} from '../store/slices/inventorySlice';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { getItemKey } from '../util/itemMatching';
import { inspectItem } from './inventoryInspection';
import { itemSelectionFlow } from '../mcp/itemSelectionFlow';
import { attemptAddQi } from '../util/getMaxQi';
import { startEvent } from '../store/slices/event/eventSlice';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { locationMap } from '../data/locations/locations';
import { initCombat } from '../store/slices/combatSlice';
import { setModData, removeModData } from '../store/slices/modSlice';
import { getStoreSnapshot } from './modStoreRegistry';
import { executeTechnique } from '../store/slices/crafting/craftingSlice';
import { CraftingTechnique } from '../types/craftingTechnique';
import { CraftingState } from '../types/craftingState';
import { previewCraftingTechnique } from '../util/craftingSimulation';
import { useContext } from 'react';
import { GameSettings } from '../components/contexts/gameSettings/gameSettingsContext';
import type { GameSettingsProps } from '../types/mod';
import { getModCoreComponents } from './modComponentRegistry';
import { ChildhoodIcon } from '../components/game/ChildhoodIcon';
import { childhoodGlyphs } from '../components/game/ChildhoodGlyphs';
import { physicalStatToIcon } from '../components/game/physicalStatIcons';

export function useModReduxAPI(modName: string): ModReduxAPI {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const locationName = useSelector((state: RootState) => state.location.current);
  const gameFlags = useGameFlags();
  const flags = gameFlags.flags;
  const hasSave = true;
  const gameSettings = useContext(GameSettings);
  const { filters } = getModCoreComponents().useInventoryFilters(player, breakthrough);

  return React.useMemo(
    () => ({
      hasSave,
      useSelector: hasSave
        ? useSelector
        : ((() => {
            console.error('[Mod API] useSelector called but no save is loaded');
            return undefined;
          }) as unknown as typeof useSelector),
      useGameFlags: hasSave
        ? useGameFlags
        : () => {
            console.error('[Mod API] useGameFlags called but no save is loaded');
            return { flags: {}, flagsJSON: '{}' };
          },
      useGameSettings: (): GameSettingsProps => gameSettings,
      usePlaySfx: usePlaySfx,
      useItemActions: getModCoreComponents().useItemActions,
      useKeybinding: useKeybinding,
      actions: {
        setScreen: (screen: string) => {
          dispatch(navigate(screen as GameScreen));
          console.log(modName, `Navigating to screen: ${screen}`);
        },
        setFlag: (flag: string, value: number) => {
          dispatch(setFlag({ flag, value }));
          console.log(modName, `Setting flag: ${flag} to ${value}`);
        },
        setModData: (modName: string, key: string, value: unknown) => {
          dispatch(setModData({ modName, key, value }));
          console.log(modName, `Setting mod data: ${modName}.${key} to ${value}`);
        },
        removeModData: (modName: string, key: string) => {
          dispatch(removeModData({ modName, key }));
          console.log(modName, `Removing mod data: ${modName}.${key}`);
        },
        setLocation: (location: string) => {
          dispatch(changeCurrentLocation(location));
          console.log(modName, `Changing location to: ${location}`);
        },
        setMapViewport: (viewport?: { x: number; y: number; zoom: number }, duration?: number) => {
          applyViewportToActiveWorldMap(viewport, duration);
          console.log(modName, `Setting map viewport`, viewport);
        },
        updatePlayer: (player: PlayerEntity) => {
          dispatch(updatePlayer(player));
          console.log(modName, `Updating player`, player);
        },
        advanceDays: (days: number) => {
          dispatch(advanceDays(days));
          console.log(modName, `Advancing days by: ${days}`);
        },
        addQuest: (quest: string) => {
          dispatch(addQuest(quest));
          console.log(modName, `Adding quest: ${quest}`);
        },
        addItem: (item: ItemDesc) => {
          dispatch(addItem({ ...item, stacks: item.stacks ?? 1 }));
          console.log(modName, `Adding item: ${item.name}`);
        },
        getItemKey,
        toggleFavoriteItem: (itemKey: string) => {
          dispatch(toggleFavoriteItem(itemKey));
        },
        inspectItem,
        advanceTutorial: (event?: string) => {
          dispatch(advanceTutorial(event));
        },
        removeItem: (itemName: string, count: number) => {
          dispatch(removeItem({ name: itemName, stacks: count }));
          console.log(modName, `Removing item: ${itemName}`);
        },
        learnRecipe: (recipe: string) => {
          dispatch(addRecipe(recipe));
          console.log(modName, `Learning recipe: ${recipe}`);
        },
        learnTechnique: (technique: string) => {
          dispatch(addTechnique({ name: technique }));
          console.log(modName, `Learning technique: ${technique}`);
        },
        learnCraftingAction: (action: string) => {
          dispatch(addCraftingTechnique(action));
          console.log(modName, `Learning crafting action: ${action}`);
        },
        changeMoney: (amount: number) => {
          dispatch(addMoney(amount));
          console.log(modName, `Changing money by: ${amount}`);
        },
        changeQi: (amount: number) => {
          const newPlayer = { ...player };
          const qi = attemptAddQi(amount, newPlayer);
          dispatch(updatePlayer(newPlayer));
          addMetric('qiOverflowed', qi.lost);
          console.log(modName, `Changing qi by: ${amount}`);
        },
        changeFavour: (amount: number) => {
          dispatch(addFavour(amount));
          console.log(modName, `Changing favour by: ${amount}`);
        },
        startEvent: (gameEvent: GameEvent) => {
          const started = dispatch(startEvent({ player, gameEvent }));
          console.log(
            modName,
            started ? `Starting event` : `Event not started (another event is active)`,
            gameEvent,
          );
          return started;
        },
        startCombat: (
          enemies: EnemyEntity[],
          playerBuffs: Buff[],
          locationBackgroundOverride?: {
            backgroundImage: string;
            screenEffect: ScreenEffectType;
          },
        ) => {
          const location = locationMap[locationName];

          const combatPlayer = createPlayerCombatEntity(player, breakthrough);
          combatPlayer.buffs.push(...playerBuffs);

          dispatch(
            initCombat({
              player: player,
              playerState: combatPlayer,
              breakthrough,
              enemies: enemies,
              enemyState: createEnemyCombatEntity(enemies[0], flags),
              background: locationBackgroundOverride?.backgroundImage ?? location.image,
              screenEffect: locationBackgroundOverride?.screenEffect ?? location.screenEffect,
            }),
            flags,
          );
        },
        executeCraftingTechnique: (technique: CraftingTechnique) => {
          dispatch(executeTechnique(technique));
          console.log(modName, `Executing crafting technique: ${technique.name}`);
        },
        previewCraftingTechnique: (technique: CraftingTechnique, state: CraftingState) => {
          return previewCraftingTechnique(technique, state);
        },
      },
      components: {
        ...modExposedComponents,
        VirtualInventoryGrid: getModCoreComponents().VirtualInventoryGrid,
        GameDialog: getModCoreComponents().GameDialog,
        GameButton: GameButton,
        GameIconButton: GameIconButton,
        BackgroundImage: MemoBackgroundImage,
        PlayerComponent: getModCoreComponents().PlayerComponent,
        GameTooltip: GameTooltip,
        GameTooltipBox: GameTooltipBox,
        TooltipLine: TooltipLine,
        ChildhoodIcon,
        childhoodGlyphs,
        physicalStatToIcon,
      },
      utils: {
        ...filters,
        itemSelectionFlow,
        hasSave: () => hasSave,
        getCurrentState: () => getStoreSnapshot() as RootState | null,
        parseTooltipLine: parseTooltipLine,
        expandTooltipTemplate: expandTooltipTemplate,
        expandTooltipTags: expandTooltipTags,
      },
    }),
    [hasSave, dispatch, player, flags, breakthrough, locationName, gameSettings, filters],
  );
}
