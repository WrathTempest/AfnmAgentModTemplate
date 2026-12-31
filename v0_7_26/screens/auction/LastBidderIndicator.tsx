import { inlineDimension } from '../../util/inlineStyles';
import { Diversity2 } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';

interface BoxPositions {
  playerBox: DOMRect | undefined;
  characterBoxes: (DOMRect | undefined)[];
}

interface LastBidderIndicatorProps {
  boxPositions: BoxPositions;
}

export const LastBidderIndicator: React.FC<LastBidderIndicatorProps> = ({ boxPositions }) => {
  const theme = useTheme();
  const lastBidder = useSelector((state: RootState) => state.auction.lastBidder);

  const pos =
    lastBidder <= 0 ? boxPositions.playerBox : boxPositions.characterBoxes[lastBidder - 1];

  if (!pos) {
    return null;
  }

  return (
    <Box
      style={{
        opacity: lastBidder < 0 ? 0 : 1,
        top: pos.y + pos.height - 34,
        left: pos.x + 5,
        width: inlineDimension(pos.width),
      }}
      sx={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        transition: '500ms top, 500ms left',
      }}
    >
      <Diversity2
        sx={{
          mt: 1,
          color: 'gold',
          alignSelf: 'center',
          strokeWidth: '0.5px',
          width: '30px',
          height: '30px',
        }}
        style={{
          stroke: getIconStroke(theme),
        }}
      />
      <Typography
        sx={{
          color: 'gold',
          textAlign: 'center',
          fontSize: '150%',
          lineHeight: '25px',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {t('Highest Bidder')}
      </Typography>
    </Box>
  );
};
