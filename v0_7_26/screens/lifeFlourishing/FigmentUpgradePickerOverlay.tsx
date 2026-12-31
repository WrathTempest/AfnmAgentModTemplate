import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { z } from 'zod';
import { inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography, SvgIcon } from '@mui/material';
import {
  Favorite,
  Bolt,
  Shield,
  Security,
  GpsFixed,
  AutoAwesome,
  Public,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  applyIncursionReward,
  advancePendingFigmentUpgrade,
} from '../../store/slices/breakthroughSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t, tr } from '../../util/translation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import type { FigmentUpgrades } from '../../types/breakthrough';
import { combatStatToName, Translatable } from '../../types';

type UpgradeKind = keyof FigmentUpgrades;

interface UpgradeOption {
  kind: UpgradeKind;
  label: string;
  tooltip: Translatable;
  icon: typeof SvgIcon;
}

const UPGRADE_OPTIONS: UpgradeOption[] = [
  {
    kind: 'hp',
    label: combatStatToName.maxhp,
    tooltip: tr('+<num>{n}%</num> {stat}.', { stat: combatStatToName.maxhp }, 'lifeScreen'),
    icon: Favorite,
  },
  {
    kind: 'power',
    label: combatStatToName.power,
    tooltip: tr('+<num>{n}%</num> {stat}.', { stat: combatStatToName.power }, 'lifeScreen'),
    icon: Bolt,
  },
  {
    kind: 'protection',
    label: combatStatToName.protection,
    tooltip: tr('+<num>{n}</num> {stat}.', { stat: combatStatToName.protection }, 'lifeScreen'),
    icon: Shield,
  },
  {
    kind: 'barrierMit',
    label: combatStatToName.barrierMitigation,
    tooltip: tr(
      '+<num>{n}%</num> {stat}.',
      { stat: combatStatToName.barrierMitigation },
      'lifeScreen',
    ),
    icon: Security,
  },
  {
    kind: 'critMult',
    label: combatStatToName.critmultiplier,
    tooltip: tr(
      '+<num>{n}%</num> {stat}.',
      { stat: combatStatToName.critmultiplier },
      'lifeScreen',
    ),
    icon: GpsFixed,
  },
  {
    kind: 'enhancement',
    label: 'Technique Enhancement',
    tooltip: tr('+<num>{n}</num> enhancement on every figment technique.', {}, 'lifeScreen'),
    icon: AutoAwesome,
  },
];

const CAP_FOR_KIND = (kind: UpgradeKind): number => (kind === 'enhancement' ? Infinity : 30);

const ICON_BUTTON_SIZE = 92;
const EXPAND_BUTTON_SIZE = 128;

interface UpgradeIconProps {
  option: UpgradeOption;
  current: number;
  cap: number;
  atCap: boolean;
  upgradeAmount: number;
  onClick: () => void;
}

