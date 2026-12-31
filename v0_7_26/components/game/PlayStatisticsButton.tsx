import { formatRealmMetricCharacter } from '../../util/realmMetrics';
import { realms, realmToName } from '../../types/realm';
import { getMineConfig } from '../../data/mine/mineConfigs';
import { PlayDaysSummary } from './PlayDaysSummary';
import { PlayActivityChart, WrappedOverview, WrappedRecordSection } from './WrappedOverview';
import { CombatWrappedHighlights } from './CombatWrappedHighlights';
import { rarities, rarityToNameOnly } from '../../types/rarity';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { GameButton } from '../mui/GameButton';
import { GameDialog } from './GameDialog';
import { readMetricYears, type MetricYear } from '../../util/playerMetrics';
import { t, trPlural } from '../../util/translation';

function readable(key: string) {
  const words = key
    .replace(/Ms$/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function metricLabel(group: string, label: string) {
  if (group === 'mineNodesExplored') {
    return t(getMineConfig(label)?.locationName ?? readable(label));
  }
  if (group === 'shortestRealmDaysByCharacter' || group === 'realmDaysByCharacter') {
    return t('{name}, {realm}', realmRecordLabel(label));
  }
  return label
    .split('/')
    .map((part) => t(readable(part)))
    .join(' / ');
}

function realmRecordLabel(key: string) {
  const separator = key.lastIndexOf('/');
  const character = key.slice(0, separator);
  const realm = key.slice(separator + 1);
  return { name: formatRealmMetricCharacter(character), realm: t(readable(realm)) };
}

function realmDuration(days: number) {
  return t('{years}y {months}m {days}d', {
    years: Math.floor(days / 360),
    months: Math.floor(days / 30) % 12,
    days: days % 30,
  });
}

function duration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map(pad)
    .join(':');
}

function metricValue(key: string, value: number) {
  if (
    key === 'realmDays' ||
    key === 'realmDaysByCharacter' ||
    key === 'shortestRealmDays' ||
    key === 'shortestRealmDaysByCharacter'
  ) {
    return realmDuration(value);
  }
  if (key.endsWith('Percent'))
    return t('{value}%', { value: value.toLocaleString(undefined, { maximumFractionDigits: 2 }) });
  if (key.endsWith('Seconds')) return duration(value * 1000);
  return key.endsWith('Ms')
    ? duration(value)
    : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function sumYears(years: MetricYear[]): MetricYear {
  const totals: Record<string, number> = Object.create(null);
  const records: Record<string, number> = Object.create(null);
  const minimums: Record<string, number> = Object.create(null);
  for (const year of years) {
    for (const [key, value] of Object.entries(year.totals))
      totals[key] = (totals[key] ?? 0) + value;
    for (const [key, value] of Object.entries(year.records))
      records[key] = Math.max(records[key] ?? 0, value);
    for (const [key, value] of Object.entries(year.minimums ?? {}))
      minimums[key] = Math.min(minimums[key] ?? value, value);
  }
  return { totals, records, minimums };
}

const hoursToRarity = (hours: number) =>
  rarities[[1, 10, 50, 100, 500].filter((threshold) => hours >= threshold).length];

// Cosmetic record tiers. Timers use hours, and count thresholds scale with the
// frequency of the activity. Realm duration and percentages retain their units.
const recordTiers: Record<string, readonly number[]> = {
  battlesFought: [10, 50, 200, 1000, 5000],
  techniquesUsed: [10, 100, 500, 2500, 10000],
  dualCultivations: [2, 5, 15, 50, 100],
  sparsByOpponent: [2, 5, 15, 50, 100],
  enemiesDefeated: [5, 20, 100, 250, 1000],
  itemsCrafted: [5, 25, 100, 500, 2000],
  herbsHarvested: [10, 50, 250, 1000, 5000],
  mineNodesExplored: [10, 50, 200, 500, 1000],
  higherRealmEnemiesDefeated: [1, 3, 10, 30, 100],
  missionsHandedIn: [5, 25, 100, 250, 500],
  firmamentIncursionsRepelled: [2, 5, 15, 50, 100],
};

function RecordValue({ metric, value }: { metric: string; value: number }) {
  const thresholds = Object.hasOwn(recordTiers, metric) ? recordTiers[metric] : undefined;
  const rarity = metric.endsWith('Ms')
    ? hoursToRarity(value / 3600000)
    : thresholds && rarities[thresholds.filter((limit) => value >= limit).length];
  return (
    <dd>
      {metricValue(metric, value)}
      {rarity && (
        <Typography
          component="span"
          variant="caption"
          className="wrapped-record-tier"
          sx={{ ml: 1 }}
        >
          {t(rarityToNameOnly[rarity])}
        </Typography>
      )}
    </dd>
  );
}

function MetricGroup({
  group,
  rows,
  total,
  searching,
}: {
  group: string;
  rows: [string, number][];
  total?: number;
  searching: boolean;
}) {
  const [open, setOpen] = useState(group === '');
  return (
    <details
      open={searching || open}
      onToggle={(event) => {
        if (!searching) setOpen(event.currentTarget.open);
      }}
    >
      <summary>
        {group ? t(readable(group)) : t('Personal records and totals')}
        {total !== undefined && <> ({metricValue(group, total)})</>}
      </summary>
      {(searching || open) && (
        <Box
          component="dl"
          sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 0.5, pl: 2 }}
        >
          {rows.map(([label, value]) => (
            <div key={label} className="wrapped-record-row">
              <dt>{metricLabel(group, label)}</dt>
              <RecordValue metric={group || label} value={value} />
            </div>
          ))}
        </Box>
      )}
    </details>
  );
}

