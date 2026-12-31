import { recordItemUse } from '../../util/activityMetrics';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Portal } from '@mui/material';

import background from '../../assets/screens/cultivation/background.png';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';

import maskF from '../../assets/screens/cultivation/maskF.png';
import maskM from '../../assets/screens/cultivation/maskM.png';
import silhouetteF from '../../assets/screens/cultivation/silhouetteF.png';
import silhouetteM from '../../assets/screens/cultivation/silhouetteM.png';

import { useContext, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  setPreviousBreakthrough,
  updateBreakthrough,
  undoMeridianOpening,
} from '../../store/slices/breakthroughSlice';
import { Breakthrough } from '../../types/breakthrough';
import { CombatEntity, CraftingEntity, PlayerEntity } from '../../types/entity';
import { Realm, RealmProgress, realmProgress, realms } from '../../types/realm';
import type { PhysicalStatistic } from '../../types/stat';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { physicalStatistics, socialStatistics } from '../../types/stat';

import { resetPlayerHp } from '../../util/resetPlayerHp';

import React from 'react';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { closeCultivationScreen } from '../../data/tutorial/tutorialIds';
import { forceUpdateBuildings } from '../../store/slices/locationSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { recordPlayerSectRealmAdvancement } from '../../store/slices/sectSlice';
import { navigate } from '../../store/slices/screenSlice';

import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import bottleneckSound from '../../assets/soundEffect/UI/BottleneckBreakthrough.ogg';
import { SaveBackupContext } from '../../components/contexts/saves/SaveBackupContext';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { getBottleneckPill } from '../../util/getBottleneckPill';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { advanceDays } from '../../store/slices/calendarSlice';
import { locationMap } from '../../data/locations/locations';
import { GameLocation, HouseBuilding, buildingTypeToName } from '../../types/location';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { breakthroughMap } from '../../data/breakthroughs/breakthroughs';
import { applyBreakthroughDynamicStats } from '../../util/applyBreakthroughDynamicStats';
import { setFlag } from '../../store/slices/gameDataSlice';
import { QiBar } from './components/QiBar';
import { SelectedBreakthroughDialog } from './components/SelectedBreakthroughDialog';
import { BreakthroughCompleteDialog } from './components/BreakthroughCompleteDialog';
import { MinorBreakthroughDialog } from './components/MinorBreakthroughDialog';
import { PreviousBreakthroughs } from './components/PreviousBreakthroughs';
import { BreakthroughButtons } from './components/BreakthroughButtons';
import { CultivationBody } from './components/CultivationBody';
import {
  BREAKTHROUGH_DURATION_MS,
  BREAKTHROUGH_DISSOLVE_MS,
  BOTTLENECK_SPEED,
  BOTTLENECK_DURATION_MS,
  BOTTLENECK_DISSOLVE_MS,
} from './components/breakthroughShader';
import { GameButton } from '../../components/mui/GameButton';
import { isDevBuild } from '../../util/devMode';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { DemoCompleteDialog } from '../../components/game/DemoCompleteDialog';
interface BreakthroughInfo {
  breakthroughName: string;

  playerBefore: PlayerEntity;
  playerAfter: PlayerEntity;

  realmBefore: Realm;
  realmAfter: Realm;

  progressBefore: RealmProgress;
  progressAfter: RealmProgress;

  combatBefore: CombatEntity;
  combatAfter: CombatEntity;

  craftingBefore: CraftingEntity;
  craftingAfter: CraftingEntity;
}

const breakthroughDuration: Record<Realm, number> = {
  mundane: 1,
  bodyForging: 10,
  meridianOpening: 20,
  qiCondensation: 30,
  coreFormation: 40,
  pillarCreation: 50,
  lifeFlourishing: 60,
  worldShaping: 70,
  innerGenesis: 80,
  soulAscension: 100,
};