const UpgradeIconChoice: React.FC<UpgradeIconProps> = ({
  option,
  current,
  cap,
  atCap,
  upgradeAmount,
  onClick,
}) => {
  const Icon = option.icon;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 132 }}>
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '130%',
                fontFamily: 'fancyFont',
                color: '#f3e3b8',
              }}
            >
              {t(option.label)}
            </Typography>
            <Typography
              sx={{
                fontSize: '110%',
              }}
            >
              {parseTooltipLine(t(option.tooltip, { n: upgradeAmount }))}
            </Typography>
            {atCap ? (
              <Typography
                sx={{
                  fontSize: '100%',
                  color: '#c9a86a',
                  mt: 1,
                }}
              >
                {parseTooltipLine(t('Maxed at <num>30</num>'))}
              </Typography>
            ) : (
              <Typography
                sx={{
                  fontSize: '100%',
                  color: '#c9a86a',
                  mt: 1,
                }}
              >
                {parseTooltipLine(t('Current: <num>{cur}</num>', { cur: current }))}
              </Typography>
            )}
          </GameTooltipBox>
        )}
      >
        <Box sx={{ position: 'relative' }}>
          <GameIconButton
            disabled={atCap}
            onClick={onClick}
            fancyBorder
            sx={{
              '& .MuiSvgIcon-root': { fontSize: '2.4rem' },
            }}
            style={{
              width: inlineCssLength(inlineDimension(ICON_BUTTON_SIZE)),
              height: inlineCssLength(inlineDimension(ICON_BUTTON_SIZE)),
            }}
          >
            <Icon />
          </GameIconButton>
          <Box
            sx={{
              position: 'absolute',
              bottom: -6,
              right: -6,
              minWidth: 32,
              height: 24,
              px: 0.75,
              borderRadius: '12px',
              border: '1.5px solid rgba(220, 180, 100, 0.7)',
              background: 'rgba(15, 10, 22, 0.95)',
              fontFamily: 'fancyFont',
              fontSize: '95%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 6px rgba(0,0,0,0.6)',
              pointerEvents: 'none',
            }}
            style={{
              color: atCap ? '#8a7a4e' : '#f3e3b8',
            }}
          >
            {current}
            {cap === Infinity ? '' : `/${cap}`}
          </Box>
        </Box>
      </GameTooltip>
      <Typography
        sx={{
          mt: 1.5,
          fontFamily: 'fancyFont',
          fontSize: '95%',
          letterSpacing: '1px',
          textAlign: 'center',
          lineHeight: 1.15,
        }}
        style={{
          color: atCap ? '#7a6a44' : '#e6dab2',
        }}
      >
        {t(option.label)}
      </Typography>
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '80%',
          letterSpacing: '1px',
          textAlign: 'center',
          lineHeight: 1.15,
          opacity: 0.8,
        }}
        style={{
          color: atCap ? '#7a6a44' : '#e6dab2',
        }}
      >
        {option.kind === 'enhancement' || option.kind === 'protection'
          ? `+${upgradeAmount}`
          : `+${upgradeAmount}%`}
      </Typography>
    </Box>
  );
};

/**
 * Post-incursion reward picker. The player must choose one of: a single
 * figment-upgrade track (six choices, five of them capped at +30%) or
 * Expand World (random 5-15% expansion). The pick closes the overlay.
 */
