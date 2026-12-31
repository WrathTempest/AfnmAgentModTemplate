import React from 'react';
import { Avatar, Badge, Box, SxProps, Theme, Typography } from '@mui/material';
import { GameTooltip } from '../tooltip/GameTooltip';
import { BuffTooltip } from '../tooltip/BuffTooltip';
import { Buff } from '../../types/buff';
import { CombatEntity } from '../../types/entity';
import { t } from '../../util/translation';
import { BuffCategory, CATEGORY_OUTLINE_COLOUR } from '../../util/buffCategory';
import { evaluateScaling } from '../../util/evaluateScaling';

interface BuffIconAppearanceProps {
  buff: Buff;
  size?: number;
  onClick?: () => void;
  mr?: string;
  background?: string;
  avatarSx?: SxProps<Theme>;
  /**
   * When set, outlines the icon with the shared category colour (static=blue,
   * dynamic=green, affliction=red) and threads the category into the popup
   * tooltip so its avatar matches. Pass when the caller knows the category so
   * every surface stays consistent with the compact bar / expanded panel.
   */
  category?: BuffCategory;
}

type BuffIconProps = BuffIconAppearanceProps &
  (
    | { entity: CombatEntity | (() => CombatEntity); tooltip?: never }
    | { tooltip: () => React.ReactNode; entity?: never }
  );

export const BuffIcon: React.FC<BuffIconProps> = (props) => {
  const { buff, size = 36, onClick, mr, background, avatarSx, category } = props;
  const hasGuardianHp =
    buff.guardianIntercept && buff.guardianMaxHp !== undefined && buff.guardianMaxHp > 0;
  const guardianHpPercent = hasGuardianHp
    ? ((buff.guardianHp ?? 0) / buff.guardianMaxHp!) * 100
    : 0;

  // Category outline (2px, shared colour map). Layered behind the caller's
  // avatarSx so the caller can still override (e.g. the corruption badge in
  // VictoryDialog keeps its purple border).
  const categorySx = category
    ? { border: `2px solid ${CATEGORY_OUTLINE_COLOUR[category]}` }
    : undefined;

  // Resolve the badge number. Default is the buff's `stacks`; a buff that
  // doesn't really stack (canStack: false) but tracks a more meaningful live
  // value in `internalState` can opt in via `iconBadgeValue` to surface that
  // instead, so the player can read e.g. Prismatic Chain's length without
  // opening the tooltip (issue #8257).
  const badgeNumber = (() => {
    if (!buff.iconBadgeValue) {
      return buff.stacks;
    }
    const scope: Record<string, number> = {
      stacks: buff.stacks,
      ...(buff.internalState ?? {}),
    };
    return evaluateScaling(buff.iconBadgeValue, scope, 1);
  })();

  return (
    <GameTooltip
      provider={() =>
        props.tooltip ? (
          props.tooltip()
        ) : (
          <BuffTooltip
            buff={buff}
            entity={typeof props.entity === 'function' ? props.entity() : props.entity}
            category={category}
          />
        )
      }
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Badge
          badgeContent={
            <Box
              sx={{
                background: 'black',
                color: 'white',
                borderRadius: '50%',
                p: 0.25,
                marginTop: '-15px',
                marginRight: '20px',
                minWidth: '16px',
                height: '16px',
                border: '1px outset gold',
              }}
            >
              <Typography
                role="status"
                aria-label={t('{stacks} [[{stacks} | 1 : stack | stacks]] of {name}', {
                  stacks: badgeNumber,
                  name: t(buff.displayName ?? buff.name),
                })}
                sx={{
                  textAlign: 'center',
                  fontSize: '90%',
                  lineHeight: '12px',
                  ml: '-1px',
                }}
              >
                {badgeNumber}
              </Typography>
            </Box>
          }
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Box
            style={{
              width: `${size}px`,
              height: `${size}px`,
            }}
            sx={{
              position: 'relative',
            }}
          >
            <Avatar
              role={onClick ? 'button' : 'img'}
              tabIndex={onClick ? 0 : undefined}
              aria-label={t(buff.displayName ?? buff.name)}
              onClick={onClick}
              sx={{
                border: '1px outset gold',
                ...categorySx,
                ...avatarSx,
              }}
              src={buff.icon}
              style={{
                width: `${size}px`,
                height: `${size}px`,
                background: background ?? buff.colour ?? 'rgb(50,50,50)',
                marginRight: mr,
              }}
            />
            {hasGuardianHp && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <Box
                  style={{
                    height: `${100 - guardianHpPercent}%`,
                  }}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.6)',
                    transition: 'height 0.3s ease-out',
                  }}
                />
              </Box>
            )}
          </Box>
        </Badge>
      </Box>
    </GameTooltip>
  );
};
