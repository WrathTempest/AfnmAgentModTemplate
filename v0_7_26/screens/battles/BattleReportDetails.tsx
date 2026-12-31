import { useMemo, useState } from 'react';
import { Box, Divider, Tab, Typography, useTheme } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import {
  ResultStatistics,
  ResultStatisticColumn,
  ResultStatisticEntry,
} from '../../components/game/ResultStatistics';
import { StatGraphDialog, type StatGraphSeries } from '../../components/game/StatGraphDialog';
import { GameButton } from '../../components/mui/GameButton';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { BattleResult, BattleSide, BattleUnitResult } from '../../types/battle';
import type { BattleActor, BattleSnapshot } from '../../types/battleSimulation';
import type { BattleArt } from '../../types/battleArt';
import type { Translatable } from '../../types/translatable';
import { battleArtMap } from '../../data/battleArts/battleArts';
import { battleBuffMap } from '../../data/battleArts/battleBuffs';
import {
  battleReportEntryValue,
  battleReportArtName,
  battleReportUnitName,
  groupBattleReportArts,
  groupBattleReportContributors,
  groupBattleReportDamageSources,
  isBattleReportSummon,
  sampleBattleReport,
  sumBattleStatistics,
  type BattleReportEntry,
  type BattleReportMetric,
  type BattleReportReplay,
  type BattleReportTimeline,
} from '../../battle/report';
import { formatNumber } from '../../util/formatNumber';
import { t, tr } from '../../util/translation';
import { BattleArtIcon } from './BattleArtIcon';
import { BattleArtTooltip } from './BattleArtTooltip';
import { BattleReportUnitIcon } from './BattleReportUnitIcon';
import { BattleBuffBar } from './BattleBuffBar';
import { BattleTreasureTooltip } from '../../components/tooltip/BattleTreasureTooltip';
import { battleTreasureMap } from '../../data/items/battleTreasures/battleTreasures';
import { battleTreasureSlots } from '../../battle/treasures';
import type { BattleTreasureItem } from '../../types/item';

const metrics: { key: BattleReportMetric; label: Translatable; colour: string }[] = [
  { key: 'damage', label: 'Damage', colour: '#c83737' },
  { key: 'barrier', label: tr('Barrier', undefined, 'stat'), colour: '#159c9c' },
  { key: 'healing', label: tr('Healing', undefined, 'combatStat'), colour: '#399b40' },
  { key: 'damageTaken', label: 'Damage Taken', colour: '#e58c24' },
  { key: 'damageIntercepted', label: 'Damage Intercepted', colour: '#8a5cf6' },
];

const additionalStats: { key: BattleReportMetric; label: string }[] = [
  { key: 'kills', label: 'Kills' },
  { key: 'resourcesBuilt', label: 'Resources built' },
  { key: 'resourcesSpent', label: 'Resources spent' },
  { key: 'finisherQiGenerated', label: 'Qi generated' },
  { key: 'finisherQiReceived', label: 'Qi received' },
];

type Selection = BattleSide | { ids: number[]; name: Translatable; treasure?: string };

function status(unit: BattleUnitResult): string {
  if (unit.survived) return t('Survived');
  if (unit.consequence === 'lost') return t('Lost', undefined, 'battleUnitStatus');
  if (unit.consequence === 'injured') return t('Injured');
  return t('Defeated');
}

