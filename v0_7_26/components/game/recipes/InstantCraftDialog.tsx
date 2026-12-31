import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Item, ItemDesc } from '../../../types/item';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { GameDialog } from '../GameDialog';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import ItemComponent from '../ItemComponent';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { t } from '../../../util/translation';
import { getFullItem } from '../../../util/getFullItem';

interface InstantCraftDialogProps {
  instantCraft:
    | {
        items: Item[];
        qiChangeResult: {
          added: number;
          lost: number;
        };
        refundedMaterials?: ItemDesc[];
      }
    | undefined;
  setInstantCraft: (instantCraft: undefined) => void;
}

const InstantCraftDialog: React.FC<InstantCraftDialogProps> = ({
  instantCraft,
  setInstantCraft,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);

  if (!instantCraft) return null;

  return (
    <GameDialog
      id="instant-craft-complete"
      onClose={() => setInstantCraft(undefined)}
      showBackdrop
      width="sm"
      height="50vh"
      title={t('Craft Complete')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            alignSelf: 'center',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              alignSelf: 'center',
              display: 'flex',
              justifyContent: 'center',
              gap: 1,
              mt: 5,
            }}
          >
            {instantCraft.items.map((item) => {
              const fullItem = getFullItem(item);
              return (
                <GameTooltip
                  key={`${item.name}-${item.harmonyAugment?.type ?? ''}-${item.harmonyAugment?.quality ?? 0}`}
                  provider={() => (
                    <ItemTooltip
                      item={fullItem}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={fullItem} equipped={false} />
                  </Box>
                </GameTooltip>
              );
            })}
          </Box>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '120%',
              mt: 2,
            }}
          >
            {parseTooltipLine(
              instantCraft.qiChangeResult.lost > 0
                ? t('Gained Qi: <num>{added}</num> (<num>{lost}</num> overflowed)', {
                    added: instantCraft.qiChangeResult.added,
                    lost: instantCraft.qiChangeResult.lost,
                  })
                : t('Gained Qi: <num>{added}</num>', { added: instantCraft.qiChangeResult.added }),
            )}
          </Typography>
          {instantCraft.refundedMaterials && instantCraft.refundedMaterials.length > 0 && (
            <>
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '100%',
                  mt: 1,
                  opacity: 0.8,
                }}
              >
                {t('Reclaimed materials')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 1,
                  mt: 0.5,
                }}
              >
                {instantCraft.refundedMaterials.map((item) => {
                  const fullRefundItem = getFullItem(item);
                  return (
                    <GameTooltip
                      key={item.name}
                      provider={() => (
                        <ItemTooltip
                          item={fullRefundItem}
                          equipped={undefined}
                          entity={getPlayerCombatEntity()}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player}
                        />
                      )}
                    >
                      <Box>
                        <ItemComponent item={fullRefundItem} equipped={false} />
                      </Box>
                    </GameTooltip>
                  );
                })}
              </Box>
            </>
          )}
        </Box>
      </Box>
    </GameDialog>
  );
};

export default InstantCraftDialog;
