import { useState } from 'react';
import { Box } from '@mui/material';
import { CheckCircleOutlined } from '@mui/icons-material';
import { GameButton } from '../../../components/mui/GameButton';
import { buttonSelectedStyles } from '../../../components/mui/buttonSelectedStyles';
import { ButtonShineGlow } from '../../../components/mui/ButtonShineGlow';
import { GameDialog } from '../../../components/game/GameDialog';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import type { PhysicalStatistic } from '../../../types/stat';
import { statToName } from '../../../types/stat';
import { t } from '../../../util/translation';
import { physicalStatToIcon } from '../../../components/game/physicalStatIcons';
import StatForgingDialogue from './StatForgingDialogue';
import { forgingControlUnit } from './bodyForgingLayout';
type Props = {
  statName: PhysicalStatistic;
  forged?: boolean;
  migration?: boolean;
} & (
  | {
      onForged: (stat: PhysicalStatistic, commit: () => void) => void;
      onSelect?: never;
      ariaLabel?: never;
    }
  | { onSelect: () => void; ariaLabel: string; onForged?: never }
);
const ForgingCircle = ({
  statName,
  forged = false,
  onForged,
  onSelect,
  ariaLabel,
  migration,
}: Props) => {
  const [open, setOpen] = useState(false);
  const playSfx = usePlaySfx();
  const StatIcon = physicalStatToIcon[statName];
  const openForging = () => {
    if (onSelect) {
      onSelect();
      return;
    }
    setOpen(true);
    playSfx('BreakthroughItemSet');
  };
  return (
    <>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            clipPath: 'polygon(9% 0,91% 0,100% 50%,91% 100%,9% 100%,0 50%)',
            background: forged ? '#f5d779' : '#ad9871',
            pointerEvents: 'none',
          },
        }}
      >
        {forged && <ButtonShineGlow shape="hex" />}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: '2px',
            clipPath: 'polygon(9% 0,91% 0,100% 50%,91% 100%,9% 100%,0 50%)',
            background: '#161914',
          }}
        />
        <GameButton
          aria-label={
            ariaLabel ?? t('{stat} forging', { stat: t(statToName[statName], {}, 'physicalStat') })
          }
          aria-pressed={forged}
          data-forging-stat={statName}
          onClick={openForging}
          disabled={forged && !onSelect}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              openForging();
            }
          }}
          sx={{
            position: 'absolute',
            inset: '4px',
            width: 'calc(100% - 8px)',
            minWidth: 0,
            height: 'calc(100% - 8px)',
            px: '7%',
            py: 0,
            border: 0,
            borderRadius: 0,
            clipPath: 'polygon(9% 0,91% 0,100% 50%,91% 100%,9% 100%,0 50%)',
            fontSize: `clamp(14px, calc(${forgingControlUnit} * 2.3), 25px)`,
            whiteSpace: 'nowrap',
            textTransform: 'none',
            ...(forged && { background: buttonSelectedStyles.background }),
            // The shared rectangular frame is replaced by the hexagonal inset below.
            '&&::after': { display: 'none' },
            '&:focus-visible': { outline: '2px solid #fff5c4', outlineOffset: 3 },
          }}
        >
          <Box
            component="span"
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: `calc(${forgingControlUnit} * 0.7)`,
              width: '100%',
              justifyContent: 'flex-start',
            }}
          >
            <StatIcon
              aria-hidden
              sx={{
                width: `calc(${forgingControlUnit} * 3.4)`,
                height: `calc(${forgingControlUnit} * 3.4)`,
                minWidth: 21,
                minHeight: 21,
                flexShrink: 0,
              }}
            />
            <Box component="span" sx={{ flexGrow: 1, textAlign: 'center' }}>
              {t(statToName[statName], {}, 'physicalStat')}
            </Box>
            <CheckCircleOutlined
              aria-hidden
              sx={{
                width: `clamp(13px, calc(${forgingControlUnit} * 2), 19px)`,
                height: `clamp(13px, calc(${forgingControlUnit} * 2), 19px)`,
                flexShrink: 0,
                opacity: forged ? 1 : 0,
                color: '#fff0ad',
              }}
            />
          </Box>
        </GameButton>
        <Box
          component="svg"
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          sx={{
            position: 'absolute',
            inset: '4px',
            width: 'calc(100% - 8px)',
            height: 'calc(100% - 8px)',
            pointerEvents: 'none',
            color: forged ? '#fff0ad' : '#c6a66b',
            opacity: 0.6,
          }}
        >
          <polygon
            points="9.5,1 90.5,1 99,50 90.5,99 9.5,99 1,50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </Box>
      </Box>
      {open && (
        <GameDialog
          id={statToName[statName]}
          onClose={() => setOpen(false)}
          closeSfx="BreakthroughItemRemove"
          showBackdrop
          removePad
          height="75vh"
          width="sm"
          title={t('{stat} Forging', { stat: t(statToName[statName], {}, 'physicalStat') })}
        >
          <StatForgingDialogue
            migration={migration}
            statName={statName}
            onForged={(commit) => {
              setOpen(false);
              onForged?.(statName, commit);
            }}
          />
        </GameDialog>
      )}
    </>
  );
};
export default ForgingCircle;
