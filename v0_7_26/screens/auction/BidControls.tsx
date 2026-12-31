import { RadioButtonUncheckedOutlined, Stars } from '@mui/icons-material';
import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AuctionAbilityComponent } from '../../components/game/AuctionAbilityComponent';
import { GameButton } from '../../components/mui/GameButton';
import { AuctionResourceTooltip } from '../../components/tooltip/AuctionResourceTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { auctionAbilities } from '../../data/auction/abilities/auctionAbilities';
import { auctionResources } from '../../data/auction/auctionResources';
import {
  auctionAbilityList,
  auctionBid,
  auctionCurrentPower,
  auctionSkip,
} from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import {
  activateBidSkill,
  characterBid,
  playerBid,
  setPlayerBowOut,
} from '../../store/slices/auctionSlice';
import { evalExp } from '../../util/evalExpNoFloor';
import { formatNumber } from '../../util/formatNumber';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { controllerActivate } from '../../components/controller/controllerDom';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { getFullItem } from '../../util/getFullItem';
import { mechanics } from '../../mcp/gameMechanics';

interface BidControlsProps {
  inRound: boolean;
  leavePrompt: boolean;
  soldTo: string | undefined;
  stepMult: number;
  onBidStart: () => void;
  onBidComplete: () => void;
  onLeave?: () => void;
}

