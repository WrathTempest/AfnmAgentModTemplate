import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { itemKindToName } from '../../types/item';
import { t } from '../../util/translation';
import creationCorner from './creationCorner.svg';
import { StatBirthBackground } from '../../data/statBirthBackgrounds';
import { Background, StartingTreasure } from '../../types/background';
import type { PlayerEntity } from '../../types/entity';
import { substituteTextVariables } from '../../util/substituteTextVariables';

interface NewGameSelectionSummaryProps {
  step: number;
  birth: StatBirthBackground;
  background: Background | undefined;
  treasure: StartingTreasure | undefined;
  player: PlayerEntity;
}

export const NewGameSelectionSummary = ({
  step,
  birth,
  background,
  treasure,
  player,
}: NewGameSelectionSummaryProps) => {
  const selection = step === 0 ? birth : step === 1 ? background : treasure;
  return (
    <Box
      aria-live="polite"
      sx={{
        display: 'flex',
        gap: 2,
        mt: 1,
        alignItems: 'stretch',
        flexShrink: 0,
        height: '150px',
        maxHeight: '32%',
        minHeight: 0,
        overflow: 'hidden',
        borderRadius: 1,
        border: '1px solid #796346',
        background: 'var(--creation-material), linear-gradient(120deg, #1c2022, #0f1417)',
        padding: '18px',
        boxShadow: 'inset 0 1px #c5ae6814',
        outline: '1px solid #a47a3e22',
        outlineOffset: '-4px',
        position: 'relative',
        '& > span': {
          alignSelf: 'center',
          maxHeight: '100%',
        },
        '&::before': {
          content: "''",
          position: 'absolute',
          width: '24px',
          height: '24px',
          background: 'var(--afnm-ring-newgameselectionsummary-0-0)',
          pointerEvents: 'none',
          top: '0',
          left: '0',
        },
        '&::after': {
          content: "''",
          position: 'absolute',
          width: '24px',
          height: '24px',
          background: 'var(--afnm-ring-newgameselectionsummary-0-1)',
          pointerEvents: 'none',
          bottom: '0',
          right: '0',
          transform: 'rotate(180deg)',
        },
      }}
      style={cssVariableStyle({
        '--afnm-ring-newgameselectionsummary-0-0': `url("${creationCorner}") no-repeat`,
        '--afnm-ring-newgameselectionsummary-0-1': `url("${creationCorner}") no-repeat`,
      })}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, minHeight: 0 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 2,
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: '1.6em',
              fontWeight: 400,
              minWidth: 0,
              lineHeight: 1.2,
              color: '#f3d487',
            }}
          >
            {selection ? t(selection.name) : '???'}
          </Typography>
          {step === 2 && treasure && (
            <Typography
              sx={{
                fontSize: '85%',
                color: 'var(--creation-gold)',
                flexShrink: 0,
                textAlign: 'right',
              }}
            >
              {treasure.items.length === 1
                ? t(itemKindToName[treasure.items[0].kind])
                : t('{count} [[{count} | 1 : treasure | treasures]]', {
                    count: treasure.items.length,
                  })}
            </Typography>
          )}
        </Box>
        <Typography
          component="div"
          key={`${step}-${selection?.name ?? 'unselected'}`}
          sx={{
            fontSize: '90%',
            lineHeight: 1.5,
            mt: 0.5,
            color: 'var(--creation-muted)',
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
            scrollbarColor: '#9a7c43 transparent',
            pr: 1,
          }}
        >
          {step === 2 && treasure && treasure.items.length > 1 && (
            <Box component="span" sx={{ display: 'block', mb: 0.5, color: 'var(--creation-gold)' }}>
              {treasure.items.map((item) => `${t(item.name)} ×${item.stacks ?? 1}`).join(', ')}
            </Box>
          )}
          {selection ? substituteTextVariables(t(selection.description), player, {}) : ''}
        </Typography>
      </Box>
    </Box>
  );
};
