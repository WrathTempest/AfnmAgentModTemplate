import { cssVariableStyle } from '../../util/inlineStyles';
import { Avatar, Badge, Box, Typography, useTheme, SxProps, Theme } from '@mui/material';
import React, { useContext, useLayoutEffect, useRef, useCallback } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { getIconStroke } from '../../util/getIconStroke';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { Buff } from '../../types/buff';
import { CombatEntity } from '../../types/entity';
import { BuffComparer } from './BuffComparer';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { WaterDrop } from '@mui/icons-material';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { BuffIcon } from '../../components/game/BuffIcon';
import { t } from '../../util/translation';

const buffSize = 34;
const padding = 4;

interface BuffRowProps {
  dropletCount: number;
  buffs: Buff[];
  buffRef: React.MutableRefObject<HTMLElement | undefined>;
  entity: React.MutableRefObject<CombatEntity>;
}
const BUFF_APPEAR_KEYFRAME: SxProps<Theme> = {
  '@keyframes combatBuffAppear': {
    '0%': {
      transform: 'translate3d(var(--buff-x),var(--buff-y),0) scale3d(0,0,1)',
      opacity: 0,
    },
    '100%': {
      transform: 'translate3d(var(--buff-x),var(--buff-y),0) scale3d(1,1,1)',
      opacity: 1,
    },
  },
};

const BuffRow: React.FC<BuffRowProps> = ({ dropletCount, buffs, buffRef, entity }) => {
  const theme = useTheme();
  const speedMult = useContext(CombatContext).speedMult;

  const [refWidth, setRefWidth] = React.useState(0);
  const lastMeasureTime = useRef(0);

  const measureWidth = useCallback(() => {
    const now = Date.now();
    // Throttle to at most once per second (1000ms)
    if (now - lastMeasureTime.current < 1000) {
      return;
    }

    if (buffRef.current) {
      const newWidth = buffRef.current.clientWidth;
      // Only update if width actually changed to prevent unnecessary renders
      if (newWidth !== refWidth) {
        setRefWidth(newWidth);
        lastMeasureTime.current = now;
      }
    }
  }, [buffRef, refWidth]);

  useLayoutEffect(() => {
    measureWidth();
  }, [buffs.length, measureWidth]);

  const getBuffPositionStyle = (i: number) => {
    const buffRefWidth = refWidth ?? 0;
    const maxBuffsPerRow = Math.floor(buffRefWidth / (buffSize + padding));
    const x = i % maxBuffsPerRow;
    const y = Math.floor(i / maxBuffsPerRow);

    return cssVariableStyle({
      position: 'absolute',
      top: 0,
      left: 0,
      '--buff-x': `${x * (buffSize + padding)}px`,
      '--buff-y': `-${y * (buffSize + padding)}px`,
      transform: 'translate3d(var(--buff-x),var(--buff-y),0)',
      transition: `${0.5 * speedMult}s transform`,
      opacity: 0,
      animation: `${0.5 * speedMult}s combatBuffAppear forwards`,
    });
  };

  const renderBuff = (e: Buff, i: number) => {
    // Use unique ID as key to preserve animations when buffs reorder
    // Fallback to name-index for backwards compatibility
    const key = e.uniqueId ?? `${e.name}-${i}`;
    return (
      <Box key={key} sx={BUFF_APPEAR_KEYFRAME} style={getBuffPositionStyle(i)}>
        <BuffIcon
          buff={e}
          entity={entity.current}
          onClick={() => console.log(e)}
          mr="3px"
          size={buffSize}
        />
      </Box>
    );
  };

  return (
    <Box
      id="buffs"
      ref={buffRef}
      sx={{
        height: '36px',
        mb: '3px',
        position: 'relative',
        zIndex: 15,
      }}
    >
      {dropletCount > 0 && (
        <Box key={'qiDroplets'} sx={BUFF_APPEAR_KEYFRAME} style={getBuffPositionStyle(0)}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                    }}
                  >
                    <Avatar
                      sx={{
                        mr: 1,
                        border: '1px outset gold',
                        background: 'rgb(50,50,50)',
                      }}
                      style={{
                        width: `${buffSize}px`,
                        height: `${buffSize}px`,
                      }}
                    >
                      <WaterDrop
                        sx={{
                          color: 'gold',
                          strokeWidth: '1px',
                        }}
                        style={{
                          stroke: getIconStroke(theme),
                        }}
                      />
                    </Avatar>
                    <Typography
                      sx={{
                        fontSize: '200%',
                        fontWeight: 600,
                        alignSelf: 'center',
                      }}
                    >
                      {t('Qi Droplets', {}, 'stat')}
                    </Typography>
                  </Box>
                  <TooltipLine
                    sx={{
                      mt: 1,
                    }}
                  >
                    {parseTooltipLine(t('Used to activate <name>Droplet Techniques</name>.'))}
                  </TooltipLine>
                </Box>
              </GameTooltipBox>
            )}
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
                    width: '16px',
                    height: '16px',
                    border: '1px outset gold',
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: 'center',
                      fontSize: '90%',
                      lineHeight: '12px',
                      ml: '-1px',
                    }}
                  >
                    {dropletCount}
                  </Typography>
                </Box>
              }
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
              <Avatar
                sx={{
                  mr: '3px',
                  border: '1px outset gold',
                  background: 'rgb(50,50,50)',
                }}
                style={{
                  width: `${buffSize}px`,
                  height: `${buffSize}px`,
                }}
              >
                <WaterDrop
                  sx={{
                    color: 'gold',
                    strokeWidth: '1px',
                  }}
                  style={{
                    stroke: getIconStroke(theme),
                  }}
                />
              </Avatar>
            </Badge>
          </GameTooltip>
        </Box>
      )}
      {buffs.filter((e) => e.stacks > 0).map((e, i) => renderBuff(e, dropletCount > 0 ? i + 1 : i))}
    </Box>
  );
};
export const MemoBuffRow = React.memo(BuffRow, BuffComparer);