export const BidControls: React.FC<BidControlsProps> = ({
  inRound,
  leavePrompt,
  soldTo,
  stepMult,
  onBidStart,
  onBidComplete,
  onLeave,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const theme = useTheme();

  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const auction = useSelector((state: RootState) => state.auction);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const flags = useSelector((state: RootState) => state.gameData.flags);

  const currentItem = auction.auction?.items[auction.itemIndex];
  const { inspectTooltip } = useContext(ControllerContext);
  const bidRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const [autoBidItem, setAutoBidItem] = useState<number>();
  const nextPrice = currentItem
    ? currentItem.currentPrice + Math.floor(currentItem.step * stepMult)
    : undefined;
  const affordable = nextPrice !== undefined && nextPrice <= inventory.money;
  const hasOpponents = auction.characterIn.some(Boolean);
  const biddingOpen =
    !!currentItem &&
    soldTo === undefined &&
    !leavePrompt &&
    !auction.needsPlayerSellSelection &&
    auction.playerIn &&
    hasOpponents;
  const autoBidding = autoBidItem === auction.itemIndex;
  const busy = !biddingOpen || inRound || autoBidding;

  const bid = () => {
    onBidStart();
    dispatch(playerBid());
    playSfx('SelectItem');
  };

  const respond = useEffectEvent(() => {
    dispatch(characterBid());
    playSfx('SelectItem');
    onBidComplete();
  });
  useEffect(() => {
    if (!inRound || !currentItem || !auction.playerIn || !hasOpponents || auction.lastBidder !== 0)
      return;
    const timer = setTimeout(respond, 600);
    return () => clearTimeout(timer);
  }, [inRound, currentItem, auction.playerIn, hasOpponents, auction.lastBidder]);

  const repeatBid = useEffectEvent(bid);
  useEffect(() => {
    if (!autoBidding) return;
    if (!biddingOpen || (!inRound && !affordable)) {
      setAutoBidItem(undefined);
      return;
    }
    if (inRound) return;

    // Let the other bidder's price animation finish before raising it again.
    const timer = setTimeout(repeatBid, 300);
    return () => clearTimeout(timer);
  }, [autoBidding, biddingOpen, inRound, affordable]);

  useControllerActions(bidRef, {
    back: onLeave ? { label: t('Leave Auction'), run: onLeave } : undefined,
    inspect: currentItem
      ? {
          label: t('Inspect lot'),
          run: () => {
            const anchor = document.querySelector<HTMLElement>('[data-auction-current-item]');
            const target = anchor?.matches('[data-controller-inspect]')
              ? anchor
              : anchor?.querySelector<HTMLElement>('[data-controller-inspect]');
            if (target?.dataset.controllerInspect) inspectTooltip(target.dataset.controllerInspect);
          },
        }
      : false,
    alternate: !busy
      ? {
          label: t('Skip Item'),
          run: () => {
            if (skipRef.current) controllerActivate(skipRef.current);
          },
        }
      : undefined,
  });

  return (
    <Box
      data-controller-region="auction-actions"
      sx={{
        flexGrow: 1,
        flexBasis: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        pointerEvents: 'all',
      }}
    >
      <GameFlowBinding
        flow={() => {
          const abilities = auctionAbilities.filter((entry) =>
            evalExp(entry.unlockCondition, flags ?? {}),
          );
          const canUse = (ability: (typeof abilities)[number]) =>
            !busy &&
            !!currentItem &&
            currentItem.currentPrice <= inventory.money &&
            !auction.doneBidSkill &&
            auction.bidPower >= ability.cost &&
            (!ability.resourceCost ||
              (auction.resources[ability.resourceCost.name] ?? 0) >= ability.resourceCost.amount);
          return defineGameFlow(
            z.discriminatedUnion('action', [
              z
                .object({ action: z.literal('bid'), maxPrice: z.number().finite().nonnegative() })
                .strict(),
              z.object({ action: z.literal('skip') }).strict(),
              z.object({ action: z.literal('ability'), ability: z.string() }).strict(),
            ]),
            {
              name: 'auction_turn',
              description:
                'Inspect the current lot and available abilities. Bid once with an explicit price ceiling, use one available ability, or skip the lot. Re-query after other bidders respond.',
              priority: 0,
              state: {
                busy,
                itemIndex: auction.itemIndex,
                currentLot: currentItem?.item,
                currentPrice: currentItem?.currentPrice,
                nextPrice,
                money: inventory.money,
                bidPower: auction.bidPower,
                resources: auction.resources,
                playerIn: auction.playerIn,
                lastBidder: auction.lastBidder,
                biddersRemaining: auction.characterIn.filter(Boolean).length,
              },
              options: [
                ...(currentItem ? [{ id: 'lot', kind: 'lot', name: currentItem.item.name }] : []),
                ...abilities.map((ability) => ({
                  id: ability.name,
                  kind: 'ability',
                  cost: ability.cost,
                  resourceCost: ability.resourceCost,
                  effects: ability.effects,
                  available: canUse(ability),
                })),
              ],
              optionDetails: (option) =>
                option.id === 'lot' && currentItem
                  ? { mechanics: mechanics(getFullItem(currentItem.item)) }
                  : {},
              plan: (input) => {
                if (busy)
                  throw new Error('Wait for the auction round or item selection to finish.');
                if (input.action === 'bid') {
                  if (
                    nextPrice === undefined ||
                    nextPrice > inventory.money ||
                    nextPrice > input.maxPrice
                  )
                    throw new Error('Next bid exceeds available money or maxPrice.');
                  return { summary: { action: 'bid', price: nextPrice }, commit: bid };
                }
                if (input.action === 'skip')
                  return {
                    summary: { action: 'skip' },
                    commit: () => {
                      dispatch(setPlayerBowOut());
                      playSfx('RemoveItem');
                      onBidStart();
                    },
                  };
                const ability = abilities.find((entry) => entry.name === input.ability);
                if (!ability || !canUse(ability)) throw new Error('Auction ability unavailable.');
                return {
                  summary: { action: 'ability', ability: ability.name, cost: ability.cost },
                  commit: () => {
                    dispatch(activateBidSkill({ ability, player, breakthrough }));
                    playSfx('Favour');
                  },
                };
              },
            },
          );
        }}
      />
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: 'center',
        }}
      >
        <GameTooltip
          flipped={true}
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {t(
                  'Skip the current item, allowing the other attendees to bid freely until it is sold.',
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={auctionSkip}>
            <GameButton
              ref={skipRef}
              data-controller-ignore
              disabled={busy}
              onClick={() => {
                dispatch(setPlayerBowOut());
                playSfx('RemoveItem');
                onBidStart();
              }}
              sx={{
                px: 4,
                fontSize: '150%',
                fontWeight: 100,
              }}
            >
              {t('Skip Item')}
            </GameButton>
          </TutorialWrapper>
        </GameTooltip>

        <GameTooltip
          flipped={true}
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    'Bid on the current item, gaining <num>1</num> <name>Bid Power</name> and becoming the highest bidder. If all other attendees drop out, you will win the item and gain <num>1</num> <name>Big Spender</name>.',
                  ),
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={auctionBid}>
            <GameButton
              ref={bidRef}
              keybinding="Enter"
              disabled={busy || !affordable}
              onClick={bid}
              sx={{
                px: 4,
                fontSize: '150%',
                fontWeight: 100,
                minWidth: '250px',
                whiteSpace: 'nowrap',
                '--d': '2500ms',
                '--angle': '90deg',
                '--gradX': '100%',
                '--gradY': '50%',
                '--c1': 'rgba(255,215,0, 1)',
                '--c2': 'rgba(153,101,21, 0.5)',
                border: '5px solid',
                borderImage:
                  'radial-gradient(ellipse at var(--gradX) var(--gradY), var(--c1), var(--c1) 10%, var(--c2) 40%) 30',
                '@keyframes borderRadial': {
                  '20%': {
                    '--gradX': '100%',
                    '--gradY': '100%',
                  },
                  '40%': {
                    '--gradX': '50%',
                    '--gradY': '100%',
                  },
                  '60%': {
                    '--gradX': '0%',
                    '--gradY': '50%',
                  },
                  '80%': {
                    '--gradX': '50%',
                    '--gradY': '0%',
                  },
                  '100%': {
                    '--gradX': '100%',
                    '--gradY': '50%',
                  },
                },
              }}
              style={{
                animation: busy ? undefined : 'borderRadial var(--d) linear infinite forwards',
              }}
            >
              {t('Bid ( +{amount} )', {
                amount: formatNumber(Math.floor((currentItem?.step ?? 0) * stepMult)),
              })}
            </GameButton>
          </TutorialWrapper>
        </GameTooltip>

        <GameTooltip
          flipped={true}
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {t('Keep bidding on this item without using auction abilities.')}
              </TooltipLine>
              <TooltipLine>
                {t('Stop at any time. Auto Bid ends when you win or cannot afford the next bid.')}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <GameButton
            selected={autoBidding}
            aria-pressed={autoBidding}
            disabled={!autoBidding && (busy || !affordable || currentItem?.isPlayerItem)}
            onClick={() => {
              if (autoBidding) {
                setAutoBidItem(undefined);
              } else {
                setAutoBidItem(auction.itemIndex);
                bid();
              }
            }}
            sx={{ width: '180px' }}
          >
            {autoBidding ? t('Stop Auto Bid') : t('Auto Bid')}
          </GameButton>
        </GameTooltip>
      </Box>
      <Box
        sx={{
          mt: 2,
          minHeight: '50px',
          display: 'flex',
          mx: 13,
        }}
      >
        {auctionResources.map((e) => {
          const val = auction.resources[e.name];
          if (!val) {
            return null;
          }

          return (
            <GameTooltip key={e.name} provider={() => <AuctionResourceTooltip resource={e} />}>
              <Badge
                badgeContent={
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      background: 'black',
                      color: 'white',
                      borderRadius: '50%',
                      p: 0.25,
                      marginTop: '-15px',
                      marginRight: '25px',
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                      }}
                    >
                      {val}
                    </Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              >
                <Avatar
                  sx={{
                    width: '48px',
                    height: '48px',
                    mr: '3px',
                    border: '1px outset gold',
                    background: 'rgb(50,50,50)',
                  }}
                  src={e.icon}
                />
              </Badge>
            </GameTooltip>
          );
        })}
      </Box>
      <Box
        sx={{
          mt: 1,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'Your current <name>Bid Power</name>. Can be expended to influence the other auction attendees. Currently <num>{bidPower}</num>.',
                      { bidPower: auction.bidPower },
                    ),
                  )}
                </TooltipLine>
                <TooltipLine>
                  {parseTooltipLine(t('Gain <num>1</num> per bid you make.'))}
                </TooltipLine>
                <TooltipLine>
                  {parseTooltipLine(t('Gain <num>5</num> when winning an item.'))}
                </TooltipLine>
              </Box>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={auctionCurrentPower}>
            <Box
              sx={{
                display: 'flex',
                gap: '5px',
              }}
            >
              {[...Array(20).keys()].map((e) =>
                e < auction.bidPower ? (
                  <Stars
                    key={e}
                    sx={{ color: 'gold', strokeWidth: '1px' }}
                    style={{
                      stroke: getIconStroke(theme),
                    }}
                  />
                ) : (
                  <RadioButtonUncheckedOutlined
                    key={e}
                    sx={{ color: 'darkgrey', strokeWidth: '1px' }}
                    style={{
                      stroke: getIconStroke(theme),
                    }}
                  />
                ),
              )}
            </Box>
          </TutorialWrapper>
        </GameTooltip>
      </Box>

      <TutorialWrapper elementId={auctionAbilityList}>
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          {auctionAbilities
            .filter((e) => evalExp(e.unlockCondition, flags ?? {}))
            .map((e) => (
              <AuctionAbilityComponent
                key={e.name}
                ability={e}
                disabled={busy || !currentItem || currentItem.currentPrice > inventory.money}
                onClick={() => {
                  dispatch(activateBidSkill({ ability: e, player, breakthrough }));
                  playSfx('Favour');
                }}
              />
            ))}
        </Box>
      </TutorialWrapper>
    </Box>
  );
};
