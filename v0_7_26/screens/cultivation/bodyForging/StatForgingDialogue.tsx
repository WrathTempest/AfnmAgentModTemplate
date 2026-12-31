import { getEffectivePhysicalStats } from '../../../util/getEffectivePhysicalStats';
import { migrateForgedStat } from '../../../store/slices/breakthroughMigrationActions';
import { Avatar, Box, Typography } from '@mui/material';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { t, tr } from '../../../util/translation';
import type { Translatable } from '../../../types/translatable';
import { PhysicalStatistic, statToName } from '../../../types';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store';
import { GameButton } from '../../../components/mui/GameButton';
import { forgeBodyStat } from '../../../store/slices/bodyForgingActions';
import { forgingInfusions, forgingPrimers } from '../../../util/bodyForging';
import { getFullItem } from '../../../util/getFullItem';
import { GameDialog } from '../../../components/game/GameDialog';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { getForgedStatName } from '../../../util/getForgedStatName';
import { PerStatComponent, StatBoonsComponent } from '../../../components/game/StatBoonsTooltip';
import { ArrowRightAlt } from '@mui/icons-material';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { ItemTooltipWithLocation } from '../../../components/tooltip/ItemTooltipWithLocation';
import { earthwoodNectarRecipe } from '../../../data/items/recipes/breakthrough/earthwoodNectarRecipe';
import { smoulderingSapRecipe } from '../../../data/items/recipes/breakthrough/smoulderingSapRecipe';
import { hufuShan } from '../../../data/characters/hufuShan';
import { eighthMountainName, herbGardenName } from '../../../data/locations/locationNames';
import { useGameFlags } from '../../../components/hooks/useGameFlags';
import {
  aberrantDefeated,
  curatorAssisted,
  guidanceHerbsDelivered,
  youngDragonUnlocked,
} from '../../../data/quests/questFlags';
import {
  curatorName,
  forewomanKuangName,
  huaTongName,
  needleFairyName,
} from '../../../data/characters/characterNames';
import { firstElderName } from '../../../data/characters/firstElder';
import { needleFairyForgingGuidanceUnlocked } from '../../../data/flags/unlockFlags';
import { resentmentPowderRecipe } from '../../../data/items/recipes/breakthrough/resentmentPowderRecipe';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { formatNumber } from '../../../util/formatNumber';
import { DrinkElixirRow } from '../../../components/game/DrinkElixirRow';

interface StatForgingDialogueProps {
  statName: PhysicalStatistic;
  migration?: boolean;
  onForged: (commit: () => void) => void;
}