export function BattleReportDetails({
  result,
  actors = [],
  snapshot,
  replay,
  onClose,
}: {
  result: BattleResult;
  actors?: BattleActor[];
  snapshot?: BattleSnapshot;
  replay?: BattleReportReplay;
  onClose: () => void;
}) {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const playSfx = usePlaySfx();
  const [selection, setSelection] = useState<Selection>('ally');
  const [mode, setMode] = useState<'units' | 'arts'>('units');
  const breakdownMode = typeof selection === 'string' ? mode : 'arts';
  const [timeline, setTimeline] = useState<BattleReportTimeline | undefined>(() =>
    replay &&
    result.units.some(
      (unit) =>
        (unit.statistics.damageTaken > 0 && !unit.damageTakenBySource) ||
        (unit.artStatistics === undefined &&
          (replay.initial.formation.treasures?.some(Boolean) ||
            replay.initial.encounter.treasures?.some(Boolean))),
    )
      ? sampleBattleReport(replay.catalogue, replay.initial, result)
      : undefined,
  );
  const [graph, setGraph] = useState<{
    title: string;
    series: StatGraphSeries[];
    points: number[];
  }>();
  const allUnits = timeline?.units ?? result.units;
  const reportSnapshot = snapshot ?? timeline?.snapshot;
  const allActors = actors.length ? actors : (reportSnapshot?.actors ?? timeline?.actors ?? actors);
  const actorById = useMemo(
    () => new Map(allActors.map((actor) => [actor.id, actor])),
    [allActors],
  );
  const treasureMap = useMemo(
    () => ({ ...battleTreasureMap, ...replay?.catalogue.treasures, ...replay?.initial.treasures }),
    [replay?.catalogue.treasures, replay?.initial.treasures],
  );
  const treasureSlots = useMemo(
    () =>
      replay
        ? battleTreasureSlots(
            treasureMap,
            replay.initial.formation.treasures,
            replay.initial.encounter.treasures,
          )
        : [],
    [replay, treasureMap],
  );
  const artMap = useMemo<Record<string, BattleArt>>(
    () => ({
      ...battleArtMap,
      ...replay?.catalogue.arts,
      ...Object.fromEntries(
        allActors.flatMap((actor) =>
          Object.values(actor.definition.arts).flatMap((art) => (art ? [[art.name, art]] : [])),
        ),
      ),
    }),
    [allActors, replay?.catalogue.arts],
  );
  const buffMap = useMemo(
    () => ({ ...battleBuffMap, ...replay?.catalogue.buffs }),
    [replay?.catalogue.buffs],
  );
  const scope = (source: BattleUnitResult[]) =>
    typeof selection === 'string'
      ? source.filter((unit) => unit.side === selection)
      : source.filter((unit) => selection.ids.includes(unit.unitId));
  const units = scope(allUnits);
  const roster = replay?.initial.roster ?? [];
  const selectedTreasure = typeof selection === 'string' ? undefined : selection.treasure;
  const entries = selectedTreasure
    ? groupBattleReportContributors(units, allActors, roster, treasureMap).filter(
        (entry) => entry.treasure?.name === selectedTreasure,
      )
    : breakdownMode === 'arts'
      ? groupBattleReportArts(units, artMap, treasureMap)
      : groupBattleReportContributors(units, allActors, roster, treasureMap);
  const incomingEntries =
    breakdownMode === 'units'
      ? groupBattleReportDamageSources(units, allUnits, allActors, roster)
      : [];
  const totals = sumBattleStatistics(
    selectedTreasure
      ? entries.map((entry) => entry.statistics)
      : units.map((unit) => unit.statistics),
  );
  const selectedName =
    typeof selection === 'string'
      ? t(selection === 'ally' ? 'Allies' : 'Enemies')
      : t(selection.name);
  const arts = Object.entries(totals.artUses).sort((a, b) => b[1] - a[1]);
  const ensureTimeline = () => {
    if (timeline) return timeline;
    if (!replay) return undefined;
    const sampled = sampleBattleReport(replay.catalogue, replay.initial, result);
    setTimeline(sampled);
    return sampled;
  };
  const selectUnits = (members: BattleUnitResult[], name: Translatable) => {
    if (!reportSnapshot || members.some((unit) => unit.artStatistics === undefined))
      ensureTimeline();
    setSelection({ ids: members.map((unit) => unit.unitId), name });
    playSfx('ChangeTab');
  };
  const selectTreasure = (treasure: BattleTreasureItem, members: BattleUnitResult[]) => {
    if (members.some((unit) => unit.artStatistics === undefined)) ensureTimeline();
    setSelection({
      ids: members.map((unit) => unit.unitId),
      name: treasure.displayName ?? treasure.name,
      treasure: treasure.name,
    });
    playSfx('ChangeTab');
  };
  const openGraph = (metric: (typeof metrics)[number]) => {
    const data = ensureTimeline();
    if (!data) return;
    const members = scope(data.units);
    const grouped = selectedTreasure
      ? groupBattleReportContributors(members, data.actors, roster, treasureMap).filter(
          (entry) => entry.treasure?.name === selectedTreasure,
        )
      : breakdownMode === 'arts'
        ? groupBattleReportArts(members, artMap, treasureMap)
        : metric.key === 'damageTaken'
          ? groupBattleReportDamageSources(members, data.units, data.actors, roster)
          : groupBattleReportContributors(members, data.actors, roster, treasureMap);
    setGraph({
      title: t(metric.label),
      points: data.points,
      series: grouped
        .filter((entry) => entry.statistics[metric.key] > 0)
        .map((entry) => ({
          key: entry.key,
          label:
            entry.units.length > 1 && !entry.artName
              ? t('{unit} ×{count}', { unit: t(entry.name), count: entry.units.length })
              : t(entry.name),
          icon: entry.art?.icon,
          values: data.samples.map((sample) => battleReportEntryValue(sample, entry, metric.key)),
        })),
    });
    playSfx('ChangeTab');
  };

  const artTooltip = (name: string, members: BattleUnitResult[]) => {
    const treasure = treasureMap[name];
    if (treasure) return <BattleTreasureTooltip item={treasure} />;
    const art = artMap[name];
    const usesArt = (actor: BattleActor) =>
      Object.values(actor.definition.arts).some((equipped) => equipped?.name === name) ||
      (actor.statistics.artUses[name] ?? 0) > 0;
    const source =
      allActors.find(
        (actor) => members.some((unit) => unit.unitId === actor.id) && usesArt(actor),
      ) ?? allActors.find(usesArt);
    return art && source ? (
      <BattleArtTooltip art={art} unit={source} />
    ) : (
      <GameTooltipBox>
        <TooltipLine>{t(battleReportArtName(name, art))}</TooltipLine>
      </GameTooltipBox>
    );
  };

  const renderTreasureIcon = (treasure: BattleTreasureItem, size = 40) => (
    <Box
      component="img"
      src={treasure.icon}
      alt={t(treasure.displayName ?? treasure.name)}
      sx={{ width: size, height: size, objectFit: 'contain' }}
    />
  );
  const renderArtIcon = (name: string, art = artMap[name], size = 40) => {
    const buff = buffMap[name] ?? buffMap[name.replace(/ Activation$/, '')];
    return (
      <BattleArtIcon
        type={art?.type ?? 'martial'}
        icon={art?.icon ?? buff?.icon}
        school={art?.school ?? buff?.school}
        size={size}
      />
    );
  };
  const renderEntryIcon = (entry: BattleReportEntry) =>
    entry.treasure ? (
      renderTreasureIcon(entry.treasure, 28)
    ) : entry.artName ? (
      renderArtIcon(entry.artName, entry.art, 28)
    ) : (
      <BattleReportUnitIcon
        size={28}
        unit={entry.units[0]}
        actor={actorById.get(entry.units[0].unitId)}
        defeated={entry.units.every((unit) => !unit.survived)}
      />
    );

  const renderStatsColumn = (metric: (typeof metrics)[number]) => {
    const { key, label, colour } = metric;
    const ranked = (key === 'damageTaken' && breakdownMode === 'units' ? incomingEntries : entries)
      .filter((entry) => entry.statistics[key] > 0)
      .sort((a, b) => b.statistics[key] - a.statistics[key]);
    return (
      <ResultStatisticColumn
        key={key}
        title={t(label)}
        total={totals[key]}
        onGraph={replay || timeline ? () => openGraph(metric) : undefined}
      >
        {ranked.map((entry) => {
          const selectable = breakdownMode === 'units';
          const value = entry.statistics[key];
          const percentage = totals[key] > 0 ? (value / totals[key]) * 100 : 0;
          return (
            <GameTooltip
              key={entry.key}
              placement="avoid"
              provider={() =>
                entry.artName ? (
                  artTooltip(entry.artName, entry.units)
                ) : (
                  <GameTooltipBox>
                    <TooltipLine>{t(entry.name)}</TooltipLine>
                    {entry.units.length > 1 && !entry.artName && (
                      <TooltipLine>{t('{count} units', { count: entry.units.length })}</TooltipLine>
                    )}
                    <TooltipLine>
                      {t('{amount}% of total', { amount: percentage.toFixed(1) })}
                    </TooltipLine>
                  </GameTooltipBox>
                )
              }
            >
              <Box>
                <ResultStatisticEntry
                  name={
                    <>
                      {t(entry.name)}
                      {entry.units.length > 1 && !entry.artName && ` ×${entry.units.length}`}
                    </>
                  }
                  icon={renderEntryIcon(entry)}
                  value={value}
                  total={totals[key]}
                  colour={colour}
                  onClick={
                    selectable
                      ? () =>
                          entry.treasure
                            ? selectTreasure(entry.treasure, entry.units)
                            : selectUnits(entry.units, entry.name)
                      : undefined
                  }
                  ariaLabel={
                    selectable ? t('View {unit} statistics', { unit: t(entry.name) }) : undefined
                  }
                />
              </Box>
            </GameTooltip>
          );
        })}
        {!ranked.length && (
          <Typography sx={{ fontSize: '90%', color: 'text.secondary' }}>{t('None')}</Typography>
        )}
      </ResultStatisticColumn>
    );
  };

  const renderUnit = (unit: BattleUnitResult) => {
    const name = battleReportUnitName(unit, actorById.get(unit.unitId), roster);
    return (
      <GameTooltip
        key={unit.unitId}
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{t(name)}</TooltipLine>
            <TooltipLine>{status(unit)}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Box
          component="button"
          aria-label={t('View {unit} statistics', { unit: t(name) })}
          onClick={() => selectUnits([unit], name)}
          sx={{
            p: 0.5,
            border: 0,
            background: 'none',
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            '&:hover': { filter: 'brightness(1.2)' },
          }}
        >
          <BattleReportUnitIcon unit={unit} actor={actorById.get(unit.unitId)} size={48} />
        </Box>
      </GameTooltip>
    );
  };

  const renderTeam = (side: BattleSide) => {
    const members = allUnits.filter((unit) => unit.side === side);
    const deployed = members.filter(
      (unit) => !isBattleReportSummon(unit, actorById.get(unit.unitId)),
    );
    const treasures = replay
      ? treasureSlots.filter((slot) => slot.side === side).map((slot) => slot.definition)
      : groupBattleReportArts(members, artMap, treasureMap).flatMap((entry) =>
          entry.treasure ? [entry.treasure] : [],
        );
    return (
      <Box
        key={side}
        role="group"
        aria-label={t(side === 'ally' ? 'Allied units' : 'Enemy units')}
        sx={{ flex: 1, minWidth: 250 }}
      >
        <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center' }}>
          {t(side === 'ally' ? 'Allies' : 'Enemies')}
        </Typography>
        <Typography sx={{ textAlign: 'center', mb: 1 }}>
          {t('{survivors} of {total} deployed units survived.', {
            survivors: deployed.filter((unit) => unit.survived).length,
            total: deployed.length,
          })}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, 58px)',
            justifyContent: 'center',
            gap: 0.5,
          }}
        >
          {deployed.map(renderUnit)}
        </Box>
        {!!treasures.length && (
          <Box
            role="group"
            aria-label={t(side === 'ally' ? 'Allied treasures' : 'Enemy treasures')}
          >
            <Typography sx={{ textAlign: 'center', mt: 1 }}>{t('Battle treasures')}</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
              {treasures.map((treasure) => (
                <GameTooltip
                  key={treasure.name}
                  provider={() => <BattleTreasureTooltip item={treasure} />}
                >
                  <Box
                    component="button"
                    aria-label={t('View {treasure} statistics', {
                      treasure: t(treasure.displayName ?? treasure.name),
                    })}
                    onClick={() => selectTreasure(treasure, members)}
                    sx={{
                      p: 0.5,
                      display: 'inline-flex',
                      border: 0,
                      background: 'none',
                      cursor: 'pointer',
                      '&:hover': { filter: 'brightness(1.2)' },
                    }}
                  >
                    {renderTreasureIcon(treasure, 48)}
                  </Box>
                </GameTooltip>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    );
  };

  return (
    <GameDialog
      id="battle-result-statistics"
      title={t('Battle Results')}
      showBackdrop
      removePad
      height="90vh"
      width="xl"
      onClose={onClose}
      closeSfx="DialogClose"
    >
      <Box sx={{ flexGrow: 1, position: 'relative', minHeight: 0 }}>
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflowX: 'hidden',
            overflowY: 'auto',
            scrollbarGutter: 'stable',
          }}
        >
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 5, pr: 7, flexShrink: 0 }}>
            <ScrollableTabs
              value={typeof selection === 'string' ? selection : 'selection'}
              onChange={(_, value: BattleSide | 'selection') => {
                if (value !== 'selection') setSelection(value);
                playSfx('ChangeTab');
              }}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  color: isDarkMode ? '#D4AF37' : '#8B6914',
                  fontFamily: 'normalFont',
                  fontWeight: 'bold',
                  '&.Mui-selected': { color: isDarkMode ? '#FFD700' : '#6B4423' },
                },
                '& .MuiTabs-indicator': { backgroundColor: isDarkMode ? '#FFD700' : '#6B4423' },
              }}
            >
              <Tab value="ally" label={t('Allies')} />
              <Tab value="enemy" label={t('Enemies')} />
              {typeof selection !== 'string' && <Tab value="selection" label={selectedName} />}
            </ScrollableTabs>
          </Box>
          {typeof selection === 'string' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, pt: 2 }}>
              {(['units', 'arts'] satisfies (typeof mode)[]).map((value) => (
                <GameButton
                  key={value}
                  selected={mode === value}
                  aria-pressed={mode === value}
                  onClick={() => {
                    if (
                      value === 'arts' &&
                      (!allActors.length ||
                        allUnits.some((unit) => unit.artStatistics === undefined))
                    )
                      ensureTimeline();
                    setMode(value);
                    playSfx('ChangeTab');
                  }}
                >
                  {t(value === 'units' ? 'Characters' : 'Battle arts')}
                </GameButton>
              ))}
            </Box>
          )}
          <ResultStatistics>
            {metrics
              .filter(({ key }) => key !== 'damageIntercepted' || totals[key] > 0)
              .map(renderStatsColumn)}
          </ResultStatistics>
          <Divider />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, px: 3, py: 2 }}>
            {typeof selection === 'string' ? (
              (['ally', 'enemy'] satisfies BattleSide[]).map(renderTeam)
            ) : selectedTreasure ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {renderTreasureIcon(treasureMap[selectedTreasure], 48)}
                <Typography>{selectedName}</Typography>
              </Box>
            ) : (
              <Box role="group" aria-label={t('Units')} sx={{ width: '100%' }}>
                <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center', mb: 1 }}>
                  {selectedName}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 3,
                  }}
                >
                  {units.map((unit) => {
                    const actor = actorById.get(unit.unitId);
                    return (
                      <Box
                        key={unit.unitId}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          minWidth: 58,
                          maxWidth: '100%',
                        }}
                      >
                        {renderUnit(unit)}
                        {actor && (
                          <BattleBuffBar
                            unit={actor}
                            snapshot={reportSnapshot}
                            time={result.duration}
                          />
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            )}
          </Box>
          <Divider />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, px: 3, py: 2 }}>
            <Box sx={{ flexGrow: 1, flexBasis: 0, minWidth: 250 }}>
              <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center', mb: 1 }}>
                {t('Battle arts used')}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {arts.map(([name, count]) => (
                  <GameTooltip
                    key={name}
                    placement="avoid"
                    provider={() => artTooltip(name, units)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {renderArtIcon(name)}
                      <Typography sx={{ flexGrow: 1 }}>
                        {t(artMap[name]?.displayName ?? name)}
                      </Typography>
                      <Typography sx={{ fontSize: '120%', fontWeight: 600 }}>
                        {t('x{count}', { count })}
                      </Typography>
                    </Box>
                  </GameTooltip>
                ))}
                {!arts.length && <Typography sx={{ textAlign: 'center' }}>{t('None')}</Typography>}
              </Box>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box sx={{ flexGrow: 1, flexBasis: 0, minWidth: 250 }}>
              <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center', mb: 1 }}>
                {t('{name} Statistics', { name: selectedName })}
              </Typography>
              <Typography sx={{ textAlign: 'center', mb: 1 }}>
                {t('Battle ended after {time}s.', { time: result.duration.toFixed(1) })}
              </Typography>
              <Box component="dl" sx={{ m: 0 }}>
                {[...metrics, ...additionalStats].map(({ key, label }) => (
                  <Box
                    key={key}
                    sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.5 }}
                  >
                    <Typography component="dt">{t(label)}</Typography>
                    <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>
                      {formatNumber(totals[key])}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
      {graph && (
        <StatGraphDialog
          title={graph.title}
          legendLabel={t(breakdownMode === 'arts' ? 'Battle arts' : 'Contributors')}
          pointLabel={t('Time')}
          xAxisLabel={t('Time (s)')}
          yAxisLabel={graph.title}
          series={graph.series}
          points={graph.points}
          onClose={() => setGraph(undefined)}
        />
      )}
    </GameDialog>
  );
}
