import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import type { RootState } from '../../store';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';

interface BoxPositions {
  playerBox: DOMRect | undefined;
  characterBoxes: (DOMRect | undefined)[];
}

interface BidTextProps {
  boxPositions: BoxPositions;
}

export const BidText: React.FC<BidTextProps> = (props) => {
  const currentPrice = useSelector(
    (state: RootState) => state.auction.auction?.items[state.auction.itemIndex]?.currentPrice ?? 0,
  );
  const itemIndex = useSelector((state: RootState) => state.auction.itemIndex);
  const bidder = useSelector((state: RootState) => state.auction.lastBidder);

  const [displayPrice, setDisplayPrice] = useState<number>(currentPrice);
  const [animatePrice, setAnimatePrice] = useState<(number | undefined)[]>([]);
  const [lastItemIndex, setLastItemIndex] = useState<number>(itemIndex);

  const ref = useRef<HTMLElement | undefined>(undefined);

  useEffect(() => {
    if (itemIndex !== lastItemIndex) {
      setDisplayPrice(currentPrice);
      setAnimatePrice([]);
      setLastItemIndex(itemIndex);
      return;
    }

    const diff = currentPrice - displayPrice;
    setAnimatePrice((prev) => {
      const next = [...prev];
      while (next.length < bidder + 1) {
        next.push(undefined);
      }

      next[bidder] = diff;

      return next;
    });

    setTimeout(() => {
      setAnimatePrice((prev) => {
        const next = [...prev];
        while (next.length < bidder + 1) {
          next.push(undefined);
        }

        next[bidder] = undefined;

        return next;
      });
      setDisplayPrice(currentPrice);
    }, 300);
  }, [currentPrice]);

  const getTransformStart = (bidder: number) => {
    const sourceRect =
      bidder === 0 ? props.boxPositions.playerBox : props.boxPositions.characterBoxes[bidder - 1];
    if (!sourceRect) {
      return undefined;
    }

    const destBounds = ref.current?.getBoundingClientRect();
    if (!destBounds) {
      return undefined;
    }

    return `translate3d(${sourceRect.x - destBounds.x}px,${sourceRect.y + sourceRect.height * 0.5 - destBounds.y}px,0)`;
  };

  return (
    <Box
      ref={ref}
      sx={{
        position: 'relative',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{t('The current price the item will be sold for.')}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Typography
          sx={{
            color: 'gold',
            textAlign: 'center',
            fontSize: '200%',
            textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
          }}
        >
          {formatNumber(displayPrice)}
        </Typography>
      </GameTooltip>
      {animatePrice.map((e, i) => {
        if (!e) {
          return null;
        }

        return (
          <Typography
            key={'animation' + i}

            style={cssVariableStyle({
              '--afnm-bidtext-5-0': getTransformStart(i),
              '--afnm-bidtext-5-1': getTransformStart(i),
              animation: `300ms fly${i} infinite`.replaceAll(
                `@keyframes fly${i}`.slice(11),
                'afnm-bidtext-5-animation-0',
              ),
            })}
            sx={{
              color: 'gold',
              textAlign: 'center',
              fontSize: '200%',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',

              '@keyframes afnm-bidtext-5-animation-0': {
                '0%': {
                  transform: 'var(--afnm-bidtext-5-0)',
                  opacity: 0,
                },
                '10%': {
                  opacity: 1,
                },
                '30%': {
                  transform: 'var(--afnm-bidtext-5-1)',
                },
                '90%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate3d(0,0,0)',
                  opacity: 0,
                },
              },
            }}
          >
            {t('+{amount}', { amount: formatNumber(e) })}
          </Typography>
        );
      })}
    </Box>
  );
};
