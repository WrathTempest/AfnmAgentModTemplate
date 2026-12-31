import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import BackgroundImage from '../components/mui/BackgroundImage';
import type { AppDispatch, RootState } from '../store';
import background from '../assets/screens/auction/background.png';
import { AuctionItemSelectionDialog } from './auction/AuctionItemSelectionDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { doneAuction } from '../data/flags/auctionFlags';
import { auctionResourceMap } from '../data/auction/auctionResources';
import {
  advanceAuctionItem,
  characterBid,
  gainBidPower,
  initAuctionItem,
  playerWinItem,
  removeAuctionCharacterFunds,
  playerItemSold,
  clearPlayerSellSelection,
} from '../store/slices/auctionSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { addItem, addRecipe, removeMoney } from '../store/slices/inventorySlice';
import { addCraftingTechnique, addTechnique, learnManual } from '../store/slices/playerSlice';
import { getFullItem } from '../util/getFullItem';
import { registerAnimationProperties } from '../util/hasRegisteredCss';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { getItemDesire } from '../util/getItemDesire';
import { CharacterComponent } from './auction/CharacterComponent';
import { AuctionPlayerComponent } from './auction/AuctionPlayerComponent';
import { LastBidderIndicator } from './auction/LastBidderIndicator';
import { CurrentItemDisplay } from './auction/CurrentItemDisplay';
import { UpcomingItemsSidebar } from './auction/UpcomingItemsSidebar';
import { BidControls } from './auction/BidControls';
import { AuctionCompleteDialog } from './auction/AuctionCompleteDialog';
import { LeavePromptDialog } from './auction/LeavePromptDialog';
import { useControllerActions } from '../components/controller/useControllerActions';

interface BoxPositions {
  playerBox: DOMRect | undefined;
  characterBoxes: (DOMRect | undefined)[];
}

