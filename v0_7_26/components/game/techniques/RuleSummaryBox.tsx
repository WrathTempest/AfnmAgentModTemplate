import React from 'react';
import { Box, Typography } from '@mui/material';
import { RuleBlocks } from '../../../types/entity';
import { formatRuleBlocksText } from '../../../util/storedRuleUtils';
import { t } from '../../../util/translation';
import type { Translatable } from '../../../types/translatable';

interface RuleSummaryBoxProps {
  /** The rule to summarise. */
  value: RuleBlocks;
  /** Optional display labels for buff keys, matching the condition picker. */
  conditionDisplayNames?: Record<string, Translatable>;
}

/**
 * Shows the full combined rule as a single readable sentence, matching the text shown in tooltips.
 * Used in the rule-editor dialogs so the player can read back the whole rule they have built.
 */
export const RuleSummaryBox: React.FC<RuleSummaryBoxProps> = ({
  value,
  conditionDisplayNames,
}) => {
  const summary = formatRuleBlocksText(value, conditionDisplayNames);

  return (
    <Box
      sx={{
        background: 'rgba(0, 0, 0, 0.15)',
        border: '1px solid rgba(0, 0, 0, 0.2)',
        borderRadius: '4px',
        px: 1.5,
        py: 1,
      }}
    >
      <Typography
        sx={{
          fontSize: '80%',
          fontWeight: 600,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'rgba(212, 175, 55, 0.7)',
          mb: 0.5,
        }}
      >
        {t('Combined rule')}
      </Typography>
      <Typography sx={{ fontSize: '80%', color: '#f0e0b8', lineHeight: 1.5 }}>
        {summary || t('No conditions set')}
      </Typography>
    </Box>
  );
};