const StatForgingDialogue: React.FC<StatForgingDialogueProps> = (props) => {
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const { flags } = useGameFlags();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const forgingCount = breakthrough.bodyForging?.forging?.count ?? 0;
  const requiredQi = getBreakthroughQi(player.realm, player.realmProgress) / 2;
  const hasRequiredQi = player.qi >= requiredQi;
  const qiRequirement = !props.migration && (
    <Typography sx={{ textAlign: 'center', color: hasRequiredQi ? 'success.main' : 'error.main' }}>
      {t('Qi: {current} / {required}', {
        current: formatNumber(player.qi),
        required: formatNumber(requiredQi),
      })}
    </Typography>
  );
  const forgedName = getForgedStatName(
    props.statName,
    getEffectivePhysicalStats(player.physicalStats, breakthrough)[props.statName],
  );

  const [forgeConfirm, setforgeConfirm] = useState<boolean>(false);

  const itemAcquisition: Record<PhysicalStatistic, Translatable> = {
    eyes: earthwoodNectarRecipe.name,
    meridians: flags[needleFairyForgingGuidanceUnlocked]
      ? smoulderingSapRecipe.name
      : needleFairyName,
    dantian: flags[curatorAssisted] ? hufuShan.name : tr(curatorName, {}, 'character'),
    muscles: flags[aberrantDefeated] ? eighthMountainName : firstElderName,
    digestion: flags[guidanceHerbsDelivered]
      ? tr('{location} Market', { location: herbGardenName })
      : huaTongName,
    flesh: flags[youngDragonUnlocked] ? resentmentPowderRecipe.name : forewomanKuangName,
  };

  const pill = getFullItem(forgingPrimers[Math.min(forgingCount, forgingPrimers.length - 1)]);
  const infusion = getFullItem(forgingInfusions[props.statName]);
  const requiredItems = [
    {
      label: t('Infusion Reagent'),
      item: infusion,
      owned: inventory.items.find((item) => item.name === infusion.name)?.stacks ?? 0,
      location: t('Acquired from <name>{source}</name>', {
        source: itemAcquisition[props.statName],
      }),
    },
    {
      label: t('Primer Pill'),
      item: pill,
      owned: inventory.items.find((item) => item.name === pill.name)?.stacks ?? 0,
      location: t('Acquired from <name>{pill} Recipe</name>', {
        pill: pill.displayName ?? pill.name,
      }),
    },
  ];

  return (
    <>
      <Box
        id="forgeCenter"
        sx={{ display: 'flex', flex: 1, minHeight: 0, width: '100%', overflow: 'hidden' }}
      >
        <Box
          id="tooltipDetails"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              flexShrink: 0,
              gap: 1,
              pt: 3.5,
              pb: 1.5,
              px: 5,
              textAlign: 'center',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '110%',
                color: 'rgba(255, 174, 0, 1)',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t(statToName[props.statName], {}, 'physicalStat')}
            </Typography>
            <ArrowRightAlt sx={{ flexShrink: 0, color: 'text.secondary' }} />
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '110%',
                color: 'rgba(255, 230, 0, 1)',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t(forgedName)}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
              scrollbarGutter: 'stable',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                flexShrink: 0,
                gap: 1.25,
                px: 5,
                pb: 1.5,
                containerType: 'inline-size',
                containerName: 'forging-dialog',
              }}
            >
              <PerStatComponent
                stat={props.statName}
                breakthrough={breakthrough}
                player={player}
                compare
                compact
              />
              <StatBoonsComponent
                stat={props.statName}
                breakthrough={breakthrough}
                player={player}
                compact
                excludePerStatAuxiliary
              />
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
              gap: 1,
              borderTop: 1,
              borderColor: 'divider',
              pt: 1,
              pb: 1.5,
              px: 5,
              containerType: 'inline-size',
              containerName: 'forging-dialog',
            }}
          >
            {!props.migration && (
              <Typography sx={{ fontSize: '100%', color: 'text.secondary' }}>
                {t('Required Items')}
              </Typography>
            )}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 1,
                '@container forging-dialog (max-width: 360px)': {
                  gridTemplateColumns: '1fr',
                },
              }}
            >
              {(props.migration ? [] : requiredItems).map(({ label, item, owned, location }) => (
                <GameTooltip
                  key={item.name}
                  provider={() => <ItemTooltipWithLocation item={item} location={location} />}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      minWidth: 0,
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                      p: 0.75,
                    }}
                  >
                    <Avatar
                      src={item.icon}
                      alt=""
                      sx={{
                        width: 40,
                        height: 40,
                        flexShrink: 0,
                        border: '1px outset gold',
                        background: 'rgb(50,50,50)',
                        filter: owned < 1 ? 'grayscale(90%)' : undefined,
                      }}
                    />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 0.5 }}>
                        <Typography sx={{ fontSize: '100%', color: 'text.secondary' }}>
                          {label}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '100%',
                            whiteSpace: 'nowrap',
                            color: owned >= 1 ? 'success.main' : 'error.main',
                          }}
                        >
                          {t('{owned} / {required}', { owned, required: 1 })}
                        </Typography>
                      </Box>
                      <Typography
                        sx={{ fontSize: '100%', lineHeight: 1.3, overflowWrap: 'anywhere' }}
                      >
                        {t(item.displayName ?? item.name)}
                      </Typography>
                    </Box>
                  </Box>
                </GameTooltip>
              ))}
            </Box>
            {qiRequirement}
            {!props.migration && !hasRequiredQi && (
              <Box sx={{ mt: 1 }}>
                <DrinkElixirRow />
              </Box>
            )}
            <GameButton
              sx={{
                alignSelf: 'center',
                minWidth: 'min(220px, 100%)',
                maxWidth: '100%',
                minHeight: 40,
                px: 3,
                textTransform: 'none',
                '&&:disabled': { color: '#c5baa4', textShadow: 'none' },
              }}
              disabled={
                (!props.migration && !hasRequiredQi) ||
                breakthrough.bodyForging?.forging?.forgedStats[props.statName] ||
                (!props.migration &&
                  (inventory.items.find((e) => e.name === infusion.name)?.stacks ?? 0) < 1) ||
                forgingCount >= 3 ||
                (!props.migration &&
                  (inventory.items.find((e) => e.name === pill.name)?.stacks ?? 0) < 1)
              }
              onClick={() => {
                setforgeConfirm(true);
                playSfx('BreakthroughItemSet');
              }}
            >
              {forgingCount >= 3
                ? t('Forging Limit Reached ({count}/{maximum})', {
                    count: forgingCount,
                    maximum: 3,
                  })
                : t('{action} ({count}/{maximum})', {
                    action:
                      !props.migration &&
                      (inventory.items.find((e) => e.name === infusion.name)?.stacks ?? 0) < 1
                        ? tr('No Infusion Reagent')
                        : !props.migration &&
                            (inventory.items.find((e) => e.name === pill.name)?.stacks ?? 0) < 1
                          ? tr('No Primer Pill')
                          : !props.migration && !hasRequiredQi
                            ? tr('Not Enough Qi')
                            : tr('Forge {stat}', {
                                stat: t(statToName[props.statName], {}, 'physicalStat'),
                              }),
                    count: forgingCount,
                    maximum: 3,
                  })}
            </GameButton>
          </Box>
        </Box>
      </Box>
      {forgeConfirm && (
        <GameDialog
          id={'forgeConfirm'}
          title={t('Confirm Forge')}
          height="min(360px, 85vh)"
          width="sm"
          showBackdrop
          onClose={() => setforgeConfirm(false)}
          closeSfx="BreakthroughItemRemove"
        >
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '100%',
                gap: 2,
                pt: 2.5,
                pb: 2,
                textAlign: 'center',
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Typography sx={{ fontSize: '120%', lineHeight: 1.4 }}>
                  {parseTooltipLine(
                    t('Forge your <itm>{stat}</itm> into <b><gold>{forged}</gold></b>?', {
                      stat: t(statToName[props.statName], {}, 'physicalStat'),
                      forged: forgedName,
                    }),
                  )}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1.5,
                    color: '#e5c77e',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 0.75,
                    }}
                    aria-hidden
                  >
                    {[0, 1, 2].map((index) => (
                      <Box
                        key={index}
                        sx={{
                          width: 8,
                          height: 8,
                          transform: 'rotate(45deg)',
                          border: '1px solid currentColor',
                          backgroundColor: index <= forgingCount ? 'currentColor' : 'transparent',
                          opacity: index <= forgingCount ? 1 : 0.35,
                        }}
                      />
                    ))}
                  </Box>
                  <Typography sx={{ fontSize: '100%', fontWeight: 600 }}>
                    {forgingCount === 0
                      ? t('Your first of three forgings')
                      : forgingCount === 1
                        ? t('Your second of three forgings')
                        : t('Your third and final forging')}
                  </Typography>
                </Box>
              </Box>
              <Typography
                sx={{
                  fontSize: '100%',
                  lineHeight: 1.6,
                }}
              >
                {parseTooltipLine(
                  t(
                    'Gain stronger bonuses from your <itm>{stat}</itm> and activate every forging threshold you have unlocked.',
                    {
                      stat: t(statToName[props.statName], {}, 'physicalStat'),
                    },
                  ),
                )}
              </Typography>
              <Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    columnGap: 2,
                    rowGap: 0.75,
                    borderTop: 1,
                    borderColor: 'divider',
                    pt: 1.5,
                  }}
                >
                  {(props.migration ? [] : requiredItems).map(({ item }) => (
                    <Box
                      key={item.name}
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}
                    >
                      <Avatar src={item.icon} alt="" sx={{ width: 24, height: 24 }} />
                      <Typography sx={{ fontSize: '100%', color: 'text.secondary' }}>
                        {t('{quantity} × {item}', {
                          quantity: 1,
                          item: item.displayName ?? item.name,
                        })}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                {qiRequirement}
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <GameButton
                    disabled={!props.migration && !hasRequiredQi}
                    sx={{
                      minHeight: 48,
                      maxWidth: '100%',
                    }}
                    onClick={() => {
                      let committed = false;
                      props.onForged(() => {
                        if (committed) return;
                        committed = true;
                        dispatch(
                          props.migration
                            ? migrateForgedStat(props.statName)
                            : forgeBodyStat(props.statName, forgingCount),
                        );
                      });
                      setforgeConfirm(false);
                    }}
                  >
                    {!props.migration && !hasRequiredQi
                      ? t('Not Enough Qi')
                      : t('Forge {stat}', { stat: forgedName })}
                  </GameButton>
                </Box>
              </Box>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};

export default StatForgingDialogue;
