import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import type { RootState } from '../../store';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';

interface UpcomingItemsSidebarProps {
  onLeave: () => void;
}

export const UpcomingItemsSidebar: React.FC<UpcomingItemsSidebarProps> = ({ onLeave }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  const player = useSelector((state: RootState) => state.player.player);
  const auction = useSelector((state: RootState) => state.auction);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const storageItems = useSelector((state: RootState) => state.inventory.storage ?? []);
  const ownedNames = new Set<string>();
  inventoryItems.forEach((inv) => ownedNames.add(inv.name));
  storageItems.forEach((inv) => ownedNames.add(inv.name));

  return (
    <Box
      sx={{
        flexGrow: 1,
        flexBasis: 0,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <GameButton
            data-controller-ignore
            onClick={() => {
              onLeave();
              playSfx('ChangeTab');
            }}
            sx={{ ml: 2, pointerEvents: 'all' }}
          >
            {t('Leave Auction')}
          </GameButton>
        </Box>
        <Typography
          sx={{
            color: 'white',
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {t('Upcoming items')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row-reverse',
            justifyContent: 'center',
            gap: '10px',
            pointerEvents: 'all',
          }}
        >
          {[1, 2, 3]
            .map((e) => auction.auction?.items[auction.itemIndex + e])
            .filter((e) => e !== undefined)
            .map((auctionItem) => ({
              item: getFullItem(auctionItem!.item),
              isPlayerItem: auctionItem!.isPlayerItem,
            }))
            .map(({ item, isPlayerItem }) => (
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={item}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                    isOwned={ownedNames.has(item.name)}
                  />
                )}
              >
                <Box
                  style={{
                    border: isPlayerItem ? '2px solid gold' : undefined,
                  }}
                  sx={{
                    position: 'relative',
                    borderRadius: '5px',
                  }}
                >
                  <ItemComponent item={item} equipped={false} />
                  {isPlayerItem && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'rgba(255, 215, 0, 0.9)',
                        color: 'black',
                        fontSize: '60%',
                        fontWeight: 600,
                        textAlign: 'center',
                        borderBottomLeftRadius: '5px',
                        borderBottomRightRadius: '5px',
                      }}
                    >
                      {t('YOURS')}
                    </Box>
                  )}
                </Box>
              </GameTooltip>
            ))}
          {(auction.auction?.items.length ?? 0) - (auction.itemIndex + 4) > 0 && (
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  position: 'absolute',
                  whiteSpace: 'nowrap',
                  alignSelf: 'center',
                  fontSize: '150%',
                  fontWeight: 600,
                  right: 0,
                  top: '25%',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('+{count} more', {
                  count: (auction.auction?.items.length ?? 0) - (auction.itemIndex + 4),
                })}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};
