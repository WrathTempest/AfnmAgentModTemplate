import { addMetric, maxMetric } from '../../util/playerMetrics';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { auctionTycoon } from '../../data/items/trophies/auctionTycoon';
import type { AppDispatch, RootState } from '../../store';
import { completeAuction } from '../../store/slices/event/eventSlice';
import { addItem, addMoney } from '../../store/slices/inventorySlice';
import { cleanupAuction } from '../../store/slices/auctionSlice';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { formatNumber } from '../../util/formatNumber';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { setFlag } from '../../store/slices/gameDataSlice';

export const AuctionCompleteDialog: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  const player = useSelector((state: RootState) => state.player.player);
  const auction = useSelector((state: RootState) => state.auction);
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);
  const { flags } = useGameFlags();

  const currentItem = auction.auction?.items[auction.itemIndex];

  if (currentItem) {
    return null;
  }

  const finalItems = auction.wonItems.map((e) => e.item);

  const wonTrophy =
    finalItems.length >= 10 &&
    !inventory.items.find((i) => i.name === auctionTycoon.name) &&
    !inventory.storage?.find((i) => i.name === auctionTycoon.name);
  if (wonTrophy) {
    finalItems.push(auctionTycoon);
  }

  const netProfit =
    auction.totalPlayerSales -
    auction.wonItems.reduce((total, item) => {
      return total + item.currentPrice;
    }, 0);

  return (
    <GameDialog id="auction-complete" width="md" height="70vh" showBackdrop removePad>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          py: 5,
          gap: '10px',
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '300%',
            fontWeight: 600,
          }}
        >
          {t('Auction Complete')}
        </Typography>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '120%',
          }}
        >
          <b>
            {t('Spent: {amount} Spirit Stones', {
              amount: formatNumber(
                auction.wonItems.reduce((total, item) => {
                  return total + item.currentPrice;
                }, 0),
              ),
            })}
          </b>
        </Typography>
        {flags.auctionSellingUnlocked === 1 && auction.playerItemsSold.length > 0 && (
          <>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '110%',
              }}
            >
              {t('Total Sales: {amount} Spirit Stones', {
                amount: formatNumber(Math.round(auction.totalPlayerSales / 0.7)),
              })}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '100%',
              }}
            >
              {t('Auction House Cut (30%): -{amount} Spirit Stones', {
                amount: formatNumber(
                  Math.round(auction.totalPlayerSales / 0.7) - auction.totalPlayerSales,
                ),
              })}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              <b>
                {t('Your Cut: {amount} Spirit Stones', {
                  amount: formatNumber(auction.totalPlayerSales),
                })}
              </b>
            </Typography>
          </>
        )}
        {flags.auctionSellingUnlocked === 1 && auction.playerItemsSold.length > 0 && (
          <Typography
            sx={{
              color: netProfit >= 0 ? 'success.main' : 'error.main',
              textAlign: 'center',
              fontSize: '140%',
              fontWeight: 600,
            }}
          >
            {netProfit >= 0
              ? t('Net: +{amount} Spirit Stones', {
                  amount: formatNumber(netProfit),
                })
              : t('Net: {amount} Spirit Stones', {
                  amount: formatNumber(netProfit),
                })}
          </Typography>
        )}
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              height: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            {finalItems.length > 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                }}
              >
                {finalItems.map((e) => (
                  <GameTooltip
                    key={e.name}
                    provider={() => (
                      <ItemTooltip
                        item={getFullItem(e)}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                      />
                    )}
                  >
                    <Box
                      sx={{
                        mt: 1,
                        ml: 1,
                      }}
                    >
                      <ItemComponent item={getFullItem(e)} equipped={false} hideKnown />
                    </Box>
                  </GameTooltip>
                ))}
              </Box>
            ) : (
              <Typography
                sx={{
                  textAlign: 'center',
                }}
              >
                <i>{t('No items won')}</i>
              </Typography>
            )}
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <GameButton
            keybinding="Enter"
            onClick={() => {
              // OPTIMIZED: Consolidate all auction items into one event (was: 1 event per item)
              const moneySpent = auction.wonItems.reduce((total, item) => {
                return total + item.currentPrice;
              }, 0);

              addMetric('auctionLotsSold', auction.playerItemsSold.length);
              addMetric('auctionSaleProceeds', auction.totalPlayerSales);
              addMetric('auctionWinningSpend', moneySpent);
              maxMetric('largestAuctionPayout', auction.totalPlayerSales);
              maxMetric('mostAuctionLotsWon', auction.wonItems.length);

              analytics.addDesignEvent(['auctionComplete'], {
                realm: player.realm + ' ' + player.realmProgress,
                age: player.socialStats.age + calendar.month / 12,
                moneySpent,
                numBought: auction.wonItems.length,
                moneyEarned: auction.totalPlayerSales,
                numSold: auction.playerItemsSold.length,
                itemsWon: auction.wonItems.map((e) => e.item.name).join(', '),
                itemsSold: auction.playerItemsSold.map((e) => e.item.name).join(', '),
              });

              if (wonTrophy) {
                dispatch(
                  addItem({
                    name: auctionTycoon.name,
                    stacks: 1,
                  }),
                );
              }

              dispatch(setFlag({ flag: 'lastAuctionMonth', value: flags.month }));
              dispatch(setFlag({ flag: 'lastAuctionSpend', value: moneySpent }));

              // Pay the player for sold items
              if (auction.totalPlayerSales > 0) {
                dispatch(addMoney(auction.totalPlayerSales));
              }

              dispatch(completeAuction(auction.wonItems));
              dispatch(cleanupAuction());
              playSfx('Confirm');
            }}
          >
            {t('Return')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
