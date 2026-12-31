import { z } from 'zod';
import { defineGameFlow } from '../../mcp/gameFlows';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { battleTutorialTargets } from '../../data/tutorial/sectBattleTutorial';
import { findQuestBattle } from '../../data/quests/sectBattleQuests';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import type { BattleFormation, BattleResult } from '../../types/battle';
import type { BattleRange } from '../../types/battleArt';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { realmToName } from '../../types/realm';
import { GameDialog } from '../../components/game/GameDialog';
import { useToast } from '../../components/game/useToast';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import {
  Close,
  Settings,
  PlayArrow,
  Pause,
  FastForward,
  SlowMotionVideo,
  ZoomIn,
  ZoomOut,
  CenterFocusStrong,
  OutlinedFlag,
  Replay,
  AssessmentOutlined,
  MenuBook,
  BarChart,
} from '@mui/icons-material';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameButton } from '../../components/mui/GameButton';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { SelectField } from '../../components/mui/SelectField';
import { Box, IconButton, TextField, Typography, useMediaQuery } from '@mui/material';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { useStickyState } from '../../components/hooks/useStickyState';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { t } from '../../util/translation';
import { formatNumber } from '../../util/formatNumber';
import { battleArtMap } from '../../data/battleArts/battleArts';
import { battleEncounters, autoBuildBattleFormation } from '../../battle/content';
import {
  assignedSectRaidRoster,
  eligibleSectRaidRoster,
  sectRaidContent,
} from '../../battle/sectRaids';
import { getPlayerBattleUnit } from '../../battle/playerProgression';
import {
  beginSectRaidBattle,
  refreshBattleReserve,
} from '../../battle/progressionCommands';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { createBattleStart, replayBattle } from '../../battle/replay';
import { getFullItem } from '../../util/getFullItem';
import type { BattleTreasureItem } from '../../types/item';
import { battlePressureTime, desperation, reinforcementRate, validDeploymentSize } from '../../battle/rules';
import { BattleRenderer } from '../../battle/renderer';
import type { BattleActor, BattleSnapshot } from '../../types/battleSimulation';
import {
  defaultBattleFormation,
  prepareBattle,
  saveBattleFormation,
  setBattleFormation,
} from '../../store/slices/battleSlice';
import { PreparationBattlefield, CombatBattlefield } from './Battlefield';
import { BattleSimulation } from '../../battle/simulation';
import {
  groupBattleRoster,
  battleBuildName,
  reconcileBattleFormation,
} from '../../battle/formationRoster';
import { BATTLE_RESERVES_WIDTH, BattleReserves } from './BattleReserves';
import type { PreparationBattlefieldHandle } from './Battlefield';
import { BattlePanel } from './BattlePanel';
import { SelectedBattleUnit } from './SelectedBattleUnit';
import { BattleUnitStats } from './BattleUnitStats';
import { BattleReportDetails } from './BattleReportDetails';
import type { BattleReportReplay } from '../../battle/report';
import { battleReportUnitName } from '../../battle/report';
import { preloadBattleIcons } from './preloadBattleIcons';
import { battlePartyLocation, getNearbyBattleRoster } from '../../battle/characterRoster';
import { initialBattleCamera } from '../../battle/camera';
import { useBattleCameraAnimation } from './useBattleCameraAnimation';
import { locationBattleArena } from '../../battle/arenas';
import { locationMap } from '../../data/locations/locations';
import { nineMountainSect } from '../../data/locations/sect/nineMountainSect';
import { BattleTreasures } from './BattleTreasures';
import { PlayerBattleArts } from './PlayerBattleArts';
import { eventBattleRewards } from '../../battle/rewards';
import {
  battleTreasureSlots,
  reconcileBattleTreasures,
  resolveOwnedBattleTreasures,
} from '../../battle/treasures';
import { completeBattle } from '../../store/slices/event/eventSlice';
import { useControllerActions } from '../../components/controller/useControllerActions';
import type { ControllerElementActions } from '../../components/controller/controllerTypes';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { battleFormationFlow } from '../../mcp/battleFormationFlow';

function BattleReport({
  result,
  actors,
  snapshot,
  replay,
  onPrepare,
}: {
  result: BattleResult;
  actors?: BattleActor[];
  snapshot?: BattleSnapshot;
  replay?: BattleReportReplay;
  onPrepare: () => void;
}) {
  const [showStats, setShowStats] = useState(false);
  const playSfx = usePlaySfx();
  const roster = replay?.initial.roster ?? [];
  const report = useRef<HTMLDivElement>(null);
  useControllerActions(report, {
    alternate: { label: t('View statistics'), run: () => setShowStats(true) },
    back: { label: t('Confirm'), run: onPrepare },
  });
  return (
    <GameDialog
      id="battle-result"
      title={t(
        result.outcome === 'victory'
          ? 'Victory'
          : result.outcome === 'defeat'
            ? 'Defeat'
            : 'Mutual Defeat',
      )}
      width="sm"
      height="60vh"
      showBackdrop
      removePad
    >
      <Box
        ref={report}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          mt: 2,
          minHeight: '0',
          paddingTop: '64px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            display: 'flex',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('View statistics')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              aria-label={t('View statistics')}
              onMouseEnter={() => playSfx('Hover')}
              onClick={() => {
                setShowStats(true);
                playSfx('ChangeTab');
              }}
            >
              <BarChart />
            </IconButton>
          </GameTooltip>
        </div>
        <h2
          style={{
            fontSize: '133.33%',
            fontWeight: 'normal',
            textAlign: 'center',
            margin: '0',
            padding: '0 20px',
          }}
        >
          {t('Battle ended after {time}s.', {
            time: result.duration.toFixed(1),
          })}
        </h2>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'safe center',
            flex: '1',
            minHeight: '0',
            overflow: 'auto',
            padding: '20px',
            fontSize: '86.67%',
            textAlign: 'center',
          }}
        >
          <div>
            {(!!result.rewards.money ||
              !!result.rewards.favour ||
              !!result.rewards.items.length) && (
              <>
                <h3
                  style={{
                    marginTop: '24px',
                    fontSize: '92.31%',
                    fontWeight: 'normal',
                    color: '#b6bc9c',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  {t('Rewards')}
                </h3>
                {!!result.rewards.money && (
                  <p>
                    <b
                      style={{
                        display: 'block',
                        fontSize: '415.38%',
                        fontWeight: 'normal',
                        color: '#f3d58b',
                        lineHeight: '1.2',
                      }}
                    >
                      {formatNumber(result.rewards.money)}
                    </b>
                    <span style={{ color: '#d7c695', fontSize: '107.69%' }}>
                      {t('Spirit Stones')}
                    </span>
                  </p>
                )}
                {!!result.rewards.favour && (
                  <p>
                    {t('{amount} Sect Favour', {
                      amount: formatNumber(result.rewards.favour),
                    })}
                  </p>
                )}
                {result.rewards.items.map((item, index) => (
                  <p key={index}>
                    {t('{amount} × {item}', {
                      amount: item.stacks ?? 1,
                      item: t(item.name),
                    })}
                  </p>
                ))}
              </>
            )}
            <h3
              style={{
                marginTop: '24px',
                fontSize: '92.31%',
                fontWeight: 'normal',
                color: '#b6bc9c',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              {t('Units')}
            </h3>
            <p>
              {t('{survivors} of {total} deployed units survived.', {
                survivors: result.units.filter((unit) => unit.rosterUnitId && unit.survived).length,
                total: result.units.filter((unit) => unit.rosterUnitId).length,
              })}
            </p>
            {result.units
              .filter((unit) => unit.consequence === 'lost')
              .map((unit) => (
                <p style={{ color: '#edbb83', fontSize: '92.31%' }} key={unit.unitId}>
                  {t('{unit}: {condition}', {
                    unit: battleReportUnitName(
                      unit,
                      actors?.find((actor) => actor.id === unit.unitId),
                      roster,
                    ),
                    condition: t('Lost', undefined, 'battleUnitStatus'),
                  })}
                </p>
              ))}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '20px',
            flexShrink: 0,
          }}
        >
          <GameButton
            data-controller-default="true"
            keybinding={showStats ? undefined : 'Enter'}
            onClick={onPrepare}
          >
            {t('Confirm')}
          </GameButton>
        </div>
      </Box>
      {showStats && (
        <BattleReportDetails
          result={result}
          actors={actors}
          snapshot={snapshot}
          replay={replay}
          onClose={() => setShowStats(false)}
        />
      )}
    </GameDialog>
  );
}

