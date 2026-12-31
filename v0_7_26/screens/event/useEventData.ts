import { useSelector, useDispatch } from 'react-redux';
import { Item } from '../../types/item';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import type { AppDispatch, RootState } from '../../store';
import {
  advanceEvent,
  appendToHistory,
  endEvent,
  pickChoice,
} from '../../store/slices/event/eventSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { addItem, addItemBatch, removeMoney } from '../../store/slices/inventorySlice';
import { addCraftingTechnique, addTechnique } from '../../store/slices/playerSlice';
import { markQuestEventComplete } from '../../store/slices/questSlice';
import { markExplored } from '../../store/slices/expeditionSlice';

export const useEventData = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();
  const { flags } = useGameFlags();

  const eventData = useSelector((state: RootState) => state.gameEvent);
  const player = useSelector((state: RootState) => state.player.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const inventory = useSelector((state: RootState) => state.inventory);
  const characters = useSelector((state: RootState) => state.characters);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const playtime = useSelector((state: RootState) => state.newGame.playtime);
  const expedition = useSelector((state: RootState) => state.expedition);

  const currentStep =
    eventData.eventStepStack?.[eventData.eventStepStack.length - 1]?.[
      eventData.indexStack?.[eventData.indexStack.length - 1] ?? 0
    ];

  return {
    eventData,
    player,
    calendar,
    inventory,
    characters,
    breakthrough,
    playtime,
    expedition,
    flags,
    currentStep,
    dispatch,
    playSfx,
    analytics,
    actions: {
      advanceEvent: () => dispatch(advanceEvent()),
      appendToHistory: (payload: Parameters<typeof appendToHistory>[0]) =>
        dispatch(appendToHistory(payload)),
      endEvent: () => dispatch(endEvent()),
      pickChoice: (index: number) => dispatch(pickChoice(index)),
      setFlag: (flag: string, value: number) => dispatch(setFlag({ flag, value })),
      addItem: (item: Item) => dispatch(addItem(item)),
      addItemBatch: (items: Item[]) => dispatch(addItemBatch(items)),
      removeMoney: (amount: number) => dispatch(removeMoney(amount)),
      markExplored: (tile: string) => dispatch(markExplored(tile)),
      addCraftingTechnique: (technique: string) => dispatch(addCraftingTechnique(technique)),
      addTechnique: (technique: { name: string }) => dispatch(addTechnique(technique)),
      markQuestEventComplete: (payload: { name: string; stepIndex: number }) =>
        dispatch(markQuestEventComplete(payload)),
    },
  };
};

export default useEventData;
