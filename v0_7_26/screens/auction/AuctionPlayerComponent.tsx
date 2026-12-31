import { Box } from '@mui/material';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useActivePlayerPosePack } from '../../components/hooks/useActivePlayerPosePack';
import { AuctionBox } from './AuctionBox';
import { t } from '../../util/translation';

interface PlayerComponentProps {
  setBoxPos: (index: number, pos: DOMRect) => void;
}

export const AuctionPlayerComponent: React.FC<PlayerComponentProps> = (props) => {
  const inBidding = useSelector((state: RootState) => state.auction.playerIn);

  const player = useSelector((state: RootState) => state.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const auction = useSelector((state: RootState) => state.auction);
  const funds = (inventory.money ?? 1) / (auction.startPlayerFunds ?? 1);
  const playerSpeech = useSelector((state: RootState) => state.auction.playerSpeech);

  const hasAuction = useSelector((state: RootState) => state.auction.auction !== undefined);
  // Expose the auction's local state (current money, normalised funds, and
  // whether the player is in the active bid) to pose-variant conditions so
  // an author can swap pose when bidding starts, when funds run low, etc.
  const auctionLocalVariables = useMemo<Record<string, number>>(
    () => ({
      money: inventory.money ?? 0,
      funds,
      inBidding: inBidding ? 1 : 0,
      startPlayerFunds: auction.startPlayerFunds ?? 0,
    }),
    [inventory.money, funds, inBidding, auction.startPlayerFunds],
  );
  const posePack = useActivePlayerPosePack(player.player, auctionLocalVariables);
  const baseImage = posePack.idle;

  if (!hasAuction) {
    return null;
  }

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
      }}
    >
      <AuctionBox
        image={baseImage}
        flipX={posePack.flipX}
        name={player.player.forename + ' ' + player.player.surname}
        allegiance={t('Nine Mountains')}
        inBidding={inBidding}
        desire={undefined}
        funds={funds}
        boxIndex={0}
        setBoxPos={props.setBoxPos}
        speech={playerSpeech}
      />
    </Box>
  );
};