export const AuctionScreen: React.FC = () => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();

  const player = useSelector((state: RootState) => state.player.player);
  const auction = useSelector((state: RootState) => state.auction);

  const { flags } = useGameFlags();

  useEffect(() => {
    dispatch(setFlag({ flag: doneAuction, value: 1 }));
  }, []);

  useDiscordPresence(t('In auction'));

  const currentItem = auction.auction?.items[auction.itemIndex];

  const [inRound, setInRound] = useState<boolean>(false);
  const [soldTo, setSoldTo] = useState<string | undefined>(undefined);
  const [leavePrompt, setLeavePrompt] = useState<boolean>(false);
  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerActions(controllerRef, {
    back: { label: t('Leave Auction'), run: () => setLeavePrompt(true) },
  });
  const [showItemSelection, setShowItemSelection] = useState<boolean>(false);

  const [boxPositions, setBoxPositions] = useState<BoxPositions>({
    playerBox: undefined,
    characterBoxes: [],
  });
  const boxPosRef = useRef<BoxPositions>(boxPositions);
  boxPosRef.current = boxPositions;
  const setBoxPos = useCallback((index: number, pos: DOMRect) => {
    const newPos = { ...boxPosRef.current };

    if (index === 0) {
      newPos.playerBox = pos;
    } else {
      while (newPos.characterBoxes.length < index - 1) {
        newPos.characterBoxes.push(undefined);
      }

      newPos.characterBoxes[index - 1] = pos;
    }

    if (JSON.stringify(boxPosRef.current) !== JSON.stringify(newPos)) {
      setBoxPositions(newPos);
    }
  }, []);

  useEffect(() => {
    if (!auction.playerIn && auction.characterIn.filter((e) => e).length > 1) {
      setTimeout(() => {
        dispatch(characterBid());
        playSfx('SelectItem');
      }, 10);
    }
  }, [auction.playerIn, currentItem?.currentPrice]);

  useEffect(() => {
    setInRound(false);
  }, [auction.itemIndex]);

  useEffect(() => {
    setShowItemSelection(auction.needsPlayerSellSelection && !!flags.auctionSellingUnlocked);
  }, [auction.needsPlayerSellSelection, flags.auctionSellingUnlocked]);

  // If selling is not unlocked but selection is needed, automatically skip
  useEffect(() => {
    if (auction.needsPlayerSellSelection && !flags.auctionSellingUnlocked) {
      dispatch(clearPlayerSellSelection());
      dispatch(initAuctionItem());
    }
  }, [auction.needsPlayerSellSelection, flags.auctionSellingUnlocked]);

  useEffect(() => {
    registerAnimationProperties();
  }, []);

  useEffect(() => {
    if (!currentItem || !auction.characterIn.length) {
      return;
    }

    const remainingIn = auction.characterIn.filter((e) => e);
    if (auction.playerIn) {
      if (remainingIn.length === 0) {
        setSoldTo(
          t('{forename} {surname} of the Nine Mountains', {
            forename: player.forename,
            surname: player.surname,
          }),
        );
        setInRound(true);
        dispatch(playerWinItem(currentItem));
        dispatch(removeMoney(currentItem.currentPrice));

        // Auto-learn learnable items instead of adding to inventory to prevent
        // duplicates when an item the player already possesses (but hasn't learned)
        // reappears on the auction block.
        const fullItem = getFullItem(currentItem.item);
        if (fullItem?.kind === 'recipe') {
          dispatch(addRecipe(fullItem.name));
        } else if (fullItem?.kind === 'action') {
          dispatch(addCraftingTechnique(fullItem.technique));
        } else if (fullItem?.kind === 'technique' && fullItem.subKind === 'technique') {
          dispatch(addTechnique({ name: fullItem.technique }));
        } else if (fullItem?.kind === 'manual') {
          dispatch(learnManual(fullItem));
        } else {
          // Carry every `ItemDesc` field through. `stacks` is pinned to the
          // auction snapshot, `enchantment` overrides the resolved desc so a
          // custom roll is honoured, and the rest (harmonyAugment, dropQuality,
          // hiddenPotential) are copied from the current item so a sublime or
          // drop-tuned stack keeps its identity on the way into the inventory.
          const { item } = currentItem;
          dispatch(
            addItem({
              ...item,
              stacks: item.stacks!,
              enchantment: item.enchantment,
            }),
          );
        }
        dispatch(gainBidPower(5));
        playSfx('BuySell');
        setTimeout(() => {
          dispatch(advanceAuctionItem());
          if (auction.itemIndex < auction.auction!.items.length - 1) {
            dispatch(initAuctionItem());
          }

          setSoldTo(undefined);
          setInRound(false);
        }, 2000);
      }
    } else if (remainingIn.length <= 1) {
      let lastBidder = auction.lastBidder;

      if (lastBidder < 0) {
        for (let i = 0; i < auction.characterIn.length; i++) {
          if (auction.characterIn[i]) {
            lastBidder = i + 1;
            break;
          }
        }
      }

      if (lastBidder === 0) {
        setSoldTo(t('You'));
      } else {
        const soldToCharacterDef = auction.auction!.characters[lastBidder - 1];
        // Prefer displayName so generated sect disciples (whose `name` is an
        // internal `generatedSectDisciple:<id>`) render with their readable name.
        const characterName = t(
          soldToCharacterDef.character.displayName ?? soldToCharacterDef.character.name,
        );
        setSoldTo(
          soldToCharacterDef.character.allegiance
            ? t('{name} of the {allegiance}', {
                name: characterName,
                allegiance: t(soldToCharacterDef.character.allegiance),
              })
            : characterName,
        );
      }

      setInRound(true);
      playSfx('BuySell');
      setTimeout(() => {
        if (lastBidder > 0) {
          dispatch(
            removeAuctionCharacterFunds({
              index: lastBidder - 1,
              funds: currentItem.currentPrice,
            }),
          );
        }

        if (currentItem.isPlayerItem) {
          dispatch(playerItemSold(currentItem));
        }

        dispatch(advanceAuctionItem());
        if (auction.itemIndex < auction.auction!.items.length - 1) {
          dispatch(initAuctionItem());
        }
        setSoldTo(undefined);
        setInRound(false);
      }, 500);
    }
  }, [auction.characterIn, auction.playerIn]);

  let stepMult = 1;
  for (const resource of Object.entries(auction.resources)) {
    if (resource[1] < 1) {
      continue;
    }

    const resDef = auctionResourceMap[resource[0]];

    if (resDef.bidMult !== undefined) {
      stepMult *= resDef.bidMult;
    }
  }

  if (!auction.auction) {
    return (
      <Box
        sx={{
          position: 'relative',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <BackgroundImage image={background} screenEffect="dust" />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            flexGrow: 1,
          }}
        >
          <Typography
            sx={{
              color: 'gold',
              fontSize: '300%',
              fontWeight: 600,
              mb: 2,
              textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            }}
          >
            {t('Preparing Auction...')}
          </Typography>
          <Box
            sx={{
              width: '60px',
              height: '60px',
              border: '6px solid rgba(255, 215, 0, 0.3)',
              borderTop: '6px solid gold',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' },
              },
            }}
          />
        </Box>
      </Box>
    );
  }

  let markedDesire = false;
  return (
    <Box
      ref={controllerRef}
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect="dust" />

      <Box
        sx={{
          display: 'flex',
          mt: 20,
          gap: '10px',
          mx: '10px',
        }}
      >
        {auction.auction?.characters.map((e, i) => {
          if (i < 3) {
            const desire = currentItem ? getItemDesire(e, currentItem) : 0;
            let doMark = false;
            if (desire > 0 && !markedDesire) {
              doMark = true;
              markedDesire = true;
            }
            return (
              <CharacterComponent key={i} index={i} setBoxPos={setBoxPos} markDesire={doMark} />
            );
          }
        })}
        <AuctionPlayerComponent setBoxPos={setBoxPos} />
        {auction.auction?.characters.map((e, i) => {
          if (i >= 3) {
            const desire = currentItem ? getItemDesire(e, currentItem) : 0;
            let doMark = false;
            if (desire > 0 && !markedDesire) {
              doMark = true;
              markedDesire = true;
            }
            return (
              <CharacterComponent key={i} index={i} setBoxPos={setBoxPos} markDesire={doMark} />
            );
          }
        })}
      </Box>

      <LastBidderIndicator boxPositions={boxPositions} />

      <Box
        style={{
          opacity: auction.needsPlayerSellSelection ? 0 : 1,
        }}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          flexGrow: 1,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <UpcomingItemsSidebar onLeave={() => setLeavePrompt(true)} />

        <CurrentItemDisplay boxPositions={boxPositions} soldTo={soldTo} />

        <BidControls
          onLeave={() => setLeavePrompt(true)}
          leavePrompt={leavePrompt}
          inRound={inRound}
          soldTo={soldTo}
          stepMult={stepMult}
          onBidStart={() => setInRound(true)}
          onBidComplete={() => setInRound(false)}
        />
      </Box>

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>

      <AuctionCompleteDialog />

      {showItemSelection && (
        <AuctionItemSelectionDialog onClose={() => setShowItemSelection(false)} />
      )}

      {leavePrompt && <LeavePromptDialog onClose={() => setLeavePrompt(false)} />}
    </Box>
  );
};
