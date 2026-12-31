import React from 'react';
import { Box, Checkbox, FormControlLabel, Typography, useTheme } from '@mui/material';
import { CancelOutlined, CheckCircleOutlined } from '@mui/icons-material';
import { AutoUseItem } from '../../../types/entity';
import { AutoUseImportPlan } from '../../../util/autoUseLoadoutTransfer';
import { formatRuleBlocksText, getRuleBlocks } from '../../../util/storedRuleUtils';
import { Panel, DiamondBullet, DottedLeader } from '../../../screens/pillarGrid/pillarDialogStyle';
import { glow } from '../../../screens/pillarGrid/pillarDialogTheme';
import ItemComponent from '../ItemComponent';
import { getFullItem } from '../../../util/getFullItem';
import { t } from '../../../util/translation';

interface AutoUseImportRow {
  slot: AutoUseItem;
  applied: boolean;
  status: string;
}

export interface AutoUseImportPanelProps {
  plan: AutoUseImportPlan;
  /** Animation delay passed through to the surrounding {@link Panel}. */
  delay: number;
  /** Whether the player has opted to skip auto-use items on this import. */
  optOut?: boolean;
  /** Toggle the opt-out checkbox. Omit to hide the checkbox entirely. */
  onToggleOptOut?: (next: boolean) => void;
}

/**
 * The auto-use section of a style / crafting loadout import confirmation dialog.
 * Lists every auto-use slot the file carries, with its condition summary and
 * whether it will survive the import, so the player can see what they are about
 * to get before they confirm. Shared by `StyleManager` and `ActionsLoadout` so
 * both import flows read identically.
 */
export const AutoUseImportPanel: React.FC<AutoUseImportPanelProps> = ({
  plan,
  delay,
  optOut,
  onToggleOptOut,
}) => {
  const p = useTheme().palette.pillar;

  const rows: AutoUseImportRow[] = [
    ...plan.kept.map((slot) => ({ slot, applied: true, status: t('Applied') })),
    ...plan.unresolved.map((slot) => ({
      slot,
      applied: false,
      status: t('Not available'),
    })),
    ...plan.overflow.map((slot) => ({
      slot,
      applied: false,
      status: t('No free slot'),
    })),
  ];

  if (rows.length === 0) {
    return null;
  }

  const skipped = plan.unresolved.length + plan.overflow.length;
  const showOptOut = onToggleOptOut !== undefined;

  return (
    <Panel title={t('Auto-use items')} delay={delay}>
      <Box
        sx={{
          mt: 0.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.6,
        }}
      >
        {showOptOut && (
          <FormControlLabel
            sx={{ m: 0 }}
            control={
              <Checkbox
                size="small"
                color="secondary"
                checked={!!optOut}
                onChange={(e) => onToggleOptOut?.(e.target.checked)}
              />
            }
            label={
              <Typography
                style={{
                  color: p.parchment,
                }}
                sx={{
                  fontSize: '85%',
                  opacity: 0.85,
                }}
              >
                {t('Skip auto-use items on import')}
              </Typography>
            }
          />
        )}
        {rows.map((row, index) => {
          const conditionSummary = formatRuleBlocksText(getRuleBlocks(row.slot));
          const color = row.applied ? p.jade : p.crimson;

          return (
            <Box
              key={`auto-use-import-${row.slot.item}-${index}`}
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 1,
                minWidth: 0,
              }}
            >
              <DiamondBullet color={color} />
              <Box
                sx={{
                  alignSelf: 'center',
                  flexShrink: 0,
                }}
              >
                <ItemComponent
                  item={getFullItem(row.slot.item ? { name: row.slot.item } : undefined)}
                  equipped={false}
                  size="26px"
                  showIfZero
                />
              </Box>
              <Typography
                style={{
                  color: p.parchment,
                }}
                sx={{
                  fontSize: '95%',
                  opacity: 0.85,
                  whiteSpace: 'nowrap',
                }}
              >
                {t(row.slot.item ?? '')}
              </Typography>
              <Typography
                style={{
                  color: p.parchment,
                }}
                sx={{
                  fontSize: '80%',
                  opacity: 0.55,
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {conditionSummary
                  ? t('Condition: {condition}', { condition: conditionSummary })
                  : t('Always use')}
              </Typography>
              <DottedLeader />
              <Typography
                style={{
                  color: color,
                  textShadow: glow(color, p.glowAlpha),
                }}
                sx={{
                  fontSize: '105%',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                {row.status}
              </Typography>
              {row.applied ? (
                <CheckCircleOutlined
                  sx={{
                    fontSize: '1.05rem',
                    alignSelf: 'center',
                  }}
                  style={{
                    color: p.jade,
                    filter: `drop-shadow(${glow(p.jade, p.glowAlpha)})`,
                  }}
                />
              ) : (
                <CancelOutlined
                  sx={{
                    fontSize: '1.05rem',
                    alignSelf: 'center',
                  }}
                  style={{
                    color: p.crimson,
                    filter: `drop-shadow(${glow(p.crimson, p.glowAlpha)})`,
                  }}
                />
              )}
            </Box>
          );
        })}

        {skipped > 0 && (
          <Typography
            style={{
              color: p.parchment,
            }}
            sx={{
              fontSize: '80%',
              opacity: 0.6,
              mt: 0.5,
            }}
          >
            {t('Slots marked above are skipped. Everything else imports with its conditions.')}
          </Typography>
        )}
      </Box>
    </Panel>
  );
};
