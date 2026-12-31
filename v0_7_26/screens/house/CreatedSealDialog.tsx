import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { HouseBuilding } from '../../types/location';
import { t } from '../../util/translation';

interface CreatedSealDialogProps {
  createdTeleportSeal: { sealCount: number } | false;
  setCreatedTeleportSeal: (created: { sealCount: number } | false) => void;
  houseBuilding: HouseBuilding;
}

const CreatedSealDialog: React.FC<CreatedSealDialogProps> = ({
  createdTeleportSeal,
  setCreatedTeleportSeal,
  houseBuilding,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);

  if (!createdTeleportSeal) {
    return null;
  }

  return (
    <GameDialog
      id="house-created-seal"
      showBackdrop
      onClose={() => setCreatedTeleportSeal(false)}
      removePad
      width="sm"
      height="40vh"
    >
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center"
        }}>
        <Typography
          sx={{
            fontSize: "200%",
            fontWeight: 600,
            textAlign: "center",
            mt: 2
          }}>
          {t('Transport Seal Created')}
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 5
          }}>
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={houseBuilding.houseDef.transportSeal}
                equipped={undefined}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box>
              <ItemComponent
                item={{
                  ...houseBuilding.houseDef.transportSeal,
                  stacks: createdTeleportSeal.sealCount,
                }}
                equipped={false}
              />
            </Box>
          </GameTooltip>
        </Box>
      </Box>
    </GameDialog>
  );
};

export default CreatedSealDialog;
