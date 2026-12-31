import React from 'react';
import { Box, Typography, SvgIcon } from '@mui/material';
import { Favorite, Bolt, Shield, Security, GpsFixed, AutoAwesome } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t, tr } from '../../util/translation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import type { FigmentUpgrades } from '../../types/breakthrough';
import { combatStatToName, Translatable } from '../../types';

interface Chip {
  key: keyof FigmentUpgrades;
  label: string;
  isPercent: boolean;
  tooltip: Translatable;
  icon: typeof SvgIcon;
}

const CHIPS: Chip[] = [
  {
    key: 'hp',
    label: combatStatToName.maxhp,
    isPercent: true,
    tooltip: tr('{stat} bonus.', { stat: combatStatToName.maxhp }, 'lifeScreen'),
    icon: Favorite,
  },
  {
    key: 'power',
    label: combatStatToName.power,
    isPercent: true,
    tooltip: tr('{stat} bonus.', { stat: combatStatToName.power }, 'lifeScreen'),
    icon: Bolt,
  },
  {
    key: 'protection',
    label: combatStatToName.protection,
    isPercent: false,
    tooltip: tr('{stat} bonus.', { stat: combatStatToName.protection }, 'lifeScreen'),
    icon: Shield,
  },
  {
    key: 'barrierMit',
    label: combatStatToName.barrierMitigation,
    isPercent: true,
    tooltip: tr('{stat} bonus.', { stat: combatStatToName.barrierMitigation }, 'lifeScreen'),
    icon: Security,
  },
  {
    key: 'critMult',
    label: combatStatToName.critmultiplier,
    isPercent: true,
    tooltip: tr('{stat} bonus.', { stat: combatStatToName.critmultiplier }, 'lifeScreen'),
    icon: GpsFixed,
  },
  {
    key: 'enhancement',
    label: 'Technique Enhancement',
    isPercent: false,
    tooltip: 'Enhancement bonus on every figment technique.',
    icon: AutoAwesome,
  },
];

/**
 * A small row of chips showing the global figment upgrade pool earned from
 * incursion victories. Renders nothing when no upgrades have been earned yet.
 */
export const FigmentUpgradesDisplay: React.FC = () => {
  const upgrades = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.figmentUpgrades,
  );

  const anyNonzero =
    upgrades &&
    upgrades.hp +
      upgrades.power +
      upgrades.protection +
      upgrades.barrierMit +
      upgrades.critMult +
      upgrades.enhancement >
      0;

  if (!anyNonzero) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.75,
        flexWrap: 'wrap',
        justifyContent: 'center',
        mt: 0.5,
      }}
    >
      {CHIPS.map((chip) => {
        const value = upgrades?.[chip.key] ?? 0;
        if (value <= 0) return null;
        const Icon = chip.icon;
        return (
          <GameTooltip
            key={chip.key}
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '115%',
                    fontFamily: 'fancyFont',
                    color: '#f3e3b8',
                  }}
                >
                  {t(chip.label)}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '105%',
                  }}
                >
                  {parseTooltipLine(t(chip.tooltip))}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1.1,
                py: 0.25,
                borderRadius: '999px',
                border: '1px solid rgba(220, 180, 100, 0.55)',
                background: 'rgba(20, 14, 28, 0.65)',
                color: '#f3e3b8',
                fontFamily: 'fancyFont',
                fontSize: '90%',
                letterSpacing: '1.5px',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon sx={{ fontSize: '1rem', color: '#e8d4a0' }} />+{value}
              {chip.isPercent ? '%' : ''}
            </Box>
          </GameTooltip>
        );
      })}
    </Box>
  );
};