export function PlayStatisticsDialog({ onClose }: { onClose: () => void }) {
  const [years, setYears] = useState<Record<string, MetricYear>>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  useEffect(() => {
    let mounted = true;
    void readMetricYears()
      .then((data) => {
        if (!mounted) return;
        setYears(data);
      })
      .catch(() => {
        if (mounted) setFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  const stats = useMemo(() => years && sumYears(Object.values(years)), [years]);
  const { groups, groupTotals } = useMemo(() => {
    const groups = new Map<string, [string, number][]>();
    const groupTotals = new Map<string, number>();
    const minimumGroups = new Set(
      Object.keys(stats?.minimums ?? {}).map((key) => key.split('/')[0]),
    );
    for (const [key, value] of Object.entries({
      ...stats?.totals,
      ...stats?.records,
      ...stats?.minimums,
    })) {
      const separator = key.indexOf('/');
      const group = separator === -1 ? '' : key.slice(0, separator);
      if (group === 'playtimeByMonthMs') continue;
      if (group && stats && Object.hasOwn(stats.totals, key))
        groupTotals.set(group, (groupTotals.get(group) ?? 0) + value);
      const rows = groups.get(group) ?? [];
      rows.push([key.slice(separator + 1), value]);
      groups.set(group, rows);
    }
    for (const [group, rows] of groups) {
      rows.sort((a, b) => (minimumGroups.has(group) ? a[1] - b[1] : b[1] - a[1]));
    }
    return { groups, groupTotals };
  }, [stats]);
  const screens = groups.get('screenMs') ?? [];
  const playtime = groupTotals.get('screenMs') ?? 0;
  const deferredQuery = useDeferredValue(query);
  const search = deferredQuery.trim().toLocaleLowerCase();
  const matches = (label: string) => label.toLocaleLowerCase().includes(search);
  const visibleGroups = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([group, rows]): [string, [string, number][]][] => {
      if (!search || matches(group ? t(readable(group)) : t('Personal records and totals')))
        return [[group, rows]];
      const filtered = rows.filter(([label]) => matches(metricLabel(group, label)));
      return filtered.length ? [[group, filtered]] : [];
    });
  const favourite = groups.get('techniquesUsed')?.[0];
  const mine = groups.get('mineNodesExplored')?.[0];
  const rival = groups.get('sparsByOpponent')?.[0];
  const harvest = groups.get('herbsHarvested')?.[0];
  const crafted = groups.get('itemsCrafted')?.[0];
  const breakthroughAid = groups.get('companionBreakthroughAid')?.[0];
  const giftRecipient = groups.get('giftsGiven')?.[0];
  const deepestDelve = groups.get('highestDelveIntensity')?.[0];
  const accepted = stats?.totals.piLipRequestsAccepted ?? 0;
  const declined = stats?.totals.piLipRequestsDeclined ?? 0;
  const characterTimes = groups.get('shortestRealmDaysByCharacter');
  const fastestByRealm = realms.flatMap((realm) => {
    // Minimum groups are sorted shortest first, including same-day breakthroughs.
    const best = characterTimes?.find(([key]) => key.endsWith(`/${realm}`));
    const days = stats?.minimums?.[`shortestRealmDays/${realm}`] ?? best?.[1];
    if (days === undefined) return [];
    const name = best && best[1] === days ? realmRecordLabel(best[0]).name : undefined;
    return [{ realm, days, name }];
  });
  const toughestFurnaceTrial = groups.get('highestFurnaceTier')?.[0];
  const breakthroughs = groupTotals.get('majorBreakthroughs') ?? 0;
  const biggestHaul = stats?.records.largestPersonalExpeditionHaul ?? 0;
  const bestHarvest = stats?.records.mostHerbsInOneHarvest ?? 0;
  return (
    <GameDialog
      id="play-statistics"
      title={t('Play Statistics')}
      width="lg"
      removePad
      onClose={onClose}
      showBackdrop
    >
      <Box
        className="afnm-wrapped"
        sx={({ palette, typography }) => ({
          colorScheme: palette.mode,
          '--wrap-body-font': typography.fontFamily,
          '--wrap-heading-font': 'fancyFont, var(--wrap-body-font)',
          '--wrap-text': palette.text.primary,
          '--wrap-muted': palette.text.secondary,
          '--wrap-accent': palette.secondary.main,
          '--wrap-line': alpha(palette.text.primary, 0.25),
          '--wrap-surface': palette.background.paper,
          '--wrap-shadow': alpha(palette.common.black, palette.mode === 'dark' ? 0.65 : 0.24),
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          minHeight: 0,
          overflowY: 'auto',
        })}
      >
        {failed ? (
          t('Your local records could not be read.')
        ) : !years ? (
          t('Loading...')
        ) : (
          <>
            {!groups.size && <Typography>{t('No play has been recorded yet.')}</Typography>}
            {stats && groups.size > 0 && (
              <WrappedOverview
                year={stats}
                breakthroughs={breakthroughs}
                crafted={groupTotals.get('itemsCrafted') ?? 0}
                mineNodes={groupTotals.get('mineNodesExplored') ?? 0}
              />
            )}
            {stats && groups.size > 0 && (
              <section className="wrapped-archive" aria-labelledby="play-statistics-records-title">
                <h2 id="play-statistics-records-title">{t('Full records')}</h2>
                <div className="wrapped-archive-content">
                  {playtime > 0 && (
                    <PlayActivityChart
                      playtime={playtime}
                      screens={screens.slice(0, 5).map(([screen, ms]) => [t(readable(screen)), ms])}
                    />
                  )}
                  <div className="wrapped-record-columns wrapped-stories">
                    {Object.values(years).some((tracked) => tracked.playedDays) && (
                      <WrappedRecordSection title={t('Days on the mountain')}>
                        <PlayDaysSummary years={years} />
                      </WrappedRecordSection>
                    )}
                    {(fastestByRealm.length > 0 || breakthroughs > 0) && (
                      <WrappedRecordSection title={t('Realm breakthroughs')}>
                        {fastestByRealm.length > 0 && (
                          <Box sx={{ mb: 1 }}>
                            <Typography>{t('Fastest time in each realm')}</Typography>
                            {fastestByRealm.map(({ realm, days, name }) => (
                              <Box key={realm} sx={{ mt: 1 }}>
                                <Box
                                  sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
                                >
                                  <span>{t(realmToName[realm])}</span>
                                  <span>{realmDuration(days)}</span>
                                </Box>
                                {name && <Typography variant="body2">{name}</Typography>}
                              </Box>
                            ))}
                          </Box>
                        )}
                        {breakthroughs > 0 && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You broke into a new realm once.',
                                'You broke into a new realm {count} times.',
                                { count: breakthroughs },
                              ),
                            )}
                          </Typography>
                        )}
                      </WrappedRecordSection>
                    )}
                    {Boolean(
                      favourite ||
                      rival ||
                      stats.records.biggestHit ||
                      stats.records.biggestHeal ||
                      groups.has('closestTournamentFinalWinnerHpPercent') ||
                      groups.has('companionVictories') ||
                      groups.has('lethalEffects') ||
                      stats.totals.winsBelowFivePercentHealth ||
                      stats.totals.tacticalLastSurvivorVictories,
                    ) && (
                      <WrappedRecordSection title={t('Battles and rivals')}>
                        {favourite && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You used {technique} once.',
                                'You used {technique} {count} times. It was your favourite technique.',
                                {
                                  technique: t(readable(favourite[0])),
                                  count: favourite[1],
                                },
                              ),
                            )}
                          </Typography>
                        )}
                        {rival && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You sparred once with {name}.',
                                'Your most frequent sparring partner was {name}. You fought {count} bouts together.',
                                { name: t(readable(rival[0])), count: rival[1] },
                              ),
                            )}
                          </Typography>
                        )}
                        <CombatWrappedHighlights year={stats} />
                        {!!stats.totals.tacticalLastSurvivorVictories && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You won a tactical battle with just one ally left standing.',
                                'You won {count} tactical battles with just one ally left standing.',
                                { count: stats.totals.tacticalLastSurvivorVictories },
                              ),
                            )}
                          </Typography>
                        )}
                      </WrappedRecordSection>
                    )}
                    {(mine || biggestHaul > 0 || deepestDelve) && (
                      <WrappedRecordSection title={t('Beyond the sect')}>
                        {mine && (
                          <Typography>
                            {t('Your busiest mine was {mine}, with {count} new nodes explored.', {
                              mine: metricLabel('mineNodesExplored', mine[0]),
                              count: mine[1],
                            })}
                          </Typography>
                        )}
                        {biggestHaul > 0 && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You brought one item home from your best expedition.',
                                'You brought home {count} items from your best expedition.',
                                { count: biggestHaul },
                              ),
                            )}
                          </Typography>
                        )}
                        {deepestDelve && (
                          <Typography>
                            {t('Your highest delve intensity was {intensity} in {delve}.', {
                              intensity: deepestDelve[1],
                              delve: t(readable(deepestDelve[0])),
                            })}
                          </Typography>
                        )}
                      </WrappedRecordSection>
                    )}
                    {(crafted ||
                      harvest ||
                      bestHarvest > 0 ||
                      toughestFurnaceTrial ||
                      stats.records.largestAuctionPayout ||
                      (stats.totals.craftingOutsideRoomMs ?? 0) >= 60000) && (
                      <WrappedRecordSection title={t('Workshop and trade')}>
                        {crafted && (
                          <Typography>
                            {t('Your most-crafted item was {item} ({count} made).', {
                              item: t(readable(crafted[0])),
                              count: crafted[1],
                            })}
                          </Typography>
                        )}
                        {harvest && (
                          <Typography>
                            {t(
                              'You harvested {herb} more than any other herb ({count} gathered).',
                              {
                                herb: t(readable(harvest[0])),
                                count: harvest[1],
                              },
                            )}
                          </Typography>
                        )}
                        {bestHarvest > 0 && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'Your biggest garden harvest yielded one item.',
                                'Your biggest garden harvest yielded {count} items.',
                                { count: bestHarvest },
                              ),
                            )}
                          </Typography>
                        )}
                        {toughestFurnaceTrial && (
                          <Typography>
                            {t(
                              'In the Ten Thousand Flames Furnace, you cleared a tier {tier} {craft} trial.',
                              {
                                tier: toughestFurnaceTrial[1],
                                craft: t(readable(toughestFurnaceTrial[0])),
                              },
                            )}
                          </Typography>
                        )}
                        {!!stats.records.largestAuctionPayout && (
                          <Typography>
                            {t('Your best auction brought in {stones} spirit stones from sales.', {
                              stones: stats.records.largestAuctionPayout.toLocaleString(),
                            })}
                          </Typography>
                        )}
                        {(stats.totals.craftingOutsideRoomMs ?? 0) >= 60000 && (
                          <Typography>
                            {t('Time you could have spent in a crafting room')} ·{' '}
                            {duration(stats.totals.craftingOutsideRoomMs ?? 0)}
                          </Typography>
                        )}
                      </WrappedRecordSection>
                    )}
                    {(breakthroughAid || giftRecipient || accepted + declined > 0) && (
                      <WrappedRecordSection title={t('Companions')}>
                        {breakthroughAid && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You supplied {name} with breakthrough materials.',
                                'You supplied {name} with breakthrough materials {count} times.',
                                {
                                  name: t(readable(breakthroughAid[0])),
                                  count: breakthroughAid[1],
                                },
                              ),
                            )}
                          </Typography>
                        )}
                        {giftRecipient && (
                          <Typography>
                            {t(
                              trPlural(
                                'count',
                                'You gave a gift to {name}.',
                                'You gave {name} gifts {count} times, making them one of your favourite recipients.',
                                { name: t(readable(giftRecipient[0])), count: giftRecipient[1] },
                              ),
                            )}
                          </Typography>
                        )}
                        {accepted + declined > 0 && (
                          <Typography>
                            {t(
                              trPlural(
                                'total',
                                accepted
                                  ? 'You agreed to the request from Pi Lip.'
                                  : 'You turned down the request from Pi Lip.',
                                'Pi Lip made {total} requests. You accepted {accepted} and declined {declined}.',
                                { total: accepted + declined, accepted, declined },
                              ),
                            )}
                          </Typography>
                        )}
                      </WrappedRecordSection>
                    )}
                  </div>
                  <Typography variant="caption">
                    {t(
                      'Across your saves. Timers show days, hours, minutes and seconds of focused play.',
                    )}
                  </Typography>
                  {groups.has('realmDaysByCharacter') && (
                    <Typography variant="caption">
                      {t(
                        'Realm totals count in-game days since tracking began. Breakthrough records use dated realm entries in the character save.',
                      )}
                    </Typography>
                  )}
                  {groups.size > 0 && (
                    <section className="wrapped-records">
                      <h2>{t('Your records')}</h2>
                      <label>
                        {t('Find a record')}{' '}
                        <input
                          type="search"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                        />
                      </label>
                      {visibleGroups.length === 0 && groups.size > 0 && (
                        <Typography>{t('No matching records.')}</Typography>
                      )}
                      {visibleGroups.map(([group, rows]) => (
                        <MetricGroup
                          key={group}
                          group={group}
                          rows={rows}
                          total={groupTotals.get(group)}
                          searching={Boolean(search)}
                        />
                      ))}
                    </section>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </Box>
    </GameDialog>
  );
}

export function PlayStatisticsButton() {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ alignSelf: 'flex-end', mx: 2, mt: 1 }}>
      <GameButton onClick={() => setOpen(true)}>{t('Play Statistics')}</GameButton>
      {open && <PlayStatisticsDialog onClose={() => setOpen(false)} />}
    </Box>
  );
}
