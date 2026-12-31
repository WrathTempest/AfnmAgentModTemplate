import { cssVariableStyle } from '../../../util/inlineStyles';
import { LockOpenOutlined, LockOutlined, ChangeCircleOutlined } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { realmToName, realmToTier, realms } from '../../../types/realm';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { GameIconButton } from '../../mui/GameIconButton';
import { t } from '../../../util/translation';

export interface MasteryListProps<T> {
  masteries: T[];
  allowedMasteries: number;
  renderMastery: (mastery: T) => ReactNode;
  onOverwriteMastery: (index: number) => void;
  playSfx: (sfx: 'Hover' | 'Select' | 'Cancel') => void;
  horizontalPadding?: number;
  lockedMastery?: boolean[];
  onToggleLocked?: (index: number) => void;
}

export function MasteryList<T>({
  masteries,
  allowedMasteries,
  renderMastery,
  onOverwriteMastery,
  playSfx,
  horizontalPadding = 6,
  lockedMastery,
  onToggleLocked,
}: MasteryListProps<T>): ReactNode {
  const output: ReactNode[] = [];

  masteries.forEach((mastery, index) => {
    const locked = lockedMastery?.[index] ?? false;
    output.push(
      <Box
        key={'mastery' + index}
        sx={{
          width: "100%",
          display: "flex",
          px: horizontalPadding,
          pt: 1,
          position: "relative"
        }}>
        {renderMastery(mastery)}
        <Box
          sx={{
            position: 'absolute',
            right: 0,
            top: 0,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Overwrite mastery')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <GameIconButton
              onClick={() => onOverwriteMastery(index)}
              onMouseEnter={() => playSfx('Hover')}
            >
              <ChangeCircleOutlined sx={{ width: '20px', height: '20px' }} />
            </GameIconButton>
          </GameTooltip>
        </Box>
        {onToggleLocked && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: '100%',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {locked ? t('Unlock mastery') : t('Lock mastery to preserve it on next reroll')}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameIconButton
                onClick={() => {
                  playSfx(locked ? 'Cancel' : 'Select');
                  onToggleLocked(index);
                }}
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  color: 'var(--afnm-masterylist-11-0)',
                  opacity: 'var(--afnm-masterylist-11-1)',
                }}
                style={cssVariableStyle({
                  '--afnm-masterylist-11-0': locked ? 'goldenrod' : undefined,
                  '--afnm-masterylist-11-1': locked ? 1 : 0.5,
                })}
              >
                {locked ? (
                  <LockOutlined sx={{ width: '20px', height: '20px' }} />
                ) : (
                  <LockOpenOutlined sx={{ width: '20px', height: '20px' }} />
                )}
              </GameIconButton>
            </GameTooltip>
          </Box>
        )}
      </Box>,
    );
  });

  for (let i = masteries.length; i < allowedMasteries; i++) {
    output.push(
      <Box
        key={'locked' + i}
        sx={{
          mt: 2,
          mx: 6,
          p: 1,
          px: 6,
          display: "flex",
          justifyContent: "center",
          background: 'rgba(0,0,0,0.1)'
        }}>
        <LockOpenOutlined sx={{ opacity: 0.5 }} />
      </Box>,
    );
  }

  const nextRealm = realms[allowedMasteries + 1];
  if (!nextRealm) return <>{output}</>;

  output.push(
    <Box
      key="next-locked"
      sx={{
        mt: 2,
        mx: 6,
        py: 1,
        display: "flex",
        justifyContent: "center",
        background: 'rgba(0,0,0,0.1)'
      }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          width: '50px',
          height: '100%',
          opacity: 0.5
        }}>
        <LockOutlined />
      </Box>
      <Typography
        sx={{
          textAlign: "center",
          opacity: 0.5,
          flexGrow: 1
        }}>
        {t(`Locked: ${realmToTier[nextRealm]} ({value}) Realm`, {
          value: realmToName[nextRealm],
        })}
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          width: '50px',
          height: '100%',
          opacity: 0.5
        }}>
        <LockOutlined />
      </Box>
    </Box>,
  );

  return <>{output}</>;
}
