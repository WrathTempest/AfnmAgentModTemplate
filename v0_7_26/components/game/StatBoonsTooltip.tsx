import {
  statBoonTextSx,
  statBoonModeSx,
  statBoonSectionSx,
  statBoonRowsSx,
} from './statBoonStyles';
import { getAwakenedPath } from '../../util/getMeridianEffects';
import { AwakeningPreview } from '../../screens/cultivation/meridianOpening/AwakeningPreview';
import { Box, Typography, useTheme } from '@mui/material';
import {
  BreakthroughSliceState,
  PhysicalStatistic,
  PlayerEntity,
  statToName,
  combatStatToName,
  craftingStatToName,
} from '../../types';
import { t } from '../../util/translation';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import {
  DantianStatIcon,
  EyesStatIcon,
  FleshStatIcon,
  InsightStatIcon,
  MeridiansStatIcon,
  MusclesStatIcon,
} from './PhysicalStatGlyphs';
import { getPhysicalStatScalingRows } from '../../util/getStatIncrements';
import { getEffectivePhysicalStats } from '../../util/getEffectivePhysicalStats';
import { getThresholdBuffs } from '../../util/getThresholdBuffs';
import { getCraftingBuffTooltipString } from '../../util/getCraftingBuffTooltipString';
import { getBuffIncrementBenefits } from '../../screens/cultivation/bodyForging/getBuffIncrementBenefits';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ReferencedStatTooltips } from '../tooltip/ReferencedStatTooltips';
import { ReferencedStatTooltipTrigger } from '../tooltip/ReferencedStatTooltipTrigger';
import {
  defaultForgingThresholds,
  getForgedPathDisplayName,
  getThresholds,
} from '../../types/forgeThreshold';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';

const rewardStatNames = { ...combatStatToName, ...craftingStatToName };

interface StatBoonsTooltipProps {
  stat: PhysicalStatistic;
  breakthrough: BreakthroughSliceState;
  player: PlayerEntity;
  compare?: boolean;
  compact?: boolean;
  excludePerStatAuxiliary?: boolean;
}

