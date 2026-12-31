import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { cssVariableStyle } from '../../util/inlineStyles';
import { formatNumber } from '../../util/formatNumber';
import { useState } from 'react';
import { Avatar, Box, Typography, Divider, Tab, useTheme } from '@mui/material';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import {
  CurrentCombatState,
  StanceTracking,
  CombatRoundSnapshot,
  CombatEntityRoundSnapshot,
  CombatBuffSnapshot,
} from '../../types/combat';
import type { CombatEffectTracking } from '../../types/entity';
import { StatGraphDialog, StatGraphSeries } from '../../components/game/StatGraphDialog';
import { CombatEntity } from '../../types/entity';
import { GameDialog } from '../../components/game/GameDialog';
import {
  ResultStatistics,
  ResultStatisticColumn,
  ResultStatisticEntry,
} from '../../components/game/ResultStatistics';
import ItemComponent from '../../components/game/ItemComponent';
import { BuffIcon } from '../../components/game/BuffIcon';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { unknownItem } from '../../data/items/unknownItem';
import { unknownTechnique } from '../../data/techniques/none/unknownTechnique';
import { getBuffCategory } from '../../util/buffCategory';
import {
  realmToName,
  realmToTier,
  physicalStatistics,
  physicalStatToName,
  techniqueElements,
  elementToName,
} from '../../types';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { getFullItem } from '../../util/getFullItem';
import { techniqueFromKnown } from '../../util/techniqueFromKnown';
import { getEffectivePhysicalStats } from '../../util/getEffectivePhysicalStats';
import type { Technique } from '../../types/technique';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { t } from '../../util/translation';

interface CombatCompleteStatsDialogProps {
  combatState: CurrentCombatState;
  onClose: () => void;
}

/** Numeric metrics on CombatEffectTracking that each results column graphs. */
type MetricKey =
  'damage' | 'damageToHealth' | 'barrier' | 'healing' | 'temphp' | 'damageTaken' | 'intercepted';

/** Placeholder for rounds where no enemy snapshot was captured (legacy saves or
 *  the moment just after a phase transition began). */
const EMPTY_ENEMY_SNAPSHOT: CombatEntityRoundSnapshot = {
  effectTracking: {},
  buffStacks: {},
  hp: 0,
  maxhp: 0,
  barrier: 0,
  maxbarrier: 0,
};

/** Sum cumulative effect tracking and buff stacks across several entity snapshots. */
const mergeEntitySnapshots = (snaps: CombatEntityRoundSnapshot[]): CombatEntityRoundSnapshot => {
  const effectTracking: Record<string, CombatEffectTracking> = {};
  const buffStacks: Record<string, CombatBuffSnapshot> = {};
  let hp = 0;
  let maxhp = 0;
  let barrier = 0;
  let maxbarrier = 0;
  for (const snap of snaps) {
    for (const [key, value] of Object.entries(snap.effectTracking)) {
      const existing = effectTracking[key];
      if (existing) {
        existing.damage += value.damage;
        existing.damageToHealth += value.damageToHealth;
        existing.healing += value.healing;
        existing.barrier += value.barrier;
        existing.temphp += value.temphp;
        existing.damageTaken += value.damageTaken;
        existing.intercepted += value.intercepted;
      } else {
        effectTracking[key] = { ...value };
      }
    }
    for (const [name, value] of Object.entries(snap.buffStacks)) {
      const existing = buffStacks[name];
      if (existing) existing.stacks += value.stacks;
      else buffStacks[name] = { ...value };
    }
    hp += snap.hp ?? 0;
    maxhp += snap.maxhp ?? 0;
    barrier += snap.barrier ?? 0;
    maxbarrier += snap.maxbarrier ?? 0;
  }
  return { effectTracking, buffStacks, hp, maxhp, barrier, maxbarrier };
};