export function BattleScreen() {
  const playSfx = usePlaySfx();
  const { showToast } = useToast();
  const narrowScreen = useMediaQuery('(max-width: 1050px)');
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootState) => root.battles);
  const sect = useSelector((root: RootState) => root.sect);
  const player = useSelector((root: RootState) => root.player.player);
  const inventory = useSelector((root: RootState) => root.inventory.items);
  const characters = useSelector((root: RootState) => root.characters);
  const fallenStar = useSelector((root: RootState) => root.fallenStar);
  const { flags } = useGameFlags();
  const [selected, setSelected] = useState<string>(),
    [selectedActor, setSelectedActor] = useState<number>();
  const [selectedEnemy, setSelectedEnemy] = useState<number>();
  const battlefield = useRef<PreparationBattlefieldHandle>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const cameraState = useRef(initialBattleCamera());
  const renderer = useMemo(() => new BattleRenderer(), []);
  useEffect(() => renderer.retainResources(), [renderer]);
  const cameraControls = useBattleCameraAnimation(
    cameraState,
    viewport,
    state.active ? 0 : BATTLE_RESERVES_WIDTH,
  );
  const locationName = useSelector((root: RootState) => root.location.current);
  const [panel, setPanel] = useState<'setup' | 'stats'>();
  const [rangePreview, setRangePreview] = useState<
    { rosterUnitId: string; range: BattleRange } | undefined
  >();
  const [view, setView] = useState<{ id: string; snapshot: BattleSnapshot }>(),
    [withdraw, setWithdraw] = useState(0);
  const [paused, setPaused] = useState(true);
  const [speed, setSpeed] = useStickyState(1, 'BattlePlaybackSpeed');
  const nextFastSpeed = [2, 4, 8].find((candidate) => candidate > speed) ?? 2;
  const onPause = useCallback(() => setPaused(true), []);
  const [reportOpen, setReportOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showBattleArts, setShowBattleArts] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const [confirmPartialDeployment, setConfirmPartialDeployment] = useState(false);
  const [controllerMenu, setControllerMenu] = useState(false);
  const [formationName, setFormationName] = useState(
    state.formation.name === defaultBattleFormation.name
      ? t('Formation', undefined, 'formation')
      : state.formation.name,
  );
  const activeId = state.active?.id;
  const onFrame = useCallback(
    (snapshot: BattleSnapshot) => {
      if (activeId) setView({ id: activeId, snapshot });
    },
    [activeId],
  );
  const onError = useCallback(
    (message: string) => {
      if (!message) return;
      playSfx('Failed');
      showToast(message, 3500, 'error', { placement: 'top-center' });
    },
    [playSfx, showToast],
  );
  const raid = state.raid?.definition ?? findQuestBattle(state.raid?.id, state.raid?.realm);
  useEffect(() => {
    if (state.raid && !state.active) dispatch(refreshBattleReserve());
  }, [dispatch, state.raid, state.active, sect, characters, player.realm]);
  const roster = useMemo(
    () =>
      assignedSectRaidRoster(
        [
          getPlayerBattleUnit(player, state, flags),
          ...eligibleSectRaidRoster(sect, characters, flags),
          ...getNearbyBattleRoster(
            characters,
            flags,
            battlePartyLocation(state, locationName),
            fallenStar,
            sect,
            state.raid?.realm ?? state.realm,
            player.realm,
          ),
        ],
        state.raid,
        characters,
      ),
    [player, state, flags, sect, characters, locationName, fallenStar],
  );
  useLayoutEffect(() => {
    preloadBattleIcons([
      ...Object.values(battleArtMap).map((art) => art.icon),
      ...roster.flatMap((entry) =>
        Object.values(entry.unit.arts).flatMap((art) => (art ? [art.icon] : [])),
      ),
    ]);
  }, [roster]);
  const content = useMemo(
    () =>
      raid && state.raid
        ? sectRaidContent(raid, state.raid.realm, roster.length, state.raid.realmMode)
        : battleEncounters(state.realm),
    [raid, state.raid, state.realm, roster.length],
  );
  const availableTreasures = useMemo(
    () =>
      inventory
        .filter((item) => item.stacks > 0 && !!content.catalogue.treasures?.[item.name])
        .map(getFullItem)
        .filter((item): item is BattleTreasureItem => item.kind === 'battle_treasure'),
    [content, inventory],
  );
  const treasureFormation = useMemo(
    () => reconcileBattleTreasures(state.formation, availableTreasures),
    [state.formation, availableTreasures],
  );
  const sourceEncounter =
    content.encounters.find((entry) => entry.name === state.encounter) ?? content.encounters[0];
  const location =
    locationMap[
      sourceEncounter.location ??
        state.eventStateSnapshot?.locationOverride ??
        state.eventStateSnapshot?.gameEvent?.location ??
        locationName
    ] ?? nineMountainSect;
  const initial = state.active?.initial;
  const activeEncounter = initial?.encounter;
  const encounter = useMemo(
    () =>
      activeEncounter ?? {
        ...sourceEncounter,
        rewards: state.eventStateSnapshot
          ? eventBattleRewards(sourceEncounter.rewards)
          : sourceEncounter.rewards,
        background: location.image,
        location: location.name,
        arena: sourceEncounter.arena ?? locationBattleArena(location),
      },
    [sourceEncounter, activeEncounter, location, state.eventStateSnapshot],
  );
  const selectedEntry = roster.find((entry) => entry.id === selected);
  const groups = useMemo(
    () => groupBattleRoster(roster, state.formation),
    [roster, state.formation],
  );
  const selectedGroup = groups.find((group) =>
    group.members.some((member) => member.id === selected),
  );
  const preparation = !state.active;
  useEffect(() => {
    if (!preparation) return;
    const formation = reconcileBattleFormation(treasureFormation, roster);
    if (formation !== state.formation) dispatch(setBattleFormation(formation));
  }, [dispatch, preparation, roster, state.formation, treasureFormation]);
  const current = view?.id === activeId ? view?.snapshot : undefined;
  const result = state.active?.result;
  useDiscordPresence(
    result
      ? t('{outcome}: {name}', {
          outcome: t(
            result.outcome === 'victory'
              ? 'Victory'
              : result.outcome === 'defeat'
                ? 'Defeat'
                : 'Mutual Defeat',
          ),
          name: t(encounter.displayName ?? encounter.name),
        })
      : t(
          preparation
            ? 'Preparing for battle: {name}'
            : paused
              ? 'Battle paused: {name}'
              : 'Battling: {name}',
          { name: t(encounter.displayName ?? encounter.name) },
        ),
  );
  const liveUnit = current?.actors.find((unit) => unit.id === selectedActor);
  const preparationCatalogue = useMemo(
    () => ({
      ...content.catalogue,
      treasures: resolveOwnedBattleTreasures(
        content.catalogue.treasures ?? {},
        treasureFormation,
        availableTreasures,
      ),
    }),
    [content.catalogue, treasureFormation, availableTreasures],
  );
  const enemyPlacement =
    selectedEnemy === undefined ? undefined : encounter.enemies[selectedEnemy - 10000];
  const preparationSnapshot = useMemo(() => {
    if (!preparation || (!selectedEntry && !enemyPlacement)) return undefined;
    const definition =
      selectedEntry?.unit ?? (enemyPlacement && content.catalogue.enemies[enemyPlacement.unit]);
    if (!definition) return undefined;
    const position = selectedEntry
      ? (state.formation.units.find((unit) => unit.rosterUnitId === selectedEntry.id)?.position ?? {
          x: encounter.deploymentArea.x + encounter.deploymentArea.width / 2,
          y: encounter.deploymentArea.y + encounter.deploymentArea.depth / 2,
        })
      : enemyPlacement?.position;
    if (!position) return undefined;
    return BattleSimulation.previewDeployment(
      preparationCatalogue,
      encounter,
      definition,
      selectedEntry ? 'ally' : 'enemy',
      position,
      treasureFormation,
      selectedEntry?.id,
    );
  }, [
    preparation,
    selectedEntry,
    enemyPlacement,
    content.catalogue.enemies,
    state.formation.units,
    encounter,
    preparationCatalogue,
    treasureFormation,
  ]);
  const preview = selectedEntry ? preparationSnapshot?.actors[0] : undefined;
  const enemyPreview = enemyPlacement ? preparationSnapshot?.actors[0] : undefined;
  const deploymentReady = validDeploymentSize(state.formation, encounter.capacity);
  const time = current ? current.tick / 30 : 0;
  const pressureTime = current
    ? battlePressureTime(
        time,
        encounter.waves?.length ?? 0,
        current.waves.length,
        current.desperationStartTime,
      )
    : 0;
  const pressure = desperation(pressureTime);
  const pendingReinforcements = (encounter.waves ?? []).flatMap((wave, index) =>
    current?.waves.includes(index)
      ? []
      : [
          {
            ...wave,
            units: wave.units.slice(
              0,
              wave.units.length - (current?.reinforcementUsed?.[index] ?? 0),
            ),
          },
        ],
  );
  const reinforcementCount = pendingReinforcements.reduce(
    (count, arrival) => count + arrival.units.length,
    0,
  );
  const nextReinforcement = pendingReinforcements.reduce(
    (next, arrival) => Math.min(next, arrival.delay ?? Infinity),
    Infinity,
  );
  const nextBurst = pendingReinforcements[0]?.enemiesBelow;
  const nextReinforcementCount =
    nextBurst !== undefined
      ? pendingReinforcements[0].units.length
      : pendingReinforcements
          .filter((arrival) => arrival.delay === nextReinforcement)
          .reduce((count, arrival) => count + arrival.units.length, 0);
  const livingEnemies = current
    ? current.actors.filter(
        (unit) =>
          unit.side === 'enemy' && unit.hp > 0 && !unit.defeated && unit.ownerId === undefined,
      ).length
    : encounter.enemies.length;
  const reinforcementDelay =
    Math.max(0, nextReinforcement - (current?.reinforcementTime ?? time)) /
    reinforcementRate(encounter.enemies.length, livingEnemies);
  const launchBattle = () => {
    if (!deploymentReady) return;
    try {
      const initial = createBattleStart(
        content.catalogue,
        encounter,
        roster,
        treasureFormation,
        crypto.getRandomValues(new Uint32Array(1))[0],
        availableTreasures,
      );
      const snapshot = replayBattle(content.catalogue, initial).snapshot();
      const id = crypto.randomUUID();
      if (!dispatch(beginSectRaidBattle(id, initial))) {
        onError(
          t(
            'This deployment is no longer available. Return to the Mission Hall for an assignment.',
          ),
        );
        return;
      }
      setView({ id, snapshot });
      setPaused(false);
      setSelectedActor(
        selectedEnemy !== undefined
          ? snapshot.actors.filter((actor) => actor.side === 'enemy')[selectedEnemy - 10000]?.id
          : snapshot.actors.find(
              (actor) => actor.side === 'ally' && actor.rosterUnitId === selected,
            )?.id,
      );
      setPanel(undefined);
      setReportOpen(true);
      setWithdraw(0);
      playSfx('Confirm');
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : t('The battle could not start.'));
    }
  };
  const start = () => {
    if (!deploymentReady) return;
    if (state.formation.units.length < encounter.capacity) {
      setConfirmPartialDeployment(true);
    } else {
      launchBattle();
    }
  };
  const inspectedUnit = preparation ? (preview ?? enemyPreview) : liveUnit;
  const togglePanel = (next: 'setup' | 'stats') => {
    playSfx(panel === next ? 'DialogClose' : 'ChangeTab');
    setPanel(panel === next ? undefined : next);
  };
  const closePanel = () => {
    playSfx('DialogClose');
    setPanel(undefined);
  };
  const togglePaused = () => {
    playSfx(paused ? 'Confirm' : 'Cancel');
    setPaused(!paused);
  };
  const changeSpeed = (next: number) => {
    if (next !== speed) playSfx('SelectStance');
    setSpeed(next);
  };
  // Flight sounds follow the renderer. Preview motion stays silent.
  const updateFormation = (formation: BattleFormation) => {
    const previous = state.formation.units;
    const membershipChanged =
      previous.length !== formation.units.length ||
      formation.units.some(
        (unit) => !previous.some((old) => old.rosterUnitId === unit.rosterUnitId),
      );
    const positionsChanged = formation.units.some((unit) => {
      const old = previous.find((old) => old.rosterUnitId === unit.rosterUnitId);
      return old && (old.position.x !== unit.position.x || old.position.y !== unit.position.y);
    });
    if (!membershipChanged && positionsChanged) playSfx('SelectItem');
    dispatch(setBattleFormation(formation));
  };
  const clearSelection = () => {
    setSelected(undefined);
    setSelectedEnemy(undefined);
    setSelectedActor(undefined);
    setPanel(undefined);
  };
  const clearDeployment = () => {
    battlefield.current?.cancelPlacement();
    clearSelection();
    updateFormation({ ...state.formation, units: [] });
  };
  const autoPlaceFormation = () => {
    const formation = autoBuildBattleFormation(encounter, state.formation, roster);
    battlefield.current?.cancelPlacement();
    clearSelection();
    updateFormation(formation);
  };
  const returnToPreparation = () => {
    if (state.eventStateSnapshot && result) {
      dispatch(completeBattle())
      playSfx('ChangeTab');
      return;
    }
    playSfx('ChangeTab');
    setReportOpen(false);
    setPaused(true);
    dispatch(prepareBattle());
    setView(undefined);
    clearSelection();
  };
  const battleBack = () => {
    if (battlefield.current?.cancelPlacement()) {
      playSfx('Cancel');
      return;
    }
    if (panel) closePanel();
    else if (selected || selectedEnemy !== undefined || selectedActor !== undefined) {
      playSfx('ChangeTab', undefined, 0.5);
      clearSelection();
    } else if (!preparation && !result) togglePaused();
    else if (result) returnToPreparation();
  };
  const focusBattleControl = (selector: string) => {
    setControllerMenu(false);
    setPanel(undefined);
    // Let the controller restore the closing dialog's trigger before choosing
    // the destination requested by this menu.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target =
          screen.current?.querySelector<HTMLElement>(selector) ??
          (selector === '[data-battle-reserve]'
            ? screen.current?.querySelector<HTMLElement>('[data-battle-reserves] input')
            : undefined) ??
          screen.current?.querySelector<HTMLElement>('[data-battlefield]');
        target?.focus();
      }),
    );
  };
  const primaryLabel = t(preparation ? 'Fight' : result ? 'Continue' : paused ? 'Resume' : 'Pause');
  const cycleSpeed = () => changeSpeed(speed === 8 ? 0.5 : speed === 0.5 ? 1 : nextFastSpeed);
  const controllerActions: ControllerElementActions = {
    alternate: preparation
      ? { label: t('Auto place'), run: autoPlaceFormation }
      : {
          label: t('Playback speed'),
          run: cycleSpeed,
        },
    leftTrigger: {
      label: t('Battle controls'),
      run: () => {
        battlefield.current?.cancelPlacement();
        setPanel(undefined);
        setControllerMenu(true);
      },
    },
    rightTrigger:
      !preparation || deploymentReady
        ? {
            label: primaryLabel,
            run: preparation ? start : result ? returnToPreparation : togglePaused,
          }
        : undefined,
    back:
      panel ||
      selected ||
      selectedEnemy !== undefined ||
      selectedActor !== undefined ||
      !preparation
        ? {
            label: t(
              panel
                ? 'Close'
                : selected || selectedEnemy !== undefined || selectedActor !== undefined
                  ? 'Clear selection'
                  : result
                    ? 'Continue'
                    : paused
                      ? 'Resume'
                      : 'Pause',
            ),
            run: battleBack,
          }
        : undefined,
  };
  useControllerActions(screen, controllerActions);
  return (
    <OldPaper
      ref={screen}
      data-controller-scope="battle"
      data-controller-region="battle"
      data-controller-screen-actions
      style={{
        position: 'fixed',
        inset: '0',
        zIndex: '1000',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
      role="region"
      sx={(theme) => ({
        fontFamily: theme.typography.fontFamily,
        fontSize: theme.typography.fontSize,
        colorScheme: theme.palette.mode,
        '--battle-gold': theme.palette.secondary.main,
        '--battle-border': theme.palette.divider,
        backgroundImage: `linear-gradient(#00000073, #00000073), url("${encounter.background}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      })}
      aria-label={t('Battles', undefined, 'screenLabel')}
    >
      <GameFlowBinding flow={() => preparation ? battleFormationFlow({
        encounter,
        formation: state.formation,
        roster,
        treasures: availableTreasures,
        commit: (formation) => {
          battlefield.current?.cancelPlacement();
          clearSelection();
          setFormationName(formation.name);
          updateFormation(formation);
        },
      }) : undefined} />
      <GameFlowBinding flow={() => !preparation ? defineGameFlow(z.object({ paused: z.boolean(), speed: z.union([z.literal(0.5), z.literal(1), z.literal(2), z.literal(4), z.literal(8)]) }).strict(), {
        name: 'battle_simulation',
        description: 'Inspect the current battle actors and their mechanics. Set pause and playback speed together. Use target=state/path or optionId/path to page full details. Result continuation remains a separate action.',
        priority: 0,
        state: { paused, speed, result },
        options: [{ id: 'battle', kind: 'snapshot' }, ...(current?.actors ?? []).map(actor => ({ id: actor.id, name: actor.definition.name, side: actor.side, defeated: actor.defeated }))],
        optionDetails: option => {
          if (option.id === 'battle') return { tick: current?.tick, fields: current?.fields };
          const actor = current?.actors.find(entry => entry.id === option.id);
          return actor ? { actor } : {};
        },
        plan(input) {
          if (result) throw new Error('Battle has ended.');
          return { summary: input, commit: () => {
            if (paused !== input.paused) togglePaused();
            changeSpeed(input.speed);
          } };
        },
      }) : undefined} />
      <TutorialWrapper elementId={battleTutorialTargets.fillSquad}>
        <div ref={viewport} style={{ position: 'absolute', inset: '0' }}>
          {preparation ? (
            <PreparationBattlefield
              deploymentRef={battlefield}
              renderer={renderer}
              cameraState={cameraState}
              encounter={encounter}
              roster={roster}
              formation={state.formation}
              catalogue={content.catalogue}
              selected={selected}
              rangePreview={rangePreview}
              selectedEnemy={selectedEnemy}
              onEnemySelect={(id) => {
                setRangePreview(undefined);
                playSfx('ChangeTab', undefined, 0.5);
                setSelectedEnemy((previous) => (previous === id ? undefined : id));
                setSelected(undefined);
                setPanel((current) => (current === 'stats' ? current : undefined));
              }}
              onSelect={(id) => {
                setRangePreview(undefined);
                if (id !== selected || selectedEnemy !== undefined)
                  playSfx('ChangeTab', undefined, 0.5);
                setSelected(id);
                setSelectedEnemy(undefined);
                setPanel((current) => (current === 'stats' ? current : undefined));
              }}
              onFormation={updateFormation}
              onError={onError}
              controllerActions={controllerActions}
              onInspect={() => {
                battlefield.current?.cancelPlacement();
                setPanel('stats');
              }}
            />
          ) : (
            state.active && (
              <CombatBattlefield
                key={state.active.id}
                renderer={renderer}
                cameraState={cameraState}
                id={state.active.id}
                initial={state.active.initial}
                catalogue={content.catalogue}
                paused={paused}
                result={result}
                speed={speed}
                selected={selectedActor}
                rangePreview={rangePreview}
                onFrame={onFrame}
                onSelect={(id) => {
                  setRangePreview(undefined);
                  if (id !== selectedActor) playSfx('ChangeTab', undefined, 0.5);
                  setSelectedActor(id);
                  setPanel((current) => (current === 'stats' ? current : undefined));
                }}
                onError={onError}
                onPause={onPause}
                withdraw={withdraw}
                controllerActions={controllerActions}
                onInspect={() => setPanel('stats')}
              />
            )
          )}
          {preparation && (
            <div
              data-tutorial-bounds
              style={{
                position: 'absolute',
                left: BATTLE_RESERVES_WIDTH + 20,
                right: 20,
                top: 90,
                bottom: 200,
                pointerEvents: 'none',
              }}
            />
          )}
          <BattleTreasures
            viewport={viewport}
            camera={cameraState}
            encounter={encounter}
            snapshot={current}
            slots={
              current?.treasures ??
              battleTreasureSlots(
                initial?.treasures ??
                  resolveOwnedBattleTreasures(
                    content.catalogue.treasures ?? {},
                    treasureFormation,
                    availableTreasures,
                  ),
                initial?.formation.treasures ?? treasureFormation.treasures,
                encounter.treasures,
              )
            }
            owned={availableTreasures}
            formation={treasureFormation}
            onFormation={preparation ? updateFormation : undefined}
          />
        </div>
      </TutorialWrapper>
      <div
        style={{
          position: 'absolute',
          inset: '0',
          pointerEvents: 'none',
          background: 'linear-gradient(#17120b55, transparent 18%, transparent 80%, #17120b44)',
        }}
      />

      <header style={{ position: 'absolute', top: '16px', right: '64px' }}>
        <div
          role="group"
          aria-label={t('Battle controls')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <span id="battle-debug-control" style={{ display: 'contents' }} />
          {preparation && (
            <GameIconButton
              style={{ width: '40px', height: '40px', minWidth: '40px', padding: '7px' }}
              tooltip={t('Battle Arts')}
              aria-label={t('Battle Arts')}
              onClick={() => setShowBattleArts(true)}
            >
              <MenuBook />
            </GameIconButton>
          )}
          {!preparation && (
            <span
              style={{
                fontVariantNumeric: 'tabular-nums',
                fontSize: '106.67%',
                textShadow: '0 1px 2px #000, 0 0 5px #000',
              }}
            >
              {t('{time}s', { time: time.toFixed(1) })}
            </span>
          )}
          {preparation && !state.eventStateSnapshot && (
            <GameIconButton
              style={{
                width: '40px',
                height: '40px',
                minWidth: '40px',
                padding: '7px',
              }}
              tooltip={t('Battle setup')}
              aria-label={t('Battle setup')}
              aria-expanded={panel === 'setup'}
              onClick={() => togglePanel('setup')}
            >
              <Settings />
            </GameIconButton>
          )}
          {!preparation && !result && (
            <GameIconButton
              style={{
                width: '40px',
                height: '40px',
                minWidth: '40px',
                padding: '7px',
              }}
              aria-label={t('Withdraw', undefined, 'battleAction')}
              tooltip={t('Withdraw', undefined, 'battleAction')}
              clickSfx="Cancel"
              onClick={() => setWithdraw((value) => value + 1)}
            >
              <OutlinedFlag />
            </GameIconButton>
          )}
          {result && (
            <>
              <GameIconButton
                style={{
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  padding: '7px',
                }}
                aria-label={t('View battle report')}
                tooltip={t('View battle report')}
                clickSfx="ChangeTab"
                onClick={() => setReportOpen(true)}
              >
                <AssessmentOutlined />
              </GameIconButton>
              <GameIconButton
                style={{
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  padding: '7px',
                }}
                aria-label={t(state.eventStateSnapshot ? 'Continue' : 'Return to preparation')}
                tooltip={t(state.eventStateSnapshot ? 'Continue' : 'Return to preparation')}
                onClick={returnToPreparation}
              >
                <Replay />
              </GameIconButton>
            </>
          )}
          <GameIconButton
            style={{
              width: '40px',
              height: '40px',
              minWidth: '40px',
              padding: '7px',
            }}
            tooltip={t('Settings')}
            aria-label={t('Settings')}
            clickSfx="PlayerDialogOpen"
            onClick={() => setShowSettings(true)}
          >
            <Settings />
          </GameIconButton>
        </div>
      </header>
      {(!preparation || !!encounter.waves?.length) && (
        <div
          style={{
            position: 'absolute',
            top: '15px',
            left: preparation ? BATTLE_RESERVES_WIDTH + 16 : 16,
            right: '280px',
            display: 'flex',
            gap: '20px',
            flexWrap: 'wrap',
            alignItems: 'center',
            padding: '7px 12px',
            fontSize: '150%',
            textShadow: '0 1px 2px #000, 0 0 5px #000',
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#c8dcad',
            }}
          >
            {t('Allies')}{' '}
            <b style={{ fontSize: '166.67%' }}>
              {preparation
                ? state.formation.units.length
                : (current?.actors.filter(
                    (unit) => unit.side === 'ally' && unit.hp > 0 && !unit.ownerId,
                  ).length ?? 0)}
            </b>
          </span>
          <i />
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: pressureTime >= 30 && !result ? undefined : '#e9a99b',
            }}
          >
            <b style={{ fontSize: '166.67%' }}>
              {(preparation ? encounter.enemies.length : livingEnemies) + reinforcementCount}
            </b>{' '}
            {t('Enemies')}
          </span>
          {!!encounter.waves?.length && (
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#dfc98f',
                fontSize: '80%',
                whiteSpace: 'nowrap',
              }}
            >
              {t('Reinforcements', undefined, 'battleReinforcements')}
              <b style={{ fontSize: '166.67%' }}>{reinforcementCount}</b>
              {reinforcementCount > 0 && !result && (
                <small style={{ fontSize: '70%', fontVariantNumeric: 'tabular-nums' }}>
                  ({nextReinforcementCount}{' '}
                  {nextBurst !== undefined
                    ? t('in {time}s or below {count} enemies', {
                        time: reinforcementDelay.toFixed(1),
                        count: nextBurst,
                      })
                    : t('in {time}s', { time: reinforcementDelay.toFixed(1) })}
                  )
                </small>
              )}
            </span>
          )}
          {pressureTime >= 30 && !result && (
            <span
              style={{
                color: '#e9a99b',
                fontSize: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {t(pressureTime >= 90 ? 'Final attrition' : 'Desperation', undefined, 'battlePressure')} ·{' '}
              {t('Damage ×{damage}', { damage: pressure.damage.toFixed(2) })}
            </span>
          )}
        </div>
      )}
      {!preparation && paused && !result && (
        <div
          style={{
            position: 'absolute',
            top: '11%',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '500%',
            fontWeight: '600',
            letterSpacing: '0.15em',
            textShadow:
              '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000, -2px 0 0 #000, 2px 0 0 #000, 0 -2px 0 #000, 0 2px 0 #000',
            pointerEvents: 'none',
          }}
        >
          {t('PAUSED')}
        </div>
      )}
      {!state.eventStateSnapshot && panel === 'setup' && preparation && (
        <BattlePanel
          sx={{
            animation: 'battle-panel-enter 0.16s ease-out',
            '@keyframes battle-panel-enter': {
              from: { opacity: 0, transform: 'translateY(6px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
          style={{
            position: 'absolute',
            right: '26px',
            top: '64px',
            width: '340px',
            maxHeight: 'calc(100% - 180px)',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            padding: '18px',
            scrollbarWidth: 'thin',
          }}
          role="complementary"
          data-controller-modal
          data-controller-scope="battle-setup"
          aria-label={t('Battle setup')}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px',
              gap: '10px',
            }}
          >
            <h2
              style={{
                fontSize: '140%',
                fontWeight: 'normal',
                color: '#f1d5a0',
                margin: '0',
              }}
            >
              {t('Battle setup')}
            </h2>
            <GameIconButton
              tooltip={t('Close battle setup')}
              aria-label={t('Close battle setup')}
              onClick={closePanel}
            >
              <Close />
            </GameIconButton>
          </div>
          <Typography sx={{ my: 2 }}>
            {t(raid?.title ?? 'Select a raid assignment in the Mission Hall.')}
          </Typography>
          <Typography>{t(realmToName[state.raid?.realm ?? state.realm])}</Typography>
          <Typography sx={{ my: 2 }}>{t(encounter.description)}</Typography>
          {raid && !state.raid?.roster && (
            <Typography>
              {t(
                raid.trial
                  ? 'Training takes {days} days. Complete the assignment, then report to the Mission Hall.'
                  : 'Deployment takes {days} days. Return to the Mission Hall afterward to submit your report and claim your mission reward.',
                { days: raid.days },
              )}
            </Typography>
          )}
          <Typography sx={{ mt: 1 }}>
            {t('Inspect disciples to compare their fixed arts before placing them.')}
          </Typography>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '8px',
              paddingTop: '10px',
              borderTop: '1px solid var(--battle-border)',
              marginTop: '18px',
            }}
          >
            <h3
              style={{
                fontSize: '93.33%',
                fontWeight: 'normal',
                color: '#d8c18b',
                margin: '12px 0 8px',
                gridColumn: '1 / -1',
              }}
            >
              {t('Saved formations')}
            </h3>
            <TextField
              size="small"
              label={t('Formation name')}
              value={formationName}
              onChange={(event) => setFormationName(event.target.value)}
              slotProps={{
                htmlInput: { maxLength: 40, 'aria-label': t('Formation name') },
              }}
            />
            <GameButton
              sx={{ fontSize: '80%' }}
              style={{ fontSize: '80%' }}
              disabled={!formationName.trim() || !state.formation.units.length}
              onClick={() => {
                dispatch(
                  saveBattleFormation({
                    ...state.formation,
                    name: formationName.trim(),
                  }),
                );
                playSfx('Confirm');
              }}
            >
              {t('Save formation')}
            </GameButton>
            <SelectField
              style={{ gridColumn: '1 / -1' }}
              id="battle-saved-formations"
              label={t('Saved formations')}
              currentValue=""
              values={{
                '': { name: t('Load formation') },
                ...Object.fromEntries(
                  state.savedFormations.map((formation) => [
                    formation.name,
                    { name: formation.name },
                  ]),
                ),
              }}
              onSelectionChanged={(name) => {
                const formation = state.savedFormations.find((entry) => entry.name === name);
                if (formation) {
                  updateFormation({
                    ...formation,
                    units: formation.units
                      .filter((placement) =>
                        roster.some(
                          (entry) =>
                            entry.id === placement.rosterUnitId &&
                            entry.availability === 'available',
                        ),
                      )
                      .slice(0, encounter.capacity),
                  });
                  setFormationName(formation.name);
                }
              }}
            />
            <GameButton
              sx={{ fontSize: '80%' }}
              style={{ fontSize: '80%', gridColumn: '1 / -1' }}
              disabled={!state.formation.units.length}
              onClick={clearDeployment}
            >
              {t('Clear deployment')}
            </GameButton>
          </div>
        </BattlePanel>
      )}
      {panel === 'stats' && inspectedUnit && (
        <BattleUnitStats
          unit={inspectedUnit}
          snapshot={preparation ? preparationSnapshot : current}
          catalogue={preparation ? preparationCatalogue : content.catalogue}
          time={time}
          onClose={closePanel}
        />
      )}
      {preparation && (
        <BattleReserves
          groups={groups}
          deploymentFull={state.formation.units.length >= encounter.capacity}
          selected={selected}
          battlefield={battlefield}
          onClear={clearDeployment}
          onAutoPlace={autoPlaceFormation}
          onSelect={(id) => {
            if (id !== selected) playSfx('ChangeTab', undefined, 0.5);
            setSelected(id);
            setSelectedEnemy(undefined);
            setPanel((current) => (current === 'stats' ? current : undefined));
          }}
        />
      )}
      <footer
        style={{
          position: 'absolute',
          left: '16px',
          right: '16px',
          bottom: '16px',
          display: 'grid',
          gridTemplateColumns: narrowScreen ? 'minmax(0, 1fr) 292px' : 'minmax(0, 1fr) 328px',
          alignItems: 'end',
          gap: narrowScreen ? '12px' : '24px',
          minWidth: '0',
          pointerEvents: 'none',
        }}
      >
        {inspectedUnit && (
          <SelectedBattleUnit
            key={
              preparation
                ? (selectedEntry?.id ?? `enemy-${selectedEnemy}`)
                : `actor-${selectedActor}`
            }
            unit={inspectedUnit}
            time={time}
            inBattle={!preparation}
            snapshot={preparation ? preparationSnapshot : current}
            name={
              preparation && selectedEntry
                ? battleBuildName(selectedEntry)
                : t(inspectedUnit.definition.displayName ?? inspectedUnit.definition.name)
            }
            counts={
              preparation && selectedGroup
                ? {
                    deployed: selectedGroup.deployed.length,
                    available: selectedGroup.reserves.length,
                  }
                : undefined
            }
            statsOpen={panel === 'stats'}
            onStats={() => togglePanel('stats')}
            onRangePreview={(rosterUnitId, range) =>
              setRangePreview(
                rosterUnitId && range ? { rosterUnitId, range } : undefined,
              )
            }
            onReturnToReserves={
              preparation &&
              selectedEntry &&
              state.formation.units.some((unit) => unit.rosterUnitId === selectedEntry.id)
                ? () => {
                    battlefield.current?.cancelPlacement();
                    updateFormation({
                      ...state.formation,
                      units: state.formation.units.filter(
                        (unit) => unit.rosterUnitId !== selectedEntry.id,
                      ),
                    });
                    clearSelection();
                  }
                : undefined
            }
          />
        )}
        <div
          style={{
            gridColumn: '2',
            gridRow: '1',
            pointerEvents: 'auto',
            alignSelf: 'end',
            display: 'grid',
            gridTemplateColumns: 'max-content minmax(0, 1fr)',
            gap: '4px 12px',
            paddingBottom: '0',
          }}
        >
          <div
            style={{
              gridColumn: '1',
              gridRow: '1',
              display: 'flex',
              alignSelf: 'flex-end',
              gap: '4px',
            }}
            role="group"
            aria-label={t('Battlefield camera')}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Zoom in')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                sx={{ fontSize: '86.67%' }}
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                aria-label={t('Zoom in')}
                onClick={() => {
                  playSfx('Select', undefined, 0.5);
                  cameraControls.zoom(1.2);
                }}
              >
                <ZoomIn style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Zoom out')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                sx={{ fontSize: '86.67%' }}
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                aria-label={t('Zoom out')}
                onClick={() => {
                  playSfx('Select', undefined, 0.5);
                  cameraControls.zoom(1 / 1.2);
                }}
              >
                <ZoomOut style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Reset battlefield view')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                sx={{ fontSize: '86.67%' }}
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                aria-label={t('Reset battlefield view')}
                onClick={() => {
                  playSfx('Select', undefined, 0.5);
                  cameraControls.reset();
                }}
              >
                <CenterFocusStrong style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
          </div>
          <div
            style={{
              gridColumn: '1',
              gridRow: '2',
              display: 'flex',
              alignSelf: 'flex-end',
              gap: '4px',
            }}
            role="group"
            aria-label={t('Playback speed')}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Set playback speed to {speed}×', { speed: 0.5 })}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                sx={{ fontSize: '80%' }}
                aria-label={t('Set playback speed to {speed}×', { speed: 0.5 })}
                selected={speed === 0.5}
                aria-pressed={speed === 0.5}
                onClick={() => changeSpeed(0.5)}
              >
                <SlowMotionVideo style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Set playback speed to {speed}×', { speed: 1 })}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                sx={{ fontSize: '80%' }}
                aria-label={t('Set playback speed to {speed}×', { speed: 1 })}
                selected={speed === 1}
                aria-pressed={speed === 1}
                onClick={() => changeSpeed(1)}
              >
                <PlayArrow style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {t('Set playback speed to {speed}×', {
                      speed: nextFastSpeed,
                    })}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <GameButton
                style={{
                  fontFamily: 'inherit',
                  fontSize: '86.67%',
                  flex: '0 0 36px',
                  width: '36px',
                  height: '36px',
                  minWidth: '0',
                  minHeight: '36px',
                  padding: '6px',
                }}
                sx={{ fontSize: '80%' }}
                selected={speed > 1}
                aria-pressed={speed > 1}
                aria-label={t('Set playback speed to {speed}×', {
                  speed: nextFastSpeed,
                })}
                onClick={() => changeSpeed(nextFastSpeed)}
              >
                <FastForward style={{ width: '20px', height: '20px' }} />
              </GameButton>
            </GameTooltip>
          </div>
          <TutorialWrapper
            elementId={preparation ? battleTutorialTargets.fight : battleTutorialTargets.playback}
          >
            <GameButton
              style={{
                fontFamily: 'inherit',
                fontSize: '146.67%',
                gridColumn: '2',
                gridRow: '1 / span 2',
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                height: '100%',
                minHeight: '72px',
                flexShrink: '0',
                padding: '8px 12px',
              }}
              fancyBorder
              keybinding="Enter"
              keyPriority={0.1}
              sx={{ fontSize: '146.67%' }}
              disabled={preparation && !deploymentReady}
              onClick={preparation ? start : result ? returnToPreparation : togglePaused}
            >
              {!preparation && !result && !paused ? (
                <Pause style={{ width: '28px', height: '28px' }} />
              ) : (
                <PlayArrow style={{ width: '28px', height: '28px' }} />
              )}
              <Typography component="span" sx={{ fontSize: '100%' }}>
                {t(preparation ? 'Fight' : result ? 'Continue' : paused ? 'Resume' : 'Pause')}
                {preparation && (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: '65%',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {' '}
                    {t('({deployed} / {capacity})', {
                      deployed: state.formation.units.length,
                      capacity: encounter.capacity,
                    })}
                  </Typography>
                )}
              </Typography>
            </GameButton>
          </TutorialWrapper>
        </div>
      </footer>
      {confirmPartialDeployment && preparation && (
        <GameDialog
          id="battle-partial-deployment"
          title={t('Formation', undefined, 'formation')}
          width="sm"
          height="auto"
          showBackdrop
          onClose={() => setConfirmPartialDeployment(false)}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
              gap: 3,
              overflow: 'clip',
              px: 1,
              pt: 2,
              pb: 2,
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
                <Typography sx={{ fontWeight: 600 }}>{t('Deployment slots')}</Typography>
                <Typography sx={{ fontSize: '1.5em', fontVariantNumeric: 'tabular-nums' }}>
                  {t('({deployed} / {capacity})', {
                    deployed: state.formation.units.length,
                    capacity: encounter.capacity,
                  })}
                </Typography>
              </Box>
              <Box aria-hidden sx={{ display: 'flex', gap: '3px', mt: 1.5 }}>
                {Array.from({ length: encounter.capacity }, (_, index) => (
                  <Box
                    key={index}
                    sx={{
                      flex: 1,
                      height: 8,
                      border: '1px solid',
                      borderColor: 'text.secondary',
                      bgcolor: index < state.formation.units.length ? 'text.primary' : 'transparent',
                    }}
                  />
                ))}
              </Box>
            </Box>
            <Box
              sx={{
                mt: 'auto',
                pt: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              <Typography sx={{ fontSize: '1.15em' }}>{t('Deploy an incomplete formation?')}</Typography>
              <GameButton
                fancyBorder
                onClick={() => {
                  setConfirmPartialDeployment(false);
                  launchBattle();
                }}
              >
                {t('Deploy')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {showSettings && (
        <GameDialog
          id="battle-settings"
          closeSfx="DialogClose"
          onClose={() => setShowSettings(false)}
          width="sm"
          height="80vh"
          showBackdrop
          title={t('Settings')}
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}
      {showBattleArts && preparation && (
        <GameDialog
          id="battle-preparation-arts"
          title={t('Battle Arts')}
          onClose={() => setShowBattleArts(false)}
          width="md"
          height="80vh"
          showBackdrop
          removePad
        >
          <PlayerBattleArts />
        </GameDialog>
      )}
      {controllerMenu && (
        <GameDialog
          id="battle-controller-controls"
          title={t('Battle controls')}
          onClose={() => setControllerMenu(false)}
          width="sm"
          showBackdrop
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <GameButton onClick={() => focusBattleControl('[data-battlefield]')}>
              {t('Battlefield')}
            </GameButton>
            {preparation && (
              <GameButton onClick={() => focusBattleControl('[data-battle-reserve]')}>
                {t('Reserves')}
              </GameButton>
            )}
            <GameButton
              disabled={preparation && !deploymentReady}
              onClick={() => {
                setControllerMenu(false);
                (preparation ? start : result ? returnToPreparation : togglePaused)();
              }}
            >
              {primaryLabel}
            </GameButton>
            <GameButton
              disabled={!inspectedUnit}
              onClick={() => {
                setPanel('stats');
                setControllerMenu(false);
              }}
            >
              {t('View statistics')}
            </GameButton>
            <GameButton onClick={cycleSpeed}>
              {t('Playback speed')}: {speed}×
            </GameButton>
            {preparation ? (
              <>
                <GameButton
                  onClick={() => {
                    setControllerMenu(false);
                    setShowBattleArts(true);
                  }}
                >
                  {t('Battle Arts')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    autoPlaceFormation();
                    focusBattleControl('[data-battlefield]');
                  }}
                >
                  {t('Auto place')}
                </GameButton>
                <GameButton
                  disabled={!state.formation.units.length}
                  onClick={() => {
                    clearDeployment();
                    setControllerMenu(false);
                  }}
                >
                  {t('Clear deployment')}
                </GameButton>
                {!state.eventStateSnapshot && (
                  <GameButton
                    onClick={() => {
                      setPanel('setup');
                      setControllerMenu(false);
                    }}
                  >
                    {t('Battle setup')}
                  </GameButton>
                )}
              </>
            ) : (
              <>
                {!result && (
                  <GameButton
                    onClick={() => {
                      setWithdraw((value) => value + 1);
                      setControllerMenu(false);
                    }}
                  >
                    {t('Withdraw', undefined, 'battleAction')}
                  </GameButton>
                )}
                {result && (
                  <GameButton
                    onClick={() => {
                      setReportOpen(true);
                      setControllerMenu(false);
                    }}
                  >
                    {t('View battle report')}
                  </GameButton>
                )}
              </>
            )}
            <GameButton
              onClick={() => {
                cameraControls.reset(true);
                focusBattleControl('[data-battle-treasure]');
              }}
            >
              {t('Battle treasures')}
            </GameButton>
            <GameButton
              onClick={() => {
                cameraControls.zoom(1.2);
                focusBattleControl('[data-battlefield]');
              }}
            >
              {t('Zoom in')}
            </GameButton>
            <GameButton
              onClick={() => {
                cameraControls.zoom(1 / 1.2);
                focusBattleControl('[data-battlefield]');
              }}
            >
              {t('Zoom out')}
            </GameButton>
            <GameButton
              onClick={() => {
                cameraControls.reset();
                focusBattleControl('[data-battlefield]');
              }}
            >
              {t('Reset battlefield view')}
            </GameButton>
            <GameButton
              onClick={() => {
                setControllerMenu(false);
                setShowSettings(true);
              }}
            >
              {t('Settings')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
      {result && reportOpen && (
        <BattleReport
          result={result}
          actors={current?.actors}
          snapshot={current}
          replay={initial ? { initial, catalogue: content.catalogue } : undefined}
          onPrepare={returnToPreparation}
        />
      )}
    </OldPaper>
  );
}
