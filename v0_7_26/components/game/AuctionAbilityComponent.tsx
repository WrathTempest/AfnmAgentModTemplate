import { cssVariableStyle } from '../../util/inlineStyles';
import { Stars } from '@mui/icons-material';
import { Avatar, Box, Typography, useTheme } from '@mui/material';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { auctionResourceMap } from '../../data/auction/auctionResources';
import type { RootState } from '../../store';
import { AuctionAbility } from '../../types/auction';
import { AuctionAbilityTooltip } from '../tooltip/AuctionAbilityTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import { t } from '../../util/translation';
import { getIconStroke } from '../../util/getIconStroke';

interface AuctionAbilityComponentProps {
  ability: AuctionAbility;
  disabled: boolean;
  onClick?: () => void;
  onInspect?: () => void;
}
export const AuctionAbilityComponent: React.FC<AuctionAbilityComponentProps> = (props) => {
  const theme = useTheme();
  const [justClicked, setJustClicked] = useState<boolean>(false);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const hasBidPower = useSelector(
    (state: RootState) =>
      !state.auction.doneBidSkill &&
      state.auction.bidPower >= props.ability.cost &&
      state.auction.playerIn &&
      state.auction.characterIn.filter((e) => e).length > 0 &&
      state.auction.itemIndex < state.auction.auction!.items.length &&
      (!props.ability.resourceCost ||
        (state.auction.resources[props.ability.resourceCost.name] ?? 0) >=
          props.ability.resourceCost.amount),
  );
  const canUse = hasBidPower && !props.disabled && props.onClick;
  const interactive = Boolean(props.onInspect || canUse);

  return (
    <GameTooltip
      provider={() => (
        <AuctionAbilityTooltip
          ability={props.ability}
          player={player}
          breakthrough={breakthrough}
        />
      )}
    >
      <Box
        role="button"
        aria-label={t(props.ability.name)}
        aria-disabled={!interactive}
        tabIndex={0}
        onClick={() => {
          if (props.onInspect) {
            props.onInspect();
          } else if (canUse) {
            props.onClick?.();
            setJustClicked(true);
            setTimeout(() => {
              setJustClicked(false);
            }, 250);
          }
        }}
        style={cssVariableStyle({
          '--afnm-auctionabilitycomponent-2-0':
            interactive ? '5px outset goldenrod' : '5px outset gold',
          cursor: interactive ? 'pointer' : undefined,
          background: `radial-gradient(${props.ability.resourceCost ? auctionResourceMap[props.ability.resourceCost.name].colour : 'gold'} 50%, black)`,
        })}
        sx={{
          width: '75px',
          height: '75px',
          ml: 1,
          mt: 1,
          position: 'relative',
          borderRadius: '5px',
          border: '5px outset gold',

          '&:hover': {
            border: 'var(--afnm-auctionabilitycomponent-2-0)',
          },
        }}
      >
        {justClicked && (
          <Box
            component="img"
            src={props.ability.icon}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              animation: 'clickGrow 0.25s linear',

              '@keyframes clickGrow': {
                '0%': {
                  transform: 'scale3d(1,1,1)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'scale3d(1.5,1.5,1)',
                  opacity: 0,
                },
              },
            }}
          />
        )}

        <Box
          component="img"
          src={props.ability.icon}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            pointerEvents: 'none',
          }}
        />

        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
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
              px: '5px',
              background: 'rgba(0,0,0,0.3)',
            }}
          >
            {props.ability.resourceCost && (
              <>
                <Typography
                  sx={{
                    color: 'white',
                    lineHeight: '20px',
                    mb: '-2px',
                    mr: '2px',
                    fontSize: '105%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {props.ability.resourceCost.amount}
                </Typography>
                <Avatar
                  src={auctionResourceMap[props.ability.resourceCost.name].icon}
                  sx={{ width: '15px', height: '15px' }}
                />
              </>
            )}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                color: 'white',
                lineHeight: '20px',
                mb: '-2px',
                mr: '2px',
                fontSize: '105%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {props.ability.cost}
            </Typography>
            <Stars
              sx={{
                color: 'gold',
                strokeWidth: '1px',
                width: '15px',
                height: '15px',
                mr: '-5px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
        </Box>

        {props.onClick && (
          <Box
            style={cssVariableStyle({
              '--afnm-auctionabilitycomponent-13-0':
                canUse === false ? 'rgba(0,0,0,0.4)' : undefined,
              '--afnm-auctionabilitycomponent-13-1': canUse ? 'rgba(0,0,0,0.1)' : undefined,
            })}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'var(--afnm-auctionabilitycomponent-13-0)',

              '&:hover': {
                background: 'var(--afnm-auctionabilitycomponent-13-1)',
              },
            }}
          />
        )}
      </Box>
    </GameTooltip>
  );
};