export const FigmentUpgradePickerOverlay: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const upgrades = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.figmentUpgrades,
  );
  const pending = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.pendingFigmentUpgrade,
  );
  const queuedCount = useSelector(
    (state: RootState) =>
      state.breakthrough.lifeFlourishing?.pendingFigmentUpgradeQueue?.length ?? 0,
  );
  const upgradeAmount = pending?.upgradeAmount ?? 1;
  const baseExpansion = pending?.baseExpansion ?? 0;
  // Rewards still to pick, counting the one on screen now. > 1 only after a
  // "fight all" group victory.
  const rewardsRemaining = queuedCount + 1;

  const advance = () => dispatch(advancePendingFigmentUpgrade());

  const handlePickUpgrade = (kind: UpgradeKind, atCap: boolean) => {
    if (atCap) {
      playSfx('Cancel');
      return;
    }
    playSfx('Confirm');
    dispatch(applyIncursionReward({ kind: 'upgrade', upgrade: kind }));
    advance();
  };

  const handlePickExpand = () => {
    playSfx('Confirm');
    dispatch(applyIncursionReward({ kind: 'expand' }));
    advance();
  };

  return (
    <Box
      data-controller-modal
      data-controller-back-blocked="true"
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 200,
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(3px)',
        px: 4,
      }}
    >
      <GameFlowBinding flow={() => defineGameFlow(z.object({ reward: z.enum(['hp', 'power', 'protection', 'barrierMit', 'critMult', 'enhancement', 'expand']) }).strict(), {
        name: 'choose_incursion_reward', description: 'Choose one pending incursion reward. Applies the normal upgrade cap or world expansion and advances to the next queued reward.', priority: 0,
        state: { rewardsRemaining, upgradeAmount, baseExpansion },
        options: [...UPGRADE_OPTIONS.map(option => ({ id: option.kind, name: t(option.label), current: upgrades?.[option.kind] ?? 0, amount: upgradeAmount, capped: (upgrades?.[option.kind] ?? 0) >= CAP_FOR_KIND(option.kind) })), { id: 'expand', amount: baseExpansion }],
        plan(input) {
          if (!pending) throw new Error('No reward pending.');
          if (input.reward === 'expand') return { summary: input, commit: handlePickExpand };
          const kind = input.reward;
          if ((upgrades?.[kind] ?? 0) >= CAP_FOR_KIND(kind)) throw new Error('Upgrade capped.');
          return { summary: input, commit: () => handlePickUpgrade(kind, false) };
        },
      })} />
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '260%',
          color: '#fff5d6',
          letterSpacing: '4px',
          textShadow: '0 0 18px rgba(255, 210, 120, 0.8)',
          mb: 1,
        }}
      >
        {t('Incursion Deflected')}
      </Typography>
      <Typography
        aria-hidden={rewardsRemaining <= 1}
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '115%',
          color: '#ffd98a',
          letterSpacing: '2px',
          lineHeight: 1.5,
          minHeight: '1.5em',
          mb: 1,
          textShadow: '0 0 10px rgba(255, 200, 110, 0.6)',
          visibility: rewardsRemaining > 1 ? 'visible' : 'hidden',
        }}
      >
        {rewardsRemaining > 1 &&
          parseTooltipLine(t('<num>{n}</num> rewards remaining', { n: rewardsRemaining }))}
      </Typography>
      <Typography
        sx={{
          fontSize: '110%',
          color: '#c9a86a',
          mb: 1,
          maxWidth: 760,
          textAlign: 'center',
        }}
      >
        {t(
          'Your figment held the incursion at bay. Tear a single thread of strength from the breach and weave it into your figment, or press the boundary outward in its place.',
        )}
      </Typography>
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '115%',
          color: '#f3e3b8',
          mb: 5,
          letterSpacing: '1.5px',
          textShadow: '0 0 10px rgba(255, 210, 120, 0.55)',
        }}
      >
        {parseTooltipLine(t('World expansion: +<num>{n}%</num>', { n: baseExpansion }))}
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 4,
          maxWidth: 880,
          mb: 5,
        }}
      >
        {UPGRADE_OPTIONS.map((opt) => {
          const current = upgrades?.[opt.kind] ?? 0;
          const cap = CAP_FOR_KIND(opt.kind);
          const atCap = current >= cap;
          return (
            <UpgradeIconChoice
              key={opt.kind}
              option={opt}
              current={current}
              cap={cap}
              atCap={atCap}
              upgradeAmount={upgradeAmount}
              onClick={() => handlePickUpgrade(opt.kind, atCap)}
            />
          );
        })}
      </Box>

      {/* Divider with label */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          maxWidth: 520,
          width: '100%',
          mb: 3,
        }}
      >
        <Box
          sx={{
            alignSelf: 'center',
            flex: 1,
            height: '3px',
            maxHeight: '3px',
            background: 'linear-gradient(to right, transparent, rgba(220,180,100,0.45))',
          }}
        />
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '100%',
            color: '#c9a86a',
            letterSpacing: '3px',
            whiteSpace: 'nowrap',
          }}
        >
          {t('or instead')}
        </Typography>
        <Box
          sx={{
            alignSelf: 'center',
            flex: 1,
            height: '3px',
            maxHeight: '3px',
            background: 'linear-gradient(to left, transparent, rgba(220,180,100,0.45))',
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '130%',
                  fontFamily: 'fancyFont',
                  color: '#f3e3b8',
                }}
              >
                {t('Expand World')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '110%',
                }}
              >
                {parseTooltipLine(
                  t('Drive the firmament back: gain <num>5</num>-<num>15%</num> world expansion.'),
                )}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <GameIconButton
            onClick={handlePickExpand}
            fancyBorder
            sx={{
              '& .MuiSvgIcon-root': { fontSize: '3.4rem' },
            }}
            style={{
              width: inlineCssLength(inlineDimension(EXPAND_BUTTON_SIZE)),
              height: inlineCssLength(inlineDimension(EXPAND_BUTTON_SIZE)),
            }}
          >
            <Public />
          </GameIconButton>
        </GameTooltip>
        <Typography
          sx={{
            mt: 1.5,
            fontFamily: 'fancyFont',
            fontSize: '120%',
            color: '#fff5d6',
            letterSpacing: '2px',
          }}
        >
          {t('Expand World')}
        </Typography>
      </Box>
    </Box>
  );
};