export const CultivationChamberScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore<RootState>();
  const playSfx = usePlaySfx();
  const bottleneckAudio = useContext(SfxManagerContext);
  const playBottleneckSound = () =>
    bottleneckAudio.playSfx(bottleneckSound, false, 1, { playbackRate: BOTTLENECK_SPEED });
  const analytics = useAnalytics();
  const vfxContext = useContext(VfxContext);
  const doSave = useContext(SaveBackupContext).doSave;

  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const _inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);
  const playtime = useSelector((state: RootState) => state.newGame.playtime);
  const charactersState = useSelector((state: RootState) => state.characters);

  const locationData = useSelector((state: RootState) => state.location);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const location: GameLocation = locationMap[locationData.current];
  const houseBuilding = location.buildings?.find((e) => e.kind === 'house') as HouseBuilding;

  const silhoette = player.sex === 'male' ? silhouetteM : silhouetteF;
  const mask = player.sex === 'male' ? maskM : maskF;

  const realm = player.realm;
  const realmIndex = realms.indexOf(player.realm);
  const nextRealm = realms[realmIndex + 1];
  const requiredQi = getBreakthroughQi(player.realm, player.realmProgress);
  const hasRequiredQi = player.qi >= requiredQi;

  const [selectedBreakthrough, setSelectedBreakthrough] = useState<Breakthrough | undefined>(
    undefined,
  );

  const [doBreakthrough, setDoBreakthrough] = useState<Breakthrough | undefined>(undefined);
  const [doBottleneckBreakthrough, setDoBottleneckBreakthrough] = useState<
    RealmProgress | undefined
  >(undefined);
  const [breakthroughComplete, setBreakthroughComplete] = useState<BreakthroughInfo | undefined>(
    undefined,
  );
  const [selectedBottleneck, setSelectedBottleneck] = useState<RealmProgress | undefined>(
    undefined,
  );

  const [previewBreakthrough, setPreviewBreakthrough] = useState<
    'major' | 'bottleneck' | undefined
  >(undefined);
  const [presentingBreakthrough, setPresentingBreakthrough] = useState<
    'major' | 'bottleneck' | undefined
  >(undefined);
  useEffect(() => {
    if (!presentingBreakthrough) return;
    const timer = setTimeout(
      () => setPresentingBreakthrough(undefined),
      presentingBreakthrough === 'major'
        ? BREAKTHROUGH_DURATION_MS + BREAKTHROUGH_DISSOLVE_MS
        : BOTTLENECK_DURATION_MS + BOTTLENECK_DISSOLVE_MS,
    );
    return () => clearTimeout(timer);
  }, [presentingBreakthrough]);
  useEffect(() => {
    if (!previewBreakthrough) return;
    const timer = setTimeout(
      () => setPreviewBreakthrough(undefined),
      previewBreakthrough === 'major' ? BREAKTHROUGH_DURATION_MS : BOTTLENECK_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [previewBreakthrough]);

  const { flags } = useGameFlags();

  const breakthroughs: Breakthrough[] = useMemo(() => {
    return breakthroughMap[realm];
  }, [realm]);

  useDiscordPresence(t('Breaking through'));

  const beginBreakthrough = () => {
    const baseBreakthrough = selectedBreakthrough;
    if (!baseBreakthrough) {
      return;
    }

    const actualBreakthrough = applyBreakthroughDynamicStats(baseBreakthrough, {
      player,
      combatEntity: getPlayerCombatEntity(),
      craftingEntity: getPlayerCraftingEntity(),
      breakthrough,
    });

    const breakthroughDays = breakthroughDuration[realm];

    doSave(player.realm + '_' + player.realmProgress);

    playSfx('Confirm');
    playSfx('BottleneckBreakthrough');

    analytics.addProgressionEvent(
      ['breakthrough', nextRealm, 'Early'],
      player.socialStats.age + calendar.month / 12,
      playtime,
      actualBreakthrough.name,
    );

    setDoBreakthrough(actualBreakthrough);
    setPresentingBreakthrough('major');
    setSelectedBreakthrough(undefined);
    setTimeout(() => {
      setDoBreakthrough(undefined);

      const playerBefore = store.getState().player.player;
      const newPlayer = { ...playerBefore };
      newPlayer.physicalStats = { ...newPlayer.physicalStats };
      newPlayer.socialStats = { ...newPlayer.socialStats };
      newPlayer.realm = nextRealm;
      newPlayer.qi = Math.max(0, newPlayer.qi - requiredQi);
      newPlayer.realmProgress = 'Early';

      // Clear contentRealmOverride if the new realm has caught up to or surpassed it,
      // so the combat recognition override doesn't downgrade content access after breakthrough.
      if (
        newPlayer.contentRealmOverride &&
        realms.indexOf(newPlayer.contentRealmOverride) <= realms.indexOf(nextRealm)
      ) {
        newPlayer.contentRealmOverride = undefined;
      }

      dispatch(
        setFlag({
          flag: `breakthrough${newPlayer.realm}${newPlayer.realmProgress}`,
          value: flags.month,
        }),
      );

      for (const stat of physicalStatistics) {
        const val = actualBreakthrough.physicalStats[stat];
        if (val) {
          newPlayer.physicalStats[stat] = (newPlayer.physicalStats[stat] ?? 10) + val;
        }
      }

      for (const stat of socialStatistics) {
        const val = actualBreakthrough.socialStats[stat];
        if (val) {
          newPlayer.socialStats[stat] = (newPlayer.socialStats[stat] ?? 1) + val;
        }
      }

      resetPlayerHp(newPlayer, charactersState, breakthrough);

      setBreakthroughComplete({
        breakthroughName: t(actualBreakthrough.name),
        playerBefore,
        playerAfter: newPlayer,
        realmBefore: realm,
        realmAfter: nextRealm,
        progressBefore: playerBefore.realmProgress,
        progressAfter: newPlayer.realmProgress,
        combatBefore: createPlayerCombatEntity(playerBefore, breakthrough),
        combatAfter: createPlayerCombatEntity(newPlayer, breakthrough),
        craftingBefore: createPlayerCraftingEntity(playerBefore, breakthrough),
        craftingAfter: createPlayerCraftingEntity(newPlayer, breakthrough),
      });

      dispatch(updatePlayer(newPlayer));
      dispatch(
        recordPlayerSectRealmAdvancement({
          playerName: `${player.forename} ${player.surname}`.trim(),
          fromRealm: realm,
          toRealm: nextRealm,
          fromRealmProgress: player.realmProgress,
          toRealmProgress: 'Early',
          at: { year: calendar.year, month: calendar.month, day: calendar.day },
        }),
      );
      dispatch(
        setPreviousBreakthrough({
          realm,
          breakthrough: {
            name: actualBreakthrough.name,
            description: actualBreakthrough.description,
            physicalStats: actualBreakthrough.physicalStats,
            socialStats: actualBreakthrough.socialStats,
            breakthroughMonth: flags.month,
          },
        }),
      );
      dispatch(advanceDays(breakthroughDays));
      dispatch(forceUpdateBuildings());

      if (actualBreakthrough.items) {
        for (const item of actualBreakthrough.items) {
          dispatch(addItem({ name: item.name, stacks: 1 }));
        }
      }
    }, BREAKTHROUGH_DURATION_MS);
  };

  const beginBottleneckBreakthrough = (tier: RealmProgress) => {
    setSelectedBottleneck(tier);
  };

  const performBottleneckBreakthrough = (stat: PhysicalStatistic) => {
    const tier = selectedBottleneck;
    if (!tier) {
      return;
    }

    const currentState = store.getState();
    const currentPlayer = currentState.player.player;
    const pill = getBottleneckPill(
      realm,
      tier,
      currentState.inventory.items,
      currentState.breakthrough,
    );
    if (
      !pill ||
      currentPlayer.qi < requiredQi ||
      currentPlayer.realm !== realm ||
      currentPlayer.realmProgress !== player.realmProgress ||
      realmProgress.indexOf(tier) !== realmProgress.indexOf(currentPlayer.realmProgress) + 1
    ) {
      return;
    }

    const originalTier = player.realmProgress;

    doSave(player.realm + '_' + player.realmProgress);

    if (currentState.breakthrough.bottleneck?.[realm]?.[tier] === pill.name) {
      dispatch(
        updateBreakthrough({
          ...currentState.breakthrough,
          bottleneck: {
            ...currentState.breakthrough.bottleneck,
            [realm]: {
              ...currentState.breakthrough.bottleneck[realm],
              [tier]: undefined,
            },
          },
        }),
      );
    } else {
      dispatch(removeItem({ name: pill.name, stacks: 1 }));
    }

    recordItemUse({ name: pill.name, kind: 'pill' });
    setSelectedBottleneck(undefined);
    playBottleneckSound();
    setDoBottleneckBreakthrough(tier);
    setPresentingBreakthrough('bottleneck');

    analytics.addProgressionEvent(
      ['bottleneck', realm, tier],
      player.socialStats.age + calendar.month / 12,
      playtime,
    );

    setTimeout(() => {
      setDoBottleneckBreakthrough(undefined);

      const playerBefore = store.getState().player.player;
      const newPlayer = { ...playerBefore };
      newPlayer.physicalStats = { ...newPlayer.physicalStats };
      newPlayer.physicalStats[stat] = (newPlayer.physicalStats[stat] ?? 10) + 1;
      newPlayer.qi = Math.max(0, newPlayer.qi - requiredQi);
      newPlayer.realmProgress = tier;

      dispatch(
        setFlag({
          flag: `breakthrough${newPlayer.realm}${newPlayer.realmProgress}`,
          value: flags.month,
        }),
      );

      resetPlayerHp(newPlayer, charactersState, breakthrough);

      setBreakthroughComplete({
        breakthroughName: t('{tier} Bottleneck', { tier: originalTier }),
        playerBefore,
        playerAfter: newPlayer,
        realmBefore: realm,
        realmAfter: realm,
        progressBefore: playerBefore.realmProgress,
        progressAfter: newPlayer.realmProgress,
        combatBefore: createPlayerCombatEntity(playerBefore, breakthrough),
        combatAfter: createPlayerCombatEntity(newPlayer, breakthrough),
        craftingBefore: createPlayerCraftingEntity(playerBefore, breakthrough),
        craftingAfter: createPlayerCraftingEntity(newPlayer, breakthrough),
      });

      dispatch(updatePlayer(newPlayer));
      dispatch(
        recordPlayerSectRealmAdvancement({
          playerName: `${player.forename} ${player.surname}`.trim(),
          fromRealm: realm,
          toRealm: realm,
          fromRealmProgress: originalTier,
          toRealmProgress: tier,
          at: { year: calendar.year, month: calendar.month, day: calendar.day },
        }),
      );
    }, BOTTLENECK_DURATION_MS);
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage
        image={inHouse && houseBuilding ? houseBuilding.houseDef.background : background}
        screenEffect={inHouse && houseBuilding ? houseBuilding.houseDef.screenEffect : 'sparkle'}
      />
      <GameDialog
        id={tutorialContexts.cultivation}
        onClose={
          presentingBreakthrough === 'major'
            ? undefined
            : () => {
                if (!presentingBreakthrough) dispatch(navigate('location'));
              }
        }
        removePad
        minWidth="1200px"
        // Preserve the 1080p layout (80% of 1080px) on taller screens.
        height="min(80vh, 864px)"
        closeElementId={closeCultivationScreen}
        closeSfx="BuildingLeave"
        title={t(buildingTypeToName.cultivation)}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            px: 3,
            py: 2,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              position: 'relative',
            }}
          >
            <CultivationBody
              realm={realm}
              silhoette={silhoette}
              mask={mask}
              doBreakthrough={Boolean(doBreakthrough) || previewBreakthrough === 'major'}
              doBottleneckBreakthrough={
                Boolean(doBottleneckBreakthrough) || previewBreakthrough === 'bottleneck'
              }
              accessibilityMode={vfxContext.accessibilityMode}
            />

            <PreviousBreakthroughs currentRealm={realm} />
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <BreakthroughButtons
              breakthroughs={breakthroughs}
              realm={realm}
              hasRequiredQi={hasRequiredQi}
              doBreakthrough={Boolean(doBreakthrough) || Boolean(presentingBreakthrough)}
              onBreakthroughSelect={setSelectedBreakthrough}
            />
          </Box>
          <QiBar
            realm={realm}
            nextRealm={nextRealm}
            hasRequiredQi={hasRequiredQi}
            doBreakthrough={Boolean(doBreakthrough) || presentingBreakthrough === 'major'}
            doBottleneckBreakthrough={
              Boolean(doBottleneckBreakthrough) || previewBreakthrough === 'bottleneck'
            }
            bottleneckPresentation={presentingBreakthrough === 'bottleneck'}
            onBottleneckBreakthrough={beginBottleneckBreakthrough}
          />
        </Box>
      </GameDialog>
      {isDevBuild && (
        <Portal>
          <Box
            sx={{
              position: 'fixed',
              right: 16,
              bottom: 16,
              zIndex: (theme) => theme.zIndex.modal + 1,
              display: 'flex',
              gap: 1,
            }}
          >
            {realm === 'meridianOpening' && breakthrough.greaterMeridianOpening?.open && (
              <GameButton
                size="small"
                disabled={
                  Boolean(presentingBreakthrough || doBreakthrough || doBottleneckBreakthrough)
                }
                onClick={() => dispatch(undoMeridianOpening())}
              >
                Undo Opening
              </GameButton>
            )}
            <GameButton
              onClick={() => {
                playSfx('BottleneckBreakthrough');
                setPresentingBreakthrough('major');
                setPreviewBreakthrough('major');
              }}
              disabled={
                Boolean(presentingBreakthrough || doBreakthrough || doBottleneckBreakthrough)
              }
              sx={{ fontSize: '.8rem', minWidth: 0, px: 1.5, py: 0.5 }}
            >
              Test
            </GameButton>
            <GameButton
              onClick={() => {
                playBottleneckSound();
                setPresentingBreakthrough('bottleneck');
                setPreviewBreakthrough('bottleneck');
              }}
              disabled={
                Boolean(presentingBreakthrough || doBreakthrough || doBottleneckBreakthrough)
              }
              sx={{ fontSize: '.8rem', minWidth: 0, px: 1.5, py: 0.5 }}
            >
              Test Bottleneck
            </GameButton>
          </Box>
        </Portal>
      )}
      <SelectedBreakthroughDialog
        selectedBreakthrough={selectedBreakthrough}
        realm={realm}
        nextRealm={nextRealm}
        hasRequiredQi={hasRequiredQi}
        breakthroughDuration={breakthroughDuration[realm]}
        onClose={() => setSelectedBreakthrough(undefined)}
        onBeginBreakthrough={beginBreakthrough}
      />
      <MinorBreakthroughDialog
        realm={realm}
        currentProgress={player.realmProgress}
        selectedProgress={selectedBottleneck}
        onClose={() => setSelectedBottleneck(undefined)}
        onBegin={performBottleneckBreakthrough}
      />
      <BreakthroughCompleteDialog
        breakthroughComplete={breakthroughComplete}
        doBreakthrough={Boolean(doBreakthrough)}
        onClose={() => setBreakthroughComplete(undefined)}
      />
      <DemoCompleteDialog
        enabled={!breakthroughComplete && !doBreakthrough && !presentingBreakthrough}
      />
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent keybindingPriority={1.1} />
        </Box>
      </Box>
    </Box>
  );
};
