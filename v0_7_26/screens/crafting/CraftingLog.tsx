import { Box, Typography } from '@mui/material';
import { FileDownload } from '@mui/icons-material';
import { useRef, useEffect } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { stripCombatLogTags } from '../../components/tooltip/tooltipTagExpander';
import { t } from '../../util/translation';

import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';

interface CraftingLogProps {
  log: string[];
  mode: 'compact' | 'detailed';
  onClose?: () => void;
}

export const CraftingLog: React.FC<CraftingLogProps> = ({ log, mode, onClose }) => {
  const logRef = useRef<HTMLDivElement>(null);

  const handleExport = () => {
    const plainText = log
      .map((entry) => stripCombatLogTags(entry.replace(/<br\s*\/?>/gi, '\n')))
      .join('\n');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    window.myFS.writeFile(`crafting_log_${timestamp}.txt`, plainText);
  };

  const exportButton = (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <TooltipLine>{t('Export Crafting Log')}</TooltipLine>
        </GameTooltipBox>
      )}
    >
      <GameIconButton onClick={handleExport}>
        <FileDownload />
      </GameIconButton>
    </GameTooltip>
  );

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [log]);

  if (mode === 'compact') {
    return (
      <Box
        sx={{
          position: 'absolute',
          right: 20,
          top: 20,
          bottom: 180,
          width: 600,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          overflow: 'hidden',
          padding: 2,
          borderRadius: 2,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
        }}
        aria-label={t('Crafting Log')}
        aria-live="assertive"
        role="log"
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          {exportButton}
        </Box>
        <Box ref={logRef} sx={{ flexGrow: 1, minHeight: 0, overflowY: 'auto' }}>
          {log.map((entry, index) => (
            <Typography key={index}>{parseTooltipLine(entry)}</Typography>
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <GameDialog id="crafting-log" onClose={onClose} showBackdrop title={t('Crafting Log')}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pb: 0.5 }}>
        {exportButton}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: "relative"
        }}>
        <Box
          ref={logRef}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            overflowY: 'auto',
          }}
        >
          {log.map((entry, index) => (
            <Typography key={index}>{parseTooltipLine(entry)}</Typography>
          ))}
        </Box>
      </Box>
    </GameDialog>
  );
};
