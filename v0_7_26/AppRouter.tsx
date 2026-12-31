import { Box } from '@mui/material';
import { preloadLocationArt } from './util/preloadLocationArt';
import { preloadPlayerCustomImages } from './util/preloadPlayerCustomImages';
import { preloadForgingArtwork } from './screens/cultivation/bodyForging/bodyForgingLayout';
import React, {
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { modScreenRegistry } from './mod/modScreenRegistry';
import { ModScreenWrapper } from './mod/ModScreenWrapper';
import { ModUISlot } from './mod/ModUISlot';
import { BackgroundContext, BackgroundContextProps } from './components/mui/BackgroundContextProps';
import { CombatScreen } from './screens/combat/CombatScreen';
import { CraftingScreen } from './screens/crafting/CraftingScreen';
import { CultivationChamberScreen } from './screens/cultivation/CultivationChamberScreen';
import { EventScreen } from './screens/event/EventScreen';
import { FavourExchangeScreen } from './screens/FavourExchangeScreen';
import { TreasureVaultScreen } from './screens/TreasureVaultScreen';
import { HealerScreen } from './screens/HealerScreen';
import { HerbGardenScreen } from './screens/herbGarden/HerbGardenScreen';
import { LocationScreen } from './screens/LocationScreen';
import { ManualPavilionScreen } from './screens/ManualPavilionScreen';
import { MarketScreen } from './screens/MarketScreen';
import { MineScreen } from './screens/MineScreen';
import {
  createMineRendererCache,
  MineRendererCacheContext,
} from './screens/mine/MineRendererCache';
import { MissionHallScreen } from './screens/MissionHallScreen';
import { NewGameScreen } from './screens/NewGameScreen';
import { RecipeLibraryScreen } from './screens/RecipeLibraryScreen';
import { RecipeScreen } from './screens/RecipeScreen';
import { RequestBoardScreen } from './screens/RequestBoardScreen';
import { RumoursScreen } from './screens/RumoursScreen';
import { WorldMapScreen } from './screens/worldMap/WorldMapScreen';
import type { RootState } from './store';
import { delay } from './util/delay';
import { locationMap } from './data/locations/locations';
import { locationMusic, musicMap, settlementMusic } from './data/audio/music';
import { ambienceMap } from './data/audio/ambience';
import { getActiveMineConfig } from './util/getActiveMineConfig';
import { CompendiumScreen } from './screens/CompendiumScreen';
import { updatePlaytime } from './store/slices/newGameSlice';
import { AuctionScreen } from './screens/AuctionScreen';
import { MysticalRegionScreen } from './screens/mysticalRegion/MysticalRegionScreen';
import { TournamentScreen } from './screens/TournamentScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { HouseScreen } from './screens/house/HouseScreen';
import { CompressionAltarScreen } from './screens/compressionAltar/CompressionAltarScreen';
import { ResearchScreen } from './screens/ResearchScreen';
import { VfxContext } from './components/contexts/vfx/vfxContext';
import { DualCultivationScreen } from './screens/dualCultivation/DualCultivationScreen';
import { MusicManagerContext } from './components/audio/AudioManagerContext';
import { GuildScreen } from './screens/GuildScreen';
import { PillarGridScreen } from './screens/pillarGrid/PillarGridScreen';
import JadeCuttingGame from './screens/JadeCuttingScreen';
import { determineCurrentScreen } from './util/determineCurrentScreen';
import { FallenStarScreen } from './screens/fallenStar/FallenStarScreen';
import { TrainingGroundScreen } from './screens/trainingGround';
import { DiscipleGuidanceScreen } from './screens/discipleGuidance/DiscipleGuidanceScreen';
import { BattleScreen } from './screens/battles/BattleScreen';
import { findQuestBattle } from './data/quests/sectBattleQuests';
import { ChallengeBoardScreen } from './screens/challengeBoard/ChallengeBoardScreen';
import { FurnaceScreen } from './screens/furnace';
import { navigate } from './store/slices/screenSlice';
import { cleanupMysticalRegion } from './store/slices/mysticalRegionSlice';
import { ReforgeScreen } from './screens/reforge/ReforgeScreen';
import { LifeScreen } from './screens/lifeFlourishing/LifeScreen';
import { WorldShapingScreen } from './screens/worldShaping/WorldShapingScreen';
import { WorldRendererProvider } from './screens/worldShaping/WorldRendererCache';
import { SoulShardDelveScreen } from './screens/soulShardDelve/SoulShardDelveScreen';
import { EnchantmentShopScreen } from './screens/enchantmentShop/EnchantmentShopScreen';
import { useAnalytics } from './components/hooks/analytics/AnalyticsContext';
import { usePlayerMetricTime } from './components/hooks/usePlayerMetricTime';
import { getScreenTimeTracker } from './components/hooks/analytics/ScreenTimeTracker';
import { BackgroundImageVisual } from './components/mui/BackgroundImage';
import { BounceLoadingText } from './components/BounceLoadingText';
import { t } from './util/translation';
import { ScreenType } from './types/GameScreen';
import { ScreenEffectType } from './types/ScreenEffectType';
import { ExpeditionScreen } from './screens/expedition/ExpeditionScreen';
import { FormationPuzzleScreen } from './screens/formationPuzzle/FormationPuzzleScreen';
import { screenOccludesAmbientBackground } from './util/screenOccludesAmbientBackground';
import { SectRegistryScreen } from './screens/SectRegistryScreen';

const SCREEN_TRANSITION_MS = 180;

const waitForOpacityTransition = (element: HTMLElement | null) =>
  new Promise<void>((resolve) => {
    if (!element) {
      resolve();
      return;
    }

    const style = window.getComputedStyle(element);
    const hasOpacityTransition = style.transitionProperty
      .split(',')
      .some((property) => property.trim() === 'opacity' || property.trim() === 'all');
    const hasTransitionDuration = style.transitionDuration
      .split(',')
      .some((duration) => Number.parseFloat(duration) > 0);
    if (!hasOpacityTransition || !hasTransitionDuration) {
      resolve();
      return;
    }

    const checkOpacity = () => {
      if (Number.parseFloat(window.getComputedStyle(element).opacity) <= 0.001) {
        resolve();
        return;
      }
      window.requestAnimationFrame(checkOpacity);
    };
    window.requestAnimationFrame(checkOpacity);
  });

export const AppRouter: React.FC = () => {
  const audioContext = useContext(MusicManagerContext);
  const vfxContext = useContext(VfxContext);
  const dispatch = useDispatch();
  const { trackScreenView } = useAnalytics();

  const customImagePath = useSelector((state: RootState) =>
    state.newGame.characterCreated
      ? state.player.player.customImagePath
      : state.newGame.customImagePath,
  );
  const customImages = useSelector((state: RootState) =>
    state.newGame.characterCreated ? state.player.player.customImages : state.newGame.customImages,
  );
  useEffect(() => {
    preloadPlayerCustomImages(customImagePath, customImages);
  }, [customImagePath, customImages]);

  const playerRealm = useSelector((state: RootState) => state.player.player.realm);
  useEffect(() => {
    if (playerRealm === 'bodyForging') preloadForgingArtwork();
  }, [playerRealm]);

  const eventBgm = useSelector((state: RootState) => state.gameEvent.musicOverride);
  const combatCustomBgm = useSelector((state: RootState) => state.combat.customBgm);
  const battleBgm = useSelector((state: RootState) => {
    const battles = state.battles;
    return (
      battles.active?.initial.encounter.music ??
      (battles.raid?.definition ?? findQuestBattle(battles.raid?.id, battles.raid?.realm))?.music
    );
  });

  const locationName = useSelector(
    (state: RootState) =>
      state.gameEvent.locationOverride ??
      state.gameEvent.gameEvent?.location ??
      state.location.current,
  );

  const location = locationMap[locationName];
  useEffect(() => {
    if (!location) return;
    void preloadLocationArt(location.locationArt ?? location.image).catch(() => undefined);
    for (const link of location.unlocks.slice(0, 4)) {
      void preloadLocationArt(link.location.locationArt ?? link.location.image).catch(
        () => undefined,
      );
    }
  }, [location]);

  const screenFromState = useSelector((state: RootState) => determineCurrentScreen(state));

  useEffect(() => {
    console.info(
      `[GameLifecycle] Game screen ${JSON.stringify({ screen: screenFromState, location: locationName })}`,
    );
  }, [screenFromState, locationName]);

  // A tournament is live from the moment its step starts until it is cleaned up, which spans
  // the bracket, every bout the player fights, and the events between them.
  const inTournament = useSelector(
    (state: RootState) => state.tournament.tournamentId !== undefined,
  );
  const exitingMysticalRegion = useSelector(
    (state: RootState) => state.mysticalRegion.exiting ?? false,
  );

  const [currentScreen, setCurrentScreen] = useState<ScreenType>(screenFromState);
  // Battle data is cleared on departure. World Shaping handles its own entrance.
  const immediate =
    currentScreen === 'battles' || (screenFromState === 'worldShaping' && !exitingMysticalRegion);
  const displayedScreen = immediate ? screenFromState : currentScreen;
  usePlayerMetricTime(displayedScreen);
  const backingMineId = useSelector((state: RootState) =>
    state.screen.screen === 'mine' || displayedScreen === 'mine'
      ? getActiveMineConfig(state.location.current)?.id
      : undefined,
  );
  const mineRendererCache = useMemo(
    () => (backingMineId ? createMineRendererCache() : undefined),
    [backingMineId],
  );
  useEffect(() => () => mineRendererCache?.dispose(), [mineRendererCache]);
  const [transition, setTransition] = useState<'out' | 'in' | undefined>(undefined);
  const [screenElement, setScreenElement] = useState<HTMLElement | null>(null);
  const screenRef = useCallback((node: HTMLElement | null) => setScreenElement(node), []);
  const doingTransition = useRef<boolean>(false);
  const previousLocation = useRef(locationName);

  const currentBackground = useRef<string>('');
  // Seed from the starting location so the very first paint already has a
  // background instead of flashing the dark page body for a frame.
  const [persistentBackground, setPersistentBackground] = useState<string>(
    () => location?.image ?? '',
  );
  const [persistentScreenEffect, setPersistentScreenEffect] = useState<
    ScreenEffectType | undefined
  >(() => location?.screenEffect);

  const setBackground = useCallback((image: string, screenEffect?: ScreenEffectType) => {
    setPersistentBackground(image);
    setPersistentScreenEffect(screenEffect);
  }, []);

  const lastTime = useRef<number>(Date.now());
  useEffect(() => {
    const now = Date.now();
    const elapsed = now - lastTime.current;
    lastTime.current = now;

    dispatch(updatePlaytime(elapsed));
  }, [currentScreen]);

  const createScreen = (screen: ScreenType): ReactNode => {
    // Check for modded screens first
    const modScreen = modScreenRegistry.getScreen(screen);
    if (modScreen) {
      return (
        <ModScreenWrapper
          key={modScreen.key}
          component={modScreen.component}
          modName={modScreen.source}
        />
      );
    }

    // Built-in screens
    switch (screen) {
      case 'fallenStar':
        return <FallenStarScreen key="fallenStar" />;
      case 'trainingGround':
        return <TrainingGroundScreen key="trainingGround" />;
      case 'discipleGuidance':
        return <DiscipleGuidanceScreen key="discipleGuidance" />;
      case 'sectRegistry':
        return <SectRegistryScreen key="sectRegistry" />;
      case 'battles':
        return <BattleScreen key="battles" />;
      case 'challengeBoard':
        return <ChallengeBoardScreen key="challengeBoard" />;
      case 'combat':
        return <CombatScreen key="combat" />;
      case 'crafting':
        return <CraftingScreen key="crafting" />;
      case 'recipe':
        return <RecipeScreen key="recipe" />;
      case 'location':
        return <LocationScreen key={locationName} />;
      case 'mission':
        return <MissionHallScreen key="mission" />;
      case 'manual':
        return <ManualPavilionScreen key="manual" />;
      case 'cultivation':
        return <CultivationChamberScreen key="cultivation" />;
      case 'map':
        return <WorldMapScreen key="map" />;
      case 'healer':
        return <HealerScreen key="healer" />;
      case 'market':
        return <MarketScreen key="market" />;
      case 'favour':
        return <FavourExchangeScreen key="favour" />;
      case 'vault':
        return <TreasureVaultScreen key="vault" />;
      case 'newgame':
        return <NewGameScreen key="newgame" />;
      case 'event':
        return <EventScreen key="event" />;
      case 'herbField':
        return <HerbGardenScreen key="herbField" />;
      case 'mine':
        return <MineScreen key="mine" />;
      case 'recipeLibrary':
        return <RecipeLibraryScreen key="recipeLibrary" />;
      case 'requestBoard':
        return <RequestBoardScreen key="requestBoard" />;
      case 'rumours':
        return <RumoursScreen key="rumours" />;
      case 'compendium':
        return <CompendiumScreen key="compendium" />;
      case 'auction':
        return <AuctionScreen key="auction" />;
      case 'mysticalRegion':
        return <MysticalRegionScreen key="mysticalRegion" />;
      case 'expedition':
        return <ExpeditionScreen key="expedition" />;
      case 'tournament':
        return <TournamentScreen key="tournament" />;
      case 'library':
        return <LibraryScreen key="library" />;
      case 'house':
        return <HouseScreen key="house" />;
      case 'altar':
        return <CompressionAltarScreen key="altar" />;
      case 'research':
        return <ResearchScreen key="research" />;
      case 'dualCultivation':
        return <DualCultivationScreen key="dualCultivation" />;
      case 'guild':
        return <GuildScreen key="guild" />;
      case 'pillarGrid':
        return <PillarGridScreen key="pillarGrid" />;
      case 'lifeScreen':
        return <LifeScreen key="lifeScreen" />;
      case 'worldShaping':
        return <WorldShapingScreen key="worldShaping" />;
      case 'stoneCutting':
        return <JadeCuttingGame key="stoneCutting" />;
      case 'reforge':
        return <ReforgeScreen key="reforge" />;
      case 'tenThousandFlames':
        return <FurnaceScreen key="furnace" />;
      case 'soulShardDelve':
        return <SoulShardDelveScreen key="soulShardDelve" />;
      case 'enchantmentShop':
        return <EnchantmentShopScreen key="enchantmentShop" />;
      case 'formationPuzzle':
        return <FormationPuzzleScreen key="formationPuzzle" />;
    }

    dispatch(navigate('map'));
  };

  const setBgm = (screen: ScreenType) => {
    const setLocationBgm = () => {
      const locationTracks = musicMap[location?.music ?? 'Sect'] ?? musicMap.Sect;
      const preferredTrack = locationTracks[0];
      if (settlementMusic.includes(preferredTrack)) {
        audioContext.setBgm(settlementMusic, {
          shuffleLoop: true,
          preferredTrack,
        });
      } else if (locationMusic.includes(preferredTrack)) {
        audioContext.setBgm(locationMusic, {
          shuffleLoop: true,
          preferredTrack,
        });
      } else {
        audioContext.setBgm(locationTracks);
      }
    };

    // Check for modded screens first
    const modScreen = modScreenRegistry.getScreen(screen);
    if (modScreen) {
      if (modScreen.music && musicMap[modScreen.music]) {
        audioContext.setBgm(musicMap[modScreen.music]);
        audioContext.setBgmOverride(undefined);
      } else {
        setLocationBgm();
        audioContext.setBgmOverride(undefined);
      }
      return;
    }

    // Built-in screens
    switch (screen) {
      case 'crafting':
        setLocationBgm();
        audioContext.setBgmOverride(musicMap.Crafting, { shuffleLoop: true });
        break;
      case 'combat':
        setLocationBgm();
        audioContext.setBgmOverride(combatCustomBgm || musicMap.Combat, {
          shuffleLoop: true,
        });
        break;
      case 'battles':
        setLocationBgm();
        audioContext.setBgmOverride(musicMap[battleBgm ?? 'Combat'], {
          shuffleLoop: true,
        });
        break;
      case 'newgame':
        audioContext.setBgm(musicMap.Liangtiao);
        audioContext.setBgmOverride(undefined);
        break;
      case 'mine': {
        const mineConfig = getActiveMineConfig(locationName);
        const cue = mineConfig?.music ?? 'Mine';
        audioContext.setBgm(musicMap[cue] ?? musicMap.Mine);
        audioContext.setBgmOverride(undefined);
        break;
      }
      case 'soulShardDelve':
        audioContext.setBgm(musicMap.SoulShard);
        audioContext.setBgmOverride(undefined);
        break;
      case 'expedition':
        audioContext.setBgm(musicMap.Expedition);
        audioContext.setBgmOverride(undefined);
        break;
      case 'mysticalRegion':
      case 'altar':
        audioContext.setBgm(musicMap.Tomb);
        audioContext.setBgmOverride(undefined);
        break;
      case 'dualCultivation':
        setLocationBgm();
        audioContext.setBgmOverride(musicMap.DualCultivation);
        break;
      case 'event':
      case 'formationPuzzle':
        if (eventBgm) {
          audioContext.setBgm(musicMap[eventBgm]);
        } else {
          setLocationBgm();
        }
        audioContext.setBgmOverride(undefined);
        break;
      case 'fallenStar':
      case 'recipe':
      case 'location':
      case 'mission':
      case 'manual':
      case 'cultivation':
      case 'map':
      case 'healer':
      case 'market':
      case 'favour':
      case 'herbField':
      case 'recipeLibrary':
      case 'requestBoard':
      case 'rumours':
      case 'compendium':
      case 'auction':
      case 'tournament':
      case 'library':
      case 'house':
      case 'research':
      case 'pillarGrid':
      case 'lifeScreen':
      case 'worldShaping':
      case 'guild':
      case 'stoneCutting':
      case 'trainingGround':
      case 'discipleGuidance':
      case 'sectRegistry':
      case 'challengeBoard':
      case 'tenThousandFlames':
      case 'enchantmentShop':
        setLocationBgm();
        audioContext.setBgmOverride(undefined);
        break;
      case 'reforge':
        setLocationBgm();
        audioContext.setBgmOverride(musicMap.Crafting, { shuffleLoop: true });
        break;
    }
  };

  const setAmbience = (screen: ScreenType) => {
    // Check for modded screens first
    const modScreen = modScreenRegistry.getScreen(screen);
    if (modScreen) {
      if (modScreen.ambience && ambienceMap[modScreen.ambience]) {
        audioContext.setAmbience(ambienceMap[modScreen.ambience]);
      } else {
        audioContext.setAmbience(undefined);
      }
      return;
    }

    // Built-in screens
    switch (screen) {
      case 'location':
      case 'event':
      case 'combat':
      case 'map':
      case 'tournament':
      case 'dualCultivation':
        audioContext.setAmbience(location?.ambience ? ambienceMap[location.ambience] : undefined);
        break;
      case 'herbField':
        audioContext.setAmbience(ambienceMap.HerbField);
        break;
      case 'market':
      case 'favour':
      case 'stoneCutting':
      case 'enchantmentShop':
        audioContext.setAmbience(ambienceMap.Market);
        break;
      case 'recipe':
      case 'crafting':
      case 'tenThousandFlames':
        audioContext.setAmbience(ambienceMap.Forge);
        break;
      case 'auction':
        audioContext.setAmbience(ambienceMap.AuctionHall);
        break;
      case 'recipeLibrary':
      case 'requestBoard':
      case 'rumours':
      case 'mission':
      case 'healer':
      case 'manual':
      case 'compendium':
      case 'library':
      case 'sectRegistry':
      case 'guild':
        audioContext.setAmbience(ambienceMap.SectHall);
        break;
      case 'cultivation':
      case 'altar':
      case 'research':
      case 'pillarGrid':
        audioContext.setAmbience(ambienceMap.CultivationChamber);
        break;
      case 'newgame':
        audioContext.setAmbience(undefined);
        break;
      case 'mine': {
        const mineConfig = getActiveMineConfig(locationName);
        const cue = mineConfig?.ambience ?? 'Crypt';
        audioContext.setAmbience(ambienceMap[cue] ?? ambienceMap.Crypt);
        break;
      }
      case 'mysticalRegion':
      case 'soulShardDelve':
      case 'expedition':
        audioContext.setAmbience(ambienceMap.Crypt);
        break;
      case 'house':
      case 'formationPuzzle':
        audioContext.setAmbience(undefined);
        break;
      case 'trainingGround':
      case 'challengeBoard':
        audioContext.setAmbience(location?.ambience ? ambienceMap[location.ambience] : undefined);
        break;
    }
  };

  const doTransition = async (screen: ScreenType) => {
    // Track screen view and update screen time tracker
    const screenTimeTracker = getScreenTimeTracker();
    if (screenTimeTracker) {
      screenTimeTracker.setScreen(screen);
    }
    trackScreenView(screen);

    if (screen === 'newgame' || immediate) {
      setCurrentScreen(screen);
      setTransition(undefined);
      return;
    }

    doingTransition.current = true;
    try {
      setTransition('in');
      if (currentScreen === 'mysticalRegion' && exitingMysticalRegion) {
        await waitForOpacityTransition(screenElement);
      } else {
        await delay(SCREEN_TRANSITION_MS);
      }
      if (currentScreen === 'mysticalRegion' && exitingMysticalRegion) {
        dispatch(cleanupMysticalRegion());
      }
      setCurrentScreen(screen);
      await delay(SCREEN_TRANSITION_MS * 0.5);
      setTransition('out');
      await delay(SCREEN_TRANSITION_MS);
      setTransition(undefined);
    } finally {
      doingTransition.current = false;
    }
  };

  const contextValue: BackgroundContextProps = useMemo(
    () => ({ currentBackground, setBackground }),
    [currentBackground, setBackground],
  );

  useEffect(() => {
    if (doingTransition.current) {
      return;
    }

    if (exitingMysticalRegion && currentScreen !== 'mysticalRegion') {
      dispatch(cleanupMysticalRegion());
    }

    const next = screenFromState;
    const changedLocation = previousLocation.current !== locationName;
    previousLocation.current = locationName;
    if (next !== currentScreen || (next === 'location' && changedLocation)) {
      doTransition(next);
    }

    setBgm(next);
    setAmbience(next);
    // The crowd belongs to the tournament rather than to any one screen, so it is driven off
    // the live tournament and layered over whatever ambience the location is playing. That
    // keeps the stands audible through the bracket and straight into the player's own bouts,
    // where the screen (and its ambience) changes underneath it.
    audioContext.setAmbienceOverlay(inTournament ? ambienceMap.Crowd : undefined);
  });

  // In-game the root owns a single persistent background that survives screen
  // swaps. Screens fade out, swap underneath, and fade back in over it, so the
  // background image and its ambient screen effect never blink or flash.
  const accessibility = vfxContext.accessibilityMode;
  const screenFaded = !accessibility && transition === 'in' && displayedScreen === currentScreen;

  // Screens that paint their own full-screen opaque backdrop fully hide the
  // persistent ambient background, so skip rendering it (and its animated screen
  // effect) behind them. Left mounted, that effect keeps rendering full-screen
  // every frame through the shared WebGL loop with no visible pixels, and its
  // fragment overdraw steals GPU budget from the screen on top. That occluded
  // overdraw is what made the pillar grid stutter unless VFX quality was lowered.
  // A departing screen can clear its content before the router swaps it. Keep
  // the background visible throughout the fade, including that first render.
  const ambientBackgroundOccluded =
    displayedScreen === screenFromState &&
    transition === undefined &&
    screenOccludesAmbientBackground(displayedScreen);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
      }}
    >
      {persistentBackground && !accessibility && !ambientBackgroundOccluded && (
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <BackgroundImageVisual
            image={persistentBackground}
            screenEffect={persistentScreenEffect}
          />
        </Box>
      )}
      <BackgroundContext.Provider value={contextValue}>
        <Box
          ref={screenRef}
          data-controller-screen={displayedScreen}
          style={{
            opacity: screenFaded ? 0 : 1,
            transition: accessibility ? undefined : `opacity ${SCREEN_TRANSITION_MS}ms ease-in-out`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            display: 'flex',
          }}
        >
          <MineRendererCacheContext.Provider value={mineRendererCache}>
            <WorldRendererProvider>{createScreen(displayedScreen)}</WorldRendererProvider>
          </MineRendererCacheContext.Provider>
        </Box>
      </BackgroundContext.Provider>
      <Box
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 999,
        }}
      >
        <ModUISlot name={displayedScreen} element={screenElement} />
      </Box>
      {transition && !accessibility && (
        <Box
          style={{
            transition: `opacity ${SCREEN_TRANSITION_MS}ms ease-in-out`,
            opacity: screenFaded ? 0.5 : 0,
          }}
          sx={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          <BounceLoadingText text={t('Loading...')} />
        </Box>
      )}
    </Box>
  );
};
