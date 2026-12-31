import { Box, Typography } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import ItemComponent from '../../components/game/ItemComponent';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import type { Item, PlayerEntity } from '../../types';
import type { BreakthroughState } from '../../types/breakthrough';
import { t } from '../../util/translation';

export interface OperationResultDialogProps {
  resultItem: Item;
  resultLabel: string;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  onClose: () => void;
}

export const OperationResultDialog: React.FC<OperationResultDialogProps> = ({ resultItem, resultLabel, player, onClose }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  return ((
  <GameDialog
    id="reforge-operation-result"
    onClose={onClose}
    closeSfx="BuildingLeave"
    width="sm"
    height="40vh"
    title={t('Result')}
    showBackdrop
  >
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        justifyContent: "center",
        gap: 2
      }}>
      <Typography
        sx={{
          fontSize: "120%",
          textAlign: "center"
        }}>
        {parseTooltipLine(resultLabel)}
      </Typography>
      <GameTooltip
        provider={() => (
          <ItemTooltip
            item={resultItem}
            equipped={undefined}
            entity={getPlayerCombatEntity()}
            craftingEntity={getPlayerCraftingEntity()}
            player={player}
          />
        )}
      >
        <Box sx={{
          alignSelf: "center"
        }}>
          <ItemComponent item={resultItem} equipped={false} />
        </Box>
      </GameTooltip>
    </Box>
  </GameDialog>
));
};