export const CombatCompleteStatsDialog: React.FC<CombatCompleteStatsDialogProps> = ({
  combatState,
  onClose,
}) => {
  const actualCombatState = useSelector((state: RootState) => state.combat);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const effectivePhysicalStats = combatState.player
    ? getEffectivePhysicalStats(combatState.player.physicalStats, breakthrough)
    : undefined;
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  // Party members for tab display: the live survivors plus any members that
  // died this combat (retained in fallenParty), ordered by their stable
  // partyMemberIndex so a fallen member holds the slot it fought in and still
  // gets a tab with its final damage stats.
  const partyMembers = [
    ...(combatState.playerState?.party ?? []),
    ...(combatState.playerState?.fallenParty ?? []),
  ].sort((a, b) => (a.partyMemberIndex ?? 0) - (b.partyMemberIndex ?? 0));
  const hasParty = partyMembers.length > 0;

  // Tab state: 0 = combined, 1 = player, 2+ = party members, last = enemy
  const [selectedTab, setSelectedTab] = useState(0);

  const roundSnapshots = combatState.roundSnapshots ?? [];
  const hasSnapshots = roundSnapshots.length > 0;
  const hasEnemySnapshots = roundSnapshots.some((s) => s.enemy !== undefined);

  // The enemy is an extra tab appended after all player-side tabs. Selecting it
  // swaps the entire results body (stat columns, stances, statistics) to the
  // enemy's data. Without a party the tabs are simply [Player, Enemy].
  const enemyEntity = combatState.enemyState;
  const hasEnemyData = !!enemyEntity || hasEnemySnapshots;
  const enemyTabIndex = hasParty ? partyMembers.length + 2 : 1;
  const isShowingEnemy = hasEnemyData && selectedTab === enemyTabIndex;
  const enemyTabLabel = enemyEntity?.displayName
    ? t(enemyEntity.displayName)
    : enemyEntity?.name
      ? t(enemyEntity.name)
      : t('Enemy');

  // Whether round-by-round graphs can be opened for the current tab.
  const canGraph = isShowingEnemy ? hasEnemySnapshots : hasSnapshots;

  // Get combined effect tracking from all player-side combatants
  const getCombinedEffectTracking = (): Record<string, CombatEffectTracking> => {
    const combined: Record<string, CombatEffectTracking> = {};

    // Add player's effect tracking
    const playerTracking = combatState.playerState?.effectTracking ?? {};
    for (const [key, value] of Object.entries(playerTracking)) {
      combined[key] = { ...value };
    }

    // Add party members' effect tracking
    for (const member of partyMembers) {
      const memberTracking = member.effectTracking ?? {};
      for (const [key, value] of Object.entries(memberTracking)) {
        if (combined[key]) {
          combined[key] = {
            ...combined[key],
            damage: combined[key].damage + value.damage,
            damageToHealth: combined[key].damageToHealth + (value.damageToHealth ?? 0),
            healing: combined[key].healing + value.healing,
            barrier: combined[key].barrier + value.barrier,
            temphp: (combined[key].temphp ?? 0) + (value.temphp ?? 0),
            damageTaken: combined[key].damageTaken + (value.damageTaken ?? 0),
            intercepted: (combined[key].intercepted ?? 0) + (value.intercepted ?? 0),
          };
        } else {
          combined[key] = { ...value };
        }
      }
    }

    return combined;
  };

  // Get effect tracking for the currently selected tab
  const getSelectedEffectTracking = (): Record<string, CombatEffectTracking> => {
    if (isShowingEnemy) {
      return combatState.enemyState?.effectTracking ?? {};
    }
    if (!hasParty || selectedTab === 0) {
      // Combined stats (or no party)
      return hasParty
        ? getCombinedEffectTracking()
        : (combatState.playerState?.effectTracking ?? {});
    } else if (selectedTab === 1) {
      // Player only
      return combatState.playerState?.effectTracking ?? {};
    } else {
      // Party member (index = selectedTab - 2)
      const memberIndex = selectedTab - 2;
      return partyMembers[memberIndex]?.effectTracking ?? {};
    }
  };

  // Get stance tracking for the currently selected tab
  const getSelectedStanceTracking = (): Record<string, StanceTracking> => {
    if (isShowingEnemy) {
      return combatState.enemyStanceTracking ?? {};
    }
    if (!hasParty || selectedTab === 0) {
      // Combined: merge player and party stances
      const combined: Record<string, StanceTracking> = {
        ...(combatState.stanceTracking ?? {}),
      };
      if (combatState.partyStanceTracking) {
        for (const memberStances of Object.values(combatState.partyStanceTracking)) {
          for (const [key, value] of Object.entries(memberStances)) {
            if (combined[key]) {
              combined[key] = {
                ...combined[key],
                count: combined[key].count + value.count,
              };
            } else {
              combined[key] = { ...value };
            }
          }
        }
      }
      return combined;
    } else if (selectedTab === 1) {
      // Player only
      return combatState.stanceTracking ?? {};
    } else {
      // Party member. partyStanceTracking is keyed by the member's stable
      // partyMemberIndex (see updatePlayerStance), so resolve it from the member
      // rather than its position in the tab list.
      const member = partyMembers[selectedTab - 2];
      const trackingKey = member?.partyMemberIndex ?? selectedTab - 2;
      return combatState.partyStanceTracking?.[trackingKey] ?? {};
    }
  };

  // Get the selected entity for stats display
  const getSelectedEntity = (): CombatEntity | undefined => {
    if (isShowingEnemy) {
      return combatState.enemyState;
    }
    if (!hasParty || selectedTab === 0 || selectedTab === 1) {
      return combatState.playerState;
    } else {
      const memberIndex = selectedTab - 2;
      return partyMembers[memberIndex];
    }
  };

  // Check if currently showing player (for player-specific stats like equipment)
  const isShowingPlayer = !isShowingEnemy && (!hasParty || selectedTab === 0 || selectedTab === 1);

  // Sum a single metric across every effect on the selected tab to gate column visibility.
  const getMetricTotal = (selector: (tracking: CombatEffectTracking) => number): number => {
    const tracking = getSelectedEffectTracking();
    let total = 0;
    for (const entry of Object.values(tracking)) {
      total += selector(entry);
    }
    return total;
  };

  // Which round-by-round graph (if any) is open. All graphs read from the
  // currently selected tab's snapshot side (player-side or enemy) via
  // getTabEntitySnapshot, so no explicit target is needed.
  const [graph, setGraph] = useState<
    | { kind: 'effect'; metric: MetricKey; title: string }
    | { kind: 'buff' }
    | { kind: 'health' }
    | null
  >(null);

  // Resolve the entity snapshot for the currently selected tab (merging for
  // "Combined", or the enemy snapshot when the enemy tab is active).
  const getTabEntitySnapshot = (snap: CombatRoundSnapshot): CombatEntityRoundSnapshot => {
    if (isShowingEnemy) {
      return snap.enemy ?? EMPTY_ENEMY_SNAPSHOT;
    }
    if (!hasParty || selectedTab === 0) {
      return hasParty
        ? mergeEntitySnapshots([snap.player, ...Object.values(snap.party)])
        : snap.player;
    } else if (selectedTab === 1) {
      return snap.player;
    }
    const memberIndex = selectedTab - 2;
    const partyId = partyMembers[memberIndex]?.partyId ?? String(memberIndex);
    return snap.party[partyId] ?? EMPTY_ENEMY_SNAPSHOT;
  };

  // Build one line per effect: cumulative metric value at each round.
  const buildEffectSeries = (metric: MetricKey): StatGraphSeries[] => {
    const tabSnaps = roundSnapshots.map(getTabEntitySnapshot);
    if (tabSnaps.length === 0) return [];
    const last = tabSnaps[tabSnaps.length - 1];
    // Cumulative metrics only grow, so a nonzero final total means the effect ever contributed.
    return Object.entries(last.effectTracking)
      .filter(([, value]) => value[metric])
      .map(([key, value]) => ({
        key,
        label: t(key),
        icon: value.icon,
        values: tabSnaps.map((s) => s.effectTracking[key]?.[metric] ?? 0),
      }));
  };

  // Build one line per buff: stacks held at each round.
  const buildBuffSeries = (): StatGraphSeries[] => {
    const tabSnaps = roundSnapshots.map(getTabEntitySnapshot);
    const names = new Set<string>();
    for (const s of tabSnaps) {
      for (const [name, v] of Object.entries(s.buffStacks)) {
        if (v.stacks > 0) names.add(name);
      }
    }
    return [...names].map((name) => {
      const sample = tabSnaps.find((s) => s.buffStacks[name])?.buffStacks[name];
      return {
        key: name,
        label: sample?.displayName ? t(sample.displayName) : t(name),
        icon: sample?.icon,
        values: tabSnaps.map((s) => s.buffStacks[name]?.stacks ?? 0),
      };
    });
  };

  // Build HP / max HP / barrier / max barrier lines for the currently selected tab.
  const buildHealthSeries = (): StatGraphSeries[] => {
    const tabSnaps = roundSnapshots.map(getTabEntitySnapshot);
    return [
      {
        key: 'hp',
        label: t('Health', {}, 'stat'),
        values: tabSnaps.map((s) => s.hp ?? 0),
      },
      {
        key: 'maxhp',
        label: t('Max Health', {}, 'stat'),
        values: tabSnaps.map((s) => s.maxhp ?? 0),
      },
      {
        key: 'barrier',
        label: t('Barrier', {}, 'stat'),
        values: tabSnaps.map((s) => s.barrier ?? 0),
      },
      {
        key: 'maxbarrier',
        label: t('Max Barrier', {}, 'stat'),
        values: tabSnaps.map((s) => s.maxbarrier ?? 0),
      },
    ];
  };

  const renderStatsColumn = (
    title: string,
    colour: string,
    metric: MetricKey,
    selector: (tracking: CombatEffectTracking) => number,
  ) => {
    // Show effects based on selected tab
    const effectTracking = getSelectedEffectTracking();
    const filtered = Object.entries(effectTracking).filter((e) => selector(e[1]));
    filtered.sort((a, b) => selector(b[1]) - selector(a[1]));

    const total = filtered.map((e) => selector(e[1])).reduce((p, c) => p + c, 0);

    return (
      <ResultStatisticColumn
        key={metric}
        title={title}
        total={total}
        onGraph={canGraph ? () => setGraph({ kind: 'effect', metric, title }) : undefined}
      >
        {filtered.map(([name, tracking]) => (
          <GameTooltip
            key={name}
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t(name)}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box>
              <ResultStatisticEntry
                name={t(name)}
                icon={
                  <Avatar
                    src={tracking.icon}
                    sx={{ width: 28, height: 28, border: '1px outset gold' }}
                    style={{ background: tracking.background }}
                  />
                }
                value={selector(tracking)}
                total={total}
                colour={colour}
              />
            </Box>
          </GameTooltip>
        ))}
        {!filtered.length && (
          <Typography sx={{ fontSize: '90%', color: 'text.secondary' }}>{t('None')}</Typography>
        )}
      </ResultStatisticColumn>
    );
  };

  const selectedEntity = getSelectedEntity();
  const hpPercentage = selectedEntity
    ? (selectedEntity.stats.hp / selectedEntity.stats.maxhp) * 100
    : 0;
  const enemyPercentage = combatState.enemyState
    ? (combatState.enemyState.stats.hp / combatState.enemyState.stats.maxhp) * 100
    : 0;

  // Opponent used when rendering technique tooltips for the selected side.
  const stanceOpponent = isShowingEnemy ? combatState.playerState : combatState.enemyState;

  // Map enemy stance-technique names to the actual (enhanced) Technique objects
  // the enemy ran, so the enemy tab's stance list renders real avatars/tooltips.
  // Include every phase because stance tracking can contain techniques used
  // before the enemy transitioned into its current phase.
  const enemyTechniqueByName = new Map<string, Technique>();
  for (const enemy of combatState.enemies) {
    for (const stance of enemy.stances ?? []) {
      for (const tech of stance.techniques) {
        enemyTechniqueByName.set(tech.name, tech);
      }
    }
    for (const phase of enemy.phases ?? []) {
      for (const stance of phase.stances ?? []) {
        for (const tech of stance.techniques) {
          enemyTechniqueByName.set(tech.name, tech);
        }
      }
    }
  }
  for (const phase of combatState.allPhases ?? []) {
    for (const stance of phase.stances ?? []) {
      for (const tech of stance.techniques) {
        enemyTechniqueByName.set(tech.name, tech);
      }
    }
  }
  for (const stance of combatState.enemyState?.stances ?? []) {
    for (const tech of stance.techniques) {
      enemyTechniqueByName.set(tech.name, tech);
    }
  }
  // Resolve a stance-technique name to its Technique for the current tab.
  const resolveStanceTechnique = (name: string): Technique => {
    if (isShowingEnemy) {
      return enemyTechniqueByName.get(name) ?? techniqueFromKnown({ name });
    }
    return techniqueFromKnown(
      isShowingPlayer
        ? (combatState.player?.knownTechniques.find((k) => k.name === name) ?? {
            name,
          })
        : { name },
    );
  };

  return (
    <GameDialog
      id="combat-results"
      showBackdrop
      removePad
      onClose={() => onClose()}
      height="90vh"
      width="xl"
      title={t('Combat Results')}
    >
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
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
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {(hasParty || hasEnemyData) && (
              <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 5 }}>
                <ScrollableTabs
                  value={selectedTab}
                  onChange={(_, newValue: number) => setSelectedTab(newValue)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    '& .MuiTab-root': {
                      color: 'var(--afnm-combatcompletestatsdialog-23-0)',
                      fontFamily: 'normalFont',
                      fontWeight: 'bold',
                      '&.Mui-selected': {
                        color: 'var(--afnm-combatcompletestatsdialog-23-1)',
                      },
                    },
                    '& .MuiTabs-indicator': {
                      backgroundColor: 'var(--afnm-combatcompletestatsdialog-23-2)',
                    },
                  }}
                  style={cssVariableStyle({
                    '--afnm-combatcompletestatsdialog-23-0': isDarkMode ? '#D4AF37' : '#8B6914',
                    '--afnm-combatcompletestatsdialog-23-1': isDarkMode ? '#FFD700' : '#6B4423',
                    '--afnm-combatcompletestatsdialog-23-2': isDarkMode ? '#FFD700' : '#6B4423',
                  })}
                >
                  {[
                    ...(hasParty ? [<Tab key="combined" label={t('Combined')} />] : []),
                    <Tab key="player" label={t(combatState.playerState?.entityType ?? 'Player')} />,
                    ...partyMembers.map((member, index) => (
                      <Tab
                        key={`party-${index}`}
                        label={member.name ?? t('Party {num}', { num: index + 1 })}
                      />
                    )),
                    ...(hasEnemyData ? [<Tab key="enemy" label={enemyTabLabel} />] : []),
                  ]}
                </ScrollableTabs>
              </Box>
            )}
            <ResultStatistics>
              {renderStatsColumn(t('Damage'), '#c83737', 'damage', (e) => e.damage)}
              {renderStatsColumn(t('Barrier', {}, 'stat'), '#159c9c', 'barrier', (e) => e.barrier)}
              {renderStatsColumn(
                t('Healing', {}, 'combatStat'),
                '#399b40',
                'healing',
                (e) => e.healing,
              )}
              {renderStatsColumn(t('Temp Health'), '#bf973c', 'temphp', (e) => e.temphp ?? 0)}
              {renderStatsColumn(
                t('Damage Taken'),
                '#e58c24',
                'damageTaken',
                (e) => e.damageTaken ?? 0,
              )}
              {getMetricTotal((e) => e.intercepted ?? 0) > 0 &&
                renderStatsColumn(
                  t('Damage Intercepted'),
                  '#8a5cf6',
                  'intercepted',
                  (e) => e.intercepted ?? 0,
                )}
            </ResultStatistics>
            <Divider sx={{ mt: 1 }} />
            <Typography
              sx={{
                fontSize: '150%',
                fontWeight: 600,
                textAlign: 'center',
                mt: 1,
              }}
            >
              {actualCombatState.combatTitle
                ? t('Enemies: {title}', {
                    title: actualCombatState.combatTitle,
                  })
                : t('Enemies')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: '20px',
              }}
            >
              {combatState.kills.map((e) => (
                <Typography
                  sx={{
                    textDecoration: 'underline',
                    textDecorationSkipInk: 'none',
                    textUnderlineOffset: '-5px',
                  }}
                >
                  {t(e.displayName ?? e.name)}
                </Typography>
              ))}
              {(combatState.enemies?.length ?? 0) > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Typography>
                    {t(
                      combatState.enemies?.[0]?.displayName ?? combatState.enemies?.[0]?.name ?? '',
                    )}
                  </Typography>
                  <Box
                    sx={{
                      position: 'relative',
                      height: '20px',
                      width: '250px',
                      flexGrow: 1,
                      alignSelf: 'center',
                      ml: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        background: 'darkgrey',
                        borderRadius: '2px',
                      }}
                    />
                    <Box
                      style={{
                        width: enemyPercentage + '%',
                      }}
                      sx={{
                        height: '100%',
                        position: 'absolute',
                        background: 'grey',
                        transition: 'width 1s linear',
                        borderRight: '1px solid rgba(0,0,0,0.5)',
                      }}
                    />
                    <Box
                      style={{
                        width: enemyPercentage + '%',
                      }}
                      sx={{
                        height: '100%',
                        position: 'absolute',
                        background: 'orange',
                        transition: 'width 0.1s linear',
                        borderRight: '1px solid rgba(0,0,0,0.5)',
                      }}
                    />
                    <Box
                      sx={{
                        display: 'flex',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          fontWeight: 600,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {t('{hp} / {maxhp}', {
                          hp: formatNumber(combatState.enemyState?.stats.hp ?? 0),
                          maxhp: formatNumber(combatState.enemyState?.stats.maxhp ?? 0),
                        })}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        border: '1px solid black',
                        borderRadius: '2px',
                      }}
                    />
                  </Box>
                </Box>
              )}
            </Box>
            <Divider sx={{ mt: 1 }} />
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
                mt: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('Rounds Taken: {count}', { count: combatState.roundNum })}
                </Typography>
                {Object.values(getSelectedStanceTracking())
                  .sort((a, b) => b.count - a.count)
                  .map((e, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        mb: 2,
                        ml: 3,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontWeight: 600,
                          mb: '-5px',
                        }}
                      >
                        {isShowingEnemy && e.name.includes('_') && t(e.name) === e.name
                          ? t('Stance {number}', { number: idx + 1 })
                          : t(e.name)}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                        }}
                      >
                        {e.techniques
                          .map((name) => resolveStanceTechnique(name))
                          .filter((tech) => tech.name && tech.name !== unknownTechnique.name)
                          .map((tech, tidx) =>
                            selectedEntity && stanceOpponent ? (
                              <GameTooltip
                                key={tidx}
                                provider={() => (
                                  <TechniqueTooltip
                                    technique={tech}
                                    entity={selectedEntity}
                                    opponent={stanceOpponent}
                                  />
                                )}
                              >
                                <TechniqueAvatar
                                  technique={tech}
                                  entity={selectedEntity}
                                  size="medium"
                                  sx={{ mr: 0.5 }}
                                />
                              </GameTooltip>
                            ) : (
                              <TechniqueAvatar
                                key={tidx}
                                technique={tech}
                                entity={selectedEntity}
                                size="medium"
                                sx={{ mr: 0.5 }}
                              />
                            ),
                          )}
                        <Typography
                          sx={{
                            alignSelf: 'center',
                            fontSize: '120%',
                            fontWeight: 600,
                            ml: 1,
                          }}
                        >
                          {t('x{count}', { count: e.count })}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Box>
              <Divider orientation="vertical" sx={{ m: 1 }} />
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  mx: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('{name} Statistics', {
                    name: selectedEntity?.displayName
                      ? t(selectedEntity.displayName)
                      : selectedEntity?.name
                        ? t(selectedEntity.name)
                        : (selectedEntity?.entityType ?? t('Entity')),
                  })}
                </Typography>
                {combatState.noEnhancement && isShowingPlayer && (
                  <Typography
                    sx={{
                      textAlign: 'center',
                    }}
                  >
                    {t('Technique Enhancement Disabled')}
                  </Typography>
                )}
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={canGraph ? () => setGraph({ kind: 'buff' }) : undefined}
                  style={{
                    cursor: canGraph ? 'pointer' : 'default',
                  }}
                  data-afnm-combatcompletestatsdialog-style-59-0={canGraph ? 'true' : 'false'}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    alignSelf: 'flex-start',

                    '&:where([data-afnm-combatcompletestatsdialog-style-59-0="true"]):hover': {
                      color: 'gold',
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px',
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      color: 'inherit',
                    }}
                  >
                    {t('Buffs')}
                  </Typography>
                  {canGraph && <ShowChartIcon sx={{ fontSize: '120%', color: 'inherit' }} />}
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                  }}
                >
                  {selectedEntity?.buffs.map((e, i) => (
                    <BuffIcon
                      key={e.uniqueId ?? `${e.name}-${i}`}
                      buff={e}
                      entity={selectedEntity}
                      mr="3px"
                      category={getBuffCategory(e)}
                    />
                  ))}
                </Box>
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={canGraph ? () => setGraph({ kind: 'health' }) : undefined}
                  style={{
                    cursor: canGraph ? 'pointer' : 'default',
                  }}
                  data-afnm-combatcompletestatsdialog-style-64-0={canGraph ? 'true' : 'false'}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    mt: 2,

                    '&:where([data-afnm-combatcompletestatsdialog-style-64-0="true"]):hover': {
                      color: 'gold',
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px',
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      color: 'inherit',
                    }}
                  >
                    {t('Remaining Health')}
                  </Typography>
                  {canGraph && <ShowChartIcon sx={{ fontSize: '120%', color: 'inherit' }} />}
                </Box>
                <Box
                  sx={{
                    position: 'relative',
                    height: '20px',
                    maxHeight: '20px',
                    width: '100%',
                    flexGrow: 1,
                    alignSelf: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      background: 'darkgrey',
                      borderRadius: '2px',
                    }}
                  />
                  <Box
                    style={{
                      width: hpPercentage + '%',
                    }}
                    sx={{
                      height: '100%',
                      position: 'absolute',
                      background: 'grey',
                      transition: 'width 1s linear',
                      borderRight: '1px solid rgba(0,0,0,0.5)',
                    }}
                  />
                  <Box
                    style={{
                      width: hpPercentage + '%',
                    }}
                    sx={{
                      height: '100%',
                      position: 'absolute',
                      background: 'orange',
                      transition: 'width 0.1s linear',
                      borderRight: '1px solid rgba(0,0,0,0.5)',
                    }}
                  />
                  <Box
                    sx={{
                      display: 'flex',
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'white',
                        fontWeight: 600,

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t('{hp} / {maxhp}', {
                        hp: formatNumber(selectedEntity?.stats.hp ?? 0),
                        maxhp: formatNumber(selectedEntity?.stats.maxhp ?? 0),
                      })}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      border: '1px solid black',
                      borderRadius: '2px',
                    }}
                  />
                </Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Realm')}
                </Typography>
                <Typography>
                  {t(
                    `${realmToName[selectedEntity?.realm ?? 'qiCondensation']} (${realmToTier[selectedEntity?.realm ?? 'qiCondensation']})`,
                  )}
                </Typography>
                {isShowingPlayer && combatState.playerState?.entityType === 'Player' && (
                  <>
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mt: 2,
                      }}
                    >
                      {t('Physical Statistics')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      {physicalStatistics.map((e) => (
                        <Typography key={e}>
                          {t(physicalStatToName[e], {}, 'physicalStat')}:{' '}
                          <b>{effectivePhysicalStats?.[e]}</b>
                        </Typography>
                      ))}
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mt: 2,
                      }}
                    >
                      {t('Spiritual Roots')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      {techniqueElements
                        .filter((e) => e !== 'none')
                        .map((e) => (
                          <Typography key={e}>
                            {t(elementToName[e], {}, 'element')}:{' '}
                            <b>{combatState.player!.affinities[e]}</b>
                          </Typography>
                        ))}
                    </Box>
                  </>
                )}
                {isShowingPlayer && combatState.playerState?.entityType === 'Player' && (
                  <>
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mt: 2,
                      }}
                    >
                      {t('Equipment')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: '10px',
                      }}
                    >
                      {[
                        combatState.player!.clothing,
                        combatState.player!.mount,
                        ...combatState.player!.artefacts,
                        ...combatState.player!.talismans,
                      ]
                        .filter((e) => e !== undefined)
                        .map((e) => getFullItem(e!))
                        .filter((e) => e.name !== unknownItem.name)
                        .map((e, idx) => (
                          <GameTooltip
                            key={idx}
                            provider={() => (
                              <ItemTooltip
                                item={e}
                                equipped={undefined}
                                entity={createPlayerCombatEntity(combatState.player!, breakthrough)}
                                craftingEntity={createPlayerCraftingEntity(
                                  combatState.player!,
                                  breakthrough,
                                )}
                                player={combatState.player!}
                              />
                            )}
                          >
                            <Box>
                              <ItemComponent item={e} equipped={false} size="60px" />
                            </Box>
                          </GameTooltip>
                        ))}
                    </Box>
                  </>
                )}
                {!isShowingEnemy && (
                  <>
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mt: 2,
                      }}
                    >
                      {t('Items Used')}
                    </Typography>
                    {!combatState.pillTracking ||
                    Object.entries(combatState.pillTracking).length === 0 ? (
                      <Typography>
                        <i>{t('None')}</i>
                      </Typography>
                    ) : (
                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '20px',
                        }}
                      >
                        {Object.entries(combatState.pillTracking)
                          .sort((a, b) => b[1].stacks - a[1].stacks)
                          .map(([key, entry]) => {
                            const fullItem = getFullItem({
                              name: entry.name,
                              stacks: entry.stacks,
                              enchantment: entry.enchantment,
                              harmonyAugment: entry.harmonyAugment,
                              hiddenPotential: entry.hiddenPotential,
                            });
                            return (
                              <GameTooltip
                                key={key}
                                provider={() => (
                                  <ItemTooltip
                                    item={fullItem}
                                    equipped={undefined}
                                    entity={createPlayerCombatEntity(
                                      combatState.player!,
                                      breakthrough,
                                    )}
                                    craftingEntity={createPlayerCraftingEntity(
                                      combatState.player!,
                                      breakthrough,
                                    )}
                                    player={combatState.player!}
                                  />
                                )}
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                  }}
                                >
                                  <ItemComponent item={fullItem} equipped={false} size="60px" />
                                  <Typography
                                    sx={{
                                      ml: 1,
                                      fontSize: '120%',
                                      fontWeight: 600,
                                      alignSelf: 'center',
                                    }}
                                  >
                                    {t('x{count}', { count: entry.stacks })}
                                  </Typography>
                                </Box>
                              </GameTooltip>
                            );
                          })}
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
      {graph &&
        (graph.kind === 'effect' ? (
          <StatGraphDialog
            title={t('{name} by Round', { name: graph.title })}
            legendLabel={t('Effects')}
            pointLabel={t('Round', {}, 'combat')}
            series={buildEffectSeries(graph.metric)}
            onClose={() => setGraph(null)}
            showModeToggle
            xAxisLabel={t('Round', {}, 'combat')}
            yAxisLabel={graph.title}
            metricSwitcher={
              graph.metric === 'damage' || graph.metric === 'damageToHealth'
                ? {
                    options: [
                      { value: 'damage', label: t('All Damage') },
                      { value: 'damageToHealth', label: t('Health Damage') },
                    ],
                    current: graph.metric,
                    onChange: (value: string) => {
                      if (value === 'damage' || value === 'damageToHealth') {
                        setGraph({ ...graph, metric: value });
                      }
                    },
                  }
                : undefined
            }
          />
        ) : graph.kind === 'health' ? (
          <StatGraphDialog
            title={t('Health and Barrier by Round')}
            legendLabel={t('Stats')}
            pointLabel={t('Round', {}, 'combat')}
            series={buildHealthSeries()}
            onClose={() => setGraph(null)}
            xAxisLabel={t('Round', {}, 'combat')}
            yAxisLabel={t('Value')}
          />
        ) : (
          <StatGraphDialog
            title={t('Buff Stacks by Round')}
            legendLabel={t('Buffs')}
            pointLabel={t('Round', {}, 'combat')}
            series={buildBuffSeries()}
            onClose={() => setGraph(null)}
            xAxisLabel={t('Round', {}, 'combat')}
            yAxisLabel={t('Stacks')}
          />
        ))}
    </GameDialog>
  );
};