export const StatBoonsComponent: React.FC<StatBoonsTooltipProps> = (props) => {
  const statIcons = {
    Eyes: EyesStatIcon,
    Meridians: MeridiansStatIcon,
    Dantian: DantianStatIcon,
    Muscles: MusclesStatIcon,
    Insight: InsightStatIcon,
    Flesh: FleshStatIcon,
  };

  const StatIcon = statIcons[statToName[props.stat ?? 'eyes']];

  const { minorEffects, majorBuffs } = getThresholdBuffs(props.stat, 0, 0);
  const combat = majorBuffs.combat.buff.forgingTooltip ?? '';
  const craftingTooltip =
    majorBuffs.crafting.buff.forgingTooltip ??
    getCraftingBuffTooltipString(majorBuffs.crafting.buff);
  const crafting = t(craftingTooltip) === t(combat) ? '' : craftingTooltip;
  const renderForgingEffect = (effect: typeof combat, mode: 'combat' | 'crafting') => {
    const description = t(effect);
    const text = <Typography sx={statBoonTextSx}>{parseTooltipLine(description)}</Typography>;

    if (!props.compact) return text;
    return (
      <ReferencedStatTooltipTrigger
        combat={mode === 'combat' ? [effect] : []}
        crafting={mode === 'crafting' ? [effect] : []}
      >
        {text}
      </ReferencedStatTooltipTrigger>
    );
  };

  const effectiveValue = getEffectivePhysicalStats(props.player.physicalStats, props.breakthrough)[
    props.stat
  ];
  const definition = forgedStats[props.stat];
  const thresholds = definition.thresholds ?? defaultForgingThresholds;
  const isForged = Boolean(props.breakthrough.bodyForging?.forging?.forgedStats[props.stat]);
  const heading = (focused: boolean) => {
    const threshold = focused ? thresholds.major.at : thresholds.minor.at;
    const tiers = getThresholds(effectiveValue, thresholds);
    const multiplier = isForged ? (focused ? tiers.currentMajor : tiers.currentMinor) + 1 : 0;
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          mb: props.compact ? 1 : 0.5,
        }}
      >
        <Typography
          sx={{
            fontSize: '105%',
            fontWeight: 600,
            color: isForged && effectiveValue >= threshold ? 'gold' : 'text.secondary',
          }}
        >
          {t(getForgedPathDisplayName(definition.base, threshold, thresholds))}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            fontSize: '100%',
            color: isForged && effectiveValue >= threshold ? 'success.light' : 'text.secondary',
          }}
        >
          {t('Unlocked at {value}', { value: threshold })}
          <StatIcon sx={{ width: 24, height: 24, flexShrink: 0 }} />
          {multiplier > 1 && t('×{multiplier}', { multiplier })}
        </Box>
      </Box>
    );
  };
  const minorRewards =
    minorEffects.combat.stat === minorEffects.crafting.stat
      ? [minorEffects.combat]
      : [minorEffects.combat, minorEffects.crafting];

  const excludeReferences = props.excludePerStatAuxiliary
    ? getPhysicalStatScalingRows(
        props.stat,
        {
          baseStats: props.player.physicalStats,
          effectiveStats: getEffectivePhysicalStats(props.player.physicalStats, props.breakthrough),
          forgedStats: props.breakthrough.bodyForging?.forging?.forgedStats,
        },
        props.compare,
      )
    : [];
  const awakenedPath = getAwakenedPath(props.breakthrough, props.stat);
  if (awakenedPath !== undefined) {
    return (
      <AwakeningPreview
        stat={props.stat}
        value={effectiveValue}
        pathName={awakenedPath}
        excludeAuxiliaryReferences={excludeReferences}
        inlineStatTooltips={props.compact}
      />
    );
  }

  const auxiliaryTooltips = (
    <ReferencedStatTooltips
      combat={[minorEffects.combat, majorBuffs.combat.buff]}
      crafting={[minorEffects.crafting, majorBuffs.crafting.buff]}
      excludeReferences={excludeReferences}
    />
  );

  if (props.compact) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, flexShrink: 0 }}>
        {auxiliaryTooltips}
        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
          {heading(false)}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 0.5 }}>
            {minorRewards.map((reward) => (
              <Box key={reward.stat} sx={{ display: 'contents' }}>
                <ReferencedStatTooltipTrigger
                  combat={reward.stat in craftingStatToName ? [] : [reward]}
                  crafting={reward.stat in craftingStatToName ? [reward] : []}
                >
                  <Typography sx={statBoonTextSx}>
                    {t(
                      rewardStatNames[reward.stat],
                      {},
                      reward.stat in craftingStatToName ? 'craftingStat' : 'combatStat',
                    )}
                  </Typography>
                </ReferencedStatTooltipTrigger>
                <Typography sx={{ fontSize: '100%', lineHeight: 1.4, textAlign: 'right' }}>
                  {parseTooltipLine(
                    t('<num>+{increment}%</num>', {
                      increment:
                        reward.increment.value < 1
                          ? reward.increment.value * 100
                          : reward.increment.value,
                    }),
                  )}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={{ fontSize: '100%', color: 'text.secondary', mt: 1, lineHeight: 1.4 }}>
            {t('Stacking every {interval} {stat} afterwards', {
              interval: thresholds.minor.interval,
              stat: t(statToName[props.stat], {}, 'physicalStat'),
            })}
          </Typography>
        </Box>
        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
          {heading(true)}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '20% minmax(0, 1fr)',
              columnGap: 1.5,
              rowGap: 1,
              '@container forging-dialog (max-width: 360px)': {
                gridTemplateColumns: '1fr',
                rowGap: 0.5,
              },
            }}
          >
            <Typography sx={statBoonModeSx}>
              {t(crafting ? 'In Combat' : 'In Combat & Crafting')}
            </Typography>
            {renderForgingEffect(combat, 'combat')}
            {crafting && (
              <>
                <Typography sx={statBoonModeSx}>{t('In Crafting')}</Typography>
                {renderForgingEffect(crafting, 'crafting')}
              </>
            )}
          </Box>
          <Typography
            sx={{
              fontSize: '100%',
              color: 'text.secondary',
              mt: 1.25,
              pt: 1,
              borderTop: 1,
              borderColor: 'divider',
              lineHeight: 1.4,
            }}
          >
            {t('{buffBenefit} every {interval} {stat} afterwards', {
              interval: thresholds.major.interval,
              stat: t(statToName[props.stat], {}, 'physicalStat'),
              buffBenefit: getBuffIncrementBenefits(props.stat).increment,
            })}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 1.25 }}>
      <Box
        sx={{
          ...statBoonSectionSx,
          filter: !isForged || effectiveValue < thresholds.minor.at ? 'grayscale(100%)' : '',
        }}
      >
        {auxiliaryTooltips}
        {heading(false)}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'max-content max-content', columnGap: 2 }}>
          {minorRewards.map((reward) => (
            <Box key={reward.stat} sx={{ display: 'contents' }}>
              <ReferencedStatTooltipTrigger
                combat={reward.stat in craftingStatToName ? [] : [reward]}
                crafting={reward.stat in craftingStatToName ? [reward] : []}
              >
                <Typography sx={statBoonTextSx}>
                  {t(
                    rewardStatNames[reward.stat],
                    {},
                    reward.stat in craftingStatToName ? 'craftingStat' : 'combatStat',
                  )}
                </Typography>
              </ReferencedStatTooltipTrigger>
              <Typography sx={{ fontSize: '100%', lineHeight: 1.4, textAlign: 'right' }}>
                {parseTooltipLine(
                  t('<num>+{increment}%</num>', {
                    increment:
                      reward.increment.value < 1
                        ? reward.increment.value * 100
                        : reward.increment.value,
                  }),
                )}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography sx={{ fontSize: '100%', color: 'text.secondary', mt: 0.5, lineHeight: 1.4 }}>
          {t('Stacking every {interval} {stat} afterwards', {
            interval: thresholds.minor.interval,
            stat: t(statToName[props.stat], {}, 'physicalStat'),
          })}
        </Typography>
      </Box>
      <Box
        sx={{
          ...statBoonSectionSx,
          filter: !isForged || effectiveValue < thresholds.major.at ? 'grayscale(100%)' : '',
        }}
      >
        {heading(true)}
        <Box sx={statBoonRowsSx}>
          <Typography sx={statBoonModeSx}>
            {t(crafting ? 'In Combat' : 'In Combat & Crafting')}
          </Typography>
          {renderForgingEffect(combat, 'combat')}
          {crafting && (
            <>
              <Typography sx={statBoonModeSx}>{t('In Crafting')}</Typography>
              {renderForgingEffect(crafting, 'crafting')}
            </>
          )}
        </Box>
        <Typography sx={{ fontSize: '100%', color: 'text.secondary', mt: 0.75, lineHeight: 1.4 }}>
          {t('{buffBenefit} every {interval} {stat} afterwards', {
            interval: thresholds.major.interval,
            stat: t(statToName[props.stat], {}, 'physicalStat'),
            buffBenefit: getBuffIncrementBenefits(props.stat).increment,
          })}
        </Typography>
      </Box>
    </Box>
  );
};

export const StatBoonsTooltip: React.FC<StatBoonsTooltipProps> = (props) => {
  return (
    <GameTooltipBox>
      <StatBoonsComponent {...props} />
    </GameTooltipBox>
  );
};

export const PerStatComponent: React.FC<StatBoonsTooltipProps> = (props) => {
  const theme = useTheme();
  const statIcons = {
    Eyes: EyesStatIcon,
    Meridians: MeridiansStatIcon,
    Dantian: DantianStatIcon,
    Muscles: MusclesStatIcon,
    Insight: InsightStatIcon,
    Flesh: FleshStatIcon,
  };
  const StatIcon = statIcons[statToName[props.stat ?? 'eyes']];
  const effectiveStats = getEffectivePhysicalStats(props.player.physicalStats, props.breakthrough);
  const rows = getPhysicalStatScalingRows(
    props.stat,
    {
      baseStats: props.player.physicalStats,
      effectiveStats,
      forgedStats: props.breakthrough.bodyForging?.forging?.forgedStats,
    },
    props.compare,
  );
  return (
    <Box
      sx={
        props.compact
          ? { border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5, flexShrink: 0 }
          : undefined
      }
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: props.compact ? 'center' : undefined,
          mb: props.compact ? 0.5 : 0,
        }}
      >
        <Typography
          sx={{
            fontSize: props.compact ? '100%' : '120%',
            mr: 0.5,
            color: 'gold',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
          }}
        >
          {parseTooltipLine(t('Per '))}
        </Typography>
        <StatIcon
          sx={{
            width: props.compact ? 24 : 32,
            height: props.compact ? 24 : 32,
            zIndex: 12,
            pointerEvents: 'none',
            color: 'gold',
            filter:
              theme.palette.mode === 'light'
                ? 'drop-shadow(1px 0 0 #17130f) drop-shadow(-1px 0 0 #17130f) drop-shadow(0 1px 0 #17130f) drop-shadow(0 -1px 0 #17130f)'
                : undefined,
          }}
        />
      </Box>
      {rows.map((row) => {
        const text = (
          <Typography key={row.effect} sx={{ fontSize: '100%' }}>
            {parseTooltipLine(row.text)}
          </Typography>
        );
        if (!props.compact) return text;
        return (
          <ReferencedStatTooltipTrigger key={row.effect} combat={[row]} crafting={[row]}>
            {text}
          </ReferencedStatTooltipTrigger>
        );
      })}
      <ReferencedStatTooltips combat={rows} crafting={rows} />
    </Box>
  );
};

export const PerStatTooltip: React.FC<StatBoonsTooltipProps> = (props) => {
  return (
    <GameTooltipBox>
      <PerStatComponent {...props} />
    </GameTooltipBox>
  );
};
