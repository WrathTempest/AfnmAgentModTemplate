import { addMetric, maxMetric } from '../../util/playerMetrics';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { learnManual, addTechnique, addCraftingTechnique } from '../../store/slices/playerSlice';
import { getFullItem } from '../../util/getFullItem';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { cleanupExpedition, setTeamPoints } from '../../store/slices/expeditionSlice';
import { t } from '../../util/translation';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useEffect, useMemo, useState } from 'react';
import { DisplayExpeditionSuccess } from './DisplayExpeditionSuccess';
import { DisplayExpeditionFailed } from './DisplayExpeditionFailed';
import { getCombinedItems, getItemPointValue } from './expeditionUtils';
import { addItem } from '../../store/slices/inventorySlice';
import { ItemWCount } from '../../types/expedition';
import { LootSelectionDialog } from './LootSelectionDialog';
import { calculateTeamPoints } from './calculateTeamPoints';

export const EndExpeditionDialog: React.FC = () => {
  const expedition = useSelector((state: RootState) => state.expedition);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const { foundItems, extractedItems, playerShare, failedExpedition, team } = expedition;
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();

  // Calculate available items based on expedition success/failure
  const availableItems = useMemo(() => {
    if (failedExpedition) {
      return extractedItems;
    }
    return getCombinedItems(foundItems, extractedItems);
  }, [failedExpedition, foundItems, extractedItems]);

  const totalPoints = useMemo(() => {
    const extractedPoints = extractedItems.reduce(
      (sum, item) => sum + getItemPointValue(item) * item.count,
      0,
    );
    if (failedExpedition) {
      return extractedPoints;
    }
    const foundPoints = foundItems.reduce(
      (sum, item) => sum + getItemPointValue(item) * item.count,
      0,
    );
    return foundPoints + extractedPoints;
  }, [failedExpedition, foundItems, extractedItems]);

  // Calculate team points distribution
  const teamPoints = useMemo(() => {
    return calculateTeamPoints(totalPoints, playerShare, team);
  }, [totalPoints, playerShare, team]);

  // Solo runs skip the loot selection entirely: either the player went alone
  // (no teammates at all) or they were the only one with any loot share (e.g.
  // companions rode along as retainers but take 0 share). When every NPC
  // has 0 points there is no one to compete with for loot, so the player
  // auto-receives the full haul and is routed straight to the results dialog.
  const isSolo = team.length === 0 || teamPoints.npcPoints.every((npc) => npc.points === 0);

  const [showLootSelection, setShowLootSelection] = useState(!isSolo);
  const [playerSelectedItems, setPlayerSelectedItems] = useState<ItemWCount[]>([]);

  const finishExpedition = (dispatch: AppDispatch, selectedItems: ItemWCount[]) => {
    let haul = 0;

    for (const itemWCount of selectedItems) {
      const item = getFullItem(itemWCount.item);

      let doAddItem = true;
      if (item.kind === 'trophy') {
        if (
          inventory.items.find((e) => e.name === item.name) ||
          inventory.storage?.find((e) => e.name === item.name)
        ) {
          doAddItem = false;
        }
      }

      if (
        doAddItem &&
        item.kind !== 'manual' &&
        item.kind !== 'technique' &&
        item.kind !== 'action'
      ) {
        dispatch(addItem({ name: item.name, stacks: itemWCount.count }));
        addMetric('expeditionLootClaimed/' + item.name, itemWCount.count);
        haul += itemWCount.count;
      } else if (doAddItem && item.kind == 'manual') {
        dispatch(learnManual(item));
      } else if (doAddItem && item.kind == 'technique') {
        dispatch(
          addTechnique({
            name: item.name,
          }),
        );
      } else if (doAddItem && item.kind == 'action') {
        dispatch(addCraftingTechnique(item.name));
      }
    }
    maxMetric('largestPersonalExpeditionHaul', haul);
  };

  const handleLootConfirm = (selectedItems: ItemWCount[]) => {
    setPlayerSelectedItems(selectedItems);
    setShowLootSelection(false);
    dispatch(setTeamPoints(teamPoints));
    finishExpedition(dispatch, selectedItems);
    playSfx('Confirm');
  };

  // For solo expeditions, give all available items to player and skip loot selection
  useEffect(() => {
    if (isSolo && availableItems.length > 0) {
      setPlayerSelectedItems(availableItems);
    }
  }, [isSolo, availableItems]);

  if (showLootSelection && availableItems.length > 0) {
    return (
      <LootSelectionDialog
        availableItems={availableItems}
        teamPoints={teamPoints}
        failedExpedition={failedExpedition ?? false}
        onConfirm={handleLootConfirm}
      />
    );
  }

  return (
    <GameDialog
      width="sm"
      height="400px"
      showBackdrop
      title={t('Expedition Results')}
      id={'expedition-complete'}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1
        }}>
        {expedition.failedExpedition &&
          DisplayExpeditionFailed(
            playerSelectedItems.length > 0 ? playerSelectedItems : [],
            foundItems,
            extractedItems,
            player,
            breakthrough,
          )}

        {!expedition.failedExpedition &&
          DisplayExpeditionSuccess(
            playerSelectedItems.length > 0 ? playerSelectedItems : [],
            team.length === 0 && playerSelectedItems.length > 0 ? [] : extractedItems,
            foundItems,
            extractedItems,
            team.length,
            player,
            breakthrough,
          )}
        <Box
          sx={{
            display: "flex",
            alignSelf: "center"
          }}>
          <GameButton
            keybinding="Enter"
            onClick={() => {
              // For solo expeditions, finishExpedition wasn't called yet
              if (isSolo && playerSelectedItems.length > 0) {
                finishExpedition(dispatch, playerSelectedItems);
              }
              dispatch(cleanupExpedition());
              playSfx('Confirm');
            }}
          >
            <Typography>{t('Confirm')}</Typography>
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};