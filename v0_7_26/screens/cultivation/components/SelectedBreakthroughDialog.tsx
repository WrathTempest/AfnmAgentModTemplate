import { DrinkElixirRow } from '../../../components/game/DrinkElixirRow';
import { Box } from '@mui/material';
import React, { useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BreakthroughPreviewDialog } from '../../../components/dialog/BreakthroughPreviewDialog';
import { GameButton } from '../../../components/mui/GameButton';
import TutorialWrapper from '../../../components/tutorial/TutorialWrapper';
import { beginBreakthroughButton } from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { Breakthrough, RequirementArgs } from '../../../types/breakthrough';
import { Realm, realms } from '../../../types/realm';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../components/hooks/usePlayerCraftingEntities';
import { buildMaxRealm } from '../../../util/maxRealm';
import { applyBreakthroughDynamicStats } from '../../../util/applyBreakthroughDynamicStats';
import { getBreakthroughNumDone } from '../../../util/getBreakthroughNumDone';
import { IsDebugContext } from '../../../components/contexts/isDebug/IsDebugContext';
import { t } from '../../../util/translation';

interface SelectedBreakthroughDialogProps {
  selectedBreakthrough: Breakthrough | undefined;
  realm: Realm;
  nextRealm: Realm;
  hasRequiredQi: boolean;
  breakthroughDuration: number;
  onClose: () => void;
  onBeginBreakthrough: () => void;
}

// Helper function to resolve totalRequirements (either static number or dynamic function)
const getTotalRequirements = (breakthrough: Breakthrough, args: RequirementArgs): number => {
  return typeof breakthrough.totalRequirements === 'function'
    ? breakthrough.totalRequirements(args)
    : breakthrough.totalRequirements;
};

export const SelectedBreakthroughDialog: React.FC<SelectedBreakthroughDialogProps> = ({
  selectedBreakthrough,
  realm: _realm,
  nextRealm,
  hasRequiredQi,
  breakthroughDuration,
  onClose,
  onBeginBreakthrough,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { isDebug } = useContext(IsDebugContext);

  if (!selectedBreakthrough) {
    return null;
  }

  const actualBreakthrough = applyBreakthroughDynamicStats(selectedBreakthrough, {
    player,
    combatEntity: getPlayerCombatEntity(),
    craftingEntity: getPlayerCraftingEntity(),
    breakthrough,
  });

  return (
    <BreakthroughPreviewDialog
      onClose={onClose}
      breakthrough={selectedBreakthrough}
      actualBreakthrough={actualBreakthrough}
    >
      {!hasRequiredQi && (
        <Box sx={{ mx: 3, mt: 2 }}>
          <DrinkElixirRow />
        </Box>
      )}
      <TutorialWrapper elementId={beginBreakthroughButton}>
        <GameButton
          fancyBorder
          disabled={
            (realms.indexOf(nextRealm) > realms.indexOf(buildMaxRealm) && !isDebug) ||
            getBreakthroughNumDone(selectedBreakthrough, {
              player,
              combatEntity: getPlayerCombatEntity(),
              craftingEntity: getPlayerCraftingEntity(),
              breakthrough,
            }) <
              getTotalRequirements(selectedBreakthrough, {
                player,
                combatEntity: getPlayerCombatEntity(),
                craftingEntity: getPlayerCraftingEntity(),
                breakthrough,
              }) ||
            !hasRequiredQi ||
            player.realmProgress !== 'Late'
          }
          onClick={() => {
            onBeginBreakthrough();
            dispatch(advanceTutorial(beginBreakthroughButton));
          }}
          keybinding="Enter"
          sx={{ mt: 2, mx: 10, mb: 3 }}
        >
          {t('Begin Breakthrough')}
          {realms.indexOf(nextRealm) > realms.indexOf(buildMaxRealm) && !isDebug
            ? t(' (Unavailable in this game version)')
            : t(' ({duration} [[{duration} | 1 : day | days]])', {
                duration: breakthroughDuration,
              })}
        </GameButton>
      </TutorialWrapper>
    </BreakthroughPreviewDialog>
  );
};
