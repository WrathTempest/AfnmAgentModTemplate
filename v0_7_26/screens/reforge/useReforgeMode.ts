import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import type { Item } from '../../types';
import {
  addPinnedReforgeItem,
  removePinnedReforgeItem,
} from '../../store/slices/characterUiPreferencesSlice';
import { makePinnedReforgeItem, isPinnedItem } from './reforgePinUtils';

export function useReforgeMode(
  mode: 'upgrade' | 'reforge' | 'retarget',
  onClose: () => void,
  selectedItem: Item | undefined,
) {
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory.items);
  const storage = useSelector((state: RootState) => state.inventory.storage);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const favoritedItems = useSelector((state: RootState) => state.inventory.favoritedItems) ?? [];
  const pinnedReforgeItems =
    useSelector((state: RootState) => state.characterUiPreferences.pinnedReforgeItems) ?? [];

  const playSfx = usePlaySfx();
  const { flags: gameFlags } = useGameFlags();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);

  const inventoryAndStorage = { items: inventory, storage };
  const isPinned = selectedItem ? isPinnedItem(pinnedReforgeItems, selectedItem, mode) : false;

  const handleClose = () => {
    if (showAnimation) return;
    playSfx('Cancel');
    onClose();
  };

  const togglePin = () => {
    if (!selectedItem) return;
    const pinItem = makePinnedReforgeItem(selectedItem, mode);
    if (isPinned) dispatch(removePinnedReforgeItem(pinItem));
    else dispatch(addPinnedReforgeItem(pinItem));
    playSfx('Confirm');
  };

  return {
    dispatch,
    player,
    breakthrough,
    inventoryAndStorage,
    favoritedItems,
    gameFlags,
    playSfx,
    pickerOpen,
    setPickerOpen,
    showResult,
    setShowResult,
    showAnimation,
    setShowAnimation,
    isPinned,
    pinnedReforgeItems,
    handleClose,
    togglePin,
  };
}
