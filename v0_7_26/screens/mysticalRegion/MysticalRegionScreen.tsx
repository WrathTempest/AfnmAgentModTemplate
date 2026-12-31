import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import type { AppDispatch, RootState } from '../../store';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';

import dangerBg from '../../assets/screens/mysticalRegion/battle.png';
import blessingBg from '../../assets/screens/mysticalRegion/blessing.png';
import curseBg from '../../assets/screens/mysticalRegion/curseBg.png';
import rewardBg from '../../assets/screens/mysticalRegion/reward.png';

import dialogBg from '../../assets/screens/mysticalRegion/mysticRegionBg.png';

import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';

import Prando from 'prando';
import { GameDialog } from '../../components/game/GameDialog';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { formationCoreAcquireEvent } from '../../data/events/formationCoreAcquireEvent';
import { itemMap } from '../../data/items/items';
import { blessingMap } from '../../data/mysticalRegion/blessings/blessings';
import { mysticalRegionDefinitionMap } from '../../data/mysticalRegion/definitions';
import { regionMonsterMap } from '../../data/mysticalRegion/monsters';
import {
  mysticalRegionBlessings,
  mysticalRegionCurses,
  mysticalRegionPortals,
  mysticalRegionProgression,
  mysticalRegionRewards,
} from '../../data/tutorial/tutorialIds';
import { startEvent } from '../../store/slices/event/eventSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { beginExitMysticalRegion } from '../../store/slices/mysticalRegionSlice';
import { EventStep, RegionProgress } from '../../types';
import { MysticalKeyItem, RegionMonsters, RewardPool } from '../../types/item';
import { contentTypeToProgress } from '../../types/mysticalRegion';
import { withCombatBuffs } from '../../util/withCombatBuffs';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getPlayerEntityCacheRevision } from '../../util/playerEntityCacheRevision';
import { getEncounterEntityForTooltip } from '../../util/getEliteEntityForKey';
import { getFullItem } from '../../util/getFullItem';
import { PortalComponent } from './PortalComponent';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { useRewardAnimationSpeed } from '../../components/contexts/gameSettings/useRewardAnimationSpeed';
import { Realm, realms } from '../../types/realm';
import { mysticalRegionProgress } from '../../data/quests/questFlags';
import { getMysticalRegionRewardPools } from '../../util/getMysticalRegionRewardPools';
import { getPortalImg } from './getPortalImg';
import { EncounterPortal } from './EncounterPortal';
import { getProgressDesc } from './getProgressDesc';
import { CurseStep } from './CurseStep';
import { BlessingStep } from './BlessingStep';
import { MysticalRegionEventStep } from './MysticalRegionEventStep';
import { RewardsStep } from './RewardsStep';
import { PedestalStep } from './PedestalStep';
import { RegionProgressComponent } from './RegionProgressComponent';

/**
 * Wraps a default mystical-region step in a layout that, when a definition
 * supplies custom event steps for the current progress, prepends an event
 * portal above the default view. The event portal must be clicked (dispatching
 * the mod-supplied steps) before the player can proceed to the default step.
 *
 * Centralising this here keeps the per-progress switch below readable and
 * makes the event-injection behaviour easy to audit.
 */
function injectEventBefore(
  defaultNode: React.ReactElement,
  events: EventStep[] | undefined,
  rng: Prando,
  currentProgress: RegionProgress,
  keyName: string,
): React.ReactElement {
  if (!events || events.length === 0) return defaultNode;
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mb: 4,
        }}
      >
        <MysticalRegionEventStep events={events} currentProgress={currentProgress} rng={rng} />
      </Box>
      <Box
        key={keyName}
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {defaultNode}
      </Box>
    </>
  );
}

export const MysticalRegionScreen: React.FC = () => {
  const theme = useTheme();
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();
  const rewardAnimSpeed = useRewardAnimationSpeed();
  const analytics = useAnalytics();

  const region = useSelector((state: RootState) => state.mysticalRegion);
  const player = useSelector((state: RootState) => state.player.player);

  const { flags } = useGameFlags();
  const rngSeed =
    flags['month'] + (region.key ?? '') + flags['day'] + 'region' + region.progressIndex;
  const rng = new Prando(rngSeed);

  const key: MysticalKeyItem = itemMap[region.key ?? ''] as MysticalKeyItem;

  // If the key references a MysticalRegionDefinition by id (a mod-added
  // override), pull it from the registry. Lookups tolerate missing ids by
  // returning undefined, which lets the screen fall back to the key's own
  // overrides and the realm monster map.
  const regionDefinition =
    key?.overrideRegion !== undefined ? mysticalRegionDefinitionMap[key.overrideRegion] : undefined;

  // When the definition supplies a `factionCurses` override it fully replaces
  // the key's faction curses. Child components consume `factionCurses` from
  // the `MysticalKeyItem` they receive, so we materialise an effective key
  // here to avoid having to thread the override through every caller.
  const effectiveKey: MysticalKeyItem | undefined = useMemo(() => {
    if (!key) return key;
    if (!regionDefinition || regionDefinition.factionCurses === undefined) return key;
    return { ...key, factionCurses: regionDefinition.factionCurses };
  }, [key, regionDefinition]);

  let regionProgress = contentTypeToProgress[key?.contentType ?? 'balanced'];
  if (key?.kind === 'mystical_key' && key?.hasCorePedestal) {
    regionProgress = [...regionProgress];
    regionProgress.splice(regionProgress.length - 1, 0, 'pedestal');
  }

  const currentProgress = region.failedRegion
    ? regionProgress[regionProgress.length - 1]
    : regionProgress[region.progressIndex];

  const encounterPool: RegionMonsters =
    regionDefinition?.encounterPool ??
    key?.overrideEncounterPool ??
    regionMonsterMap[key?.realm ?? 'mundane'];

  const overrideEventSteps = regionDefinition?.eventSteps?.[currentProgress];

  const getBackground = (): string => {
    switch (currentProgress) {
      case 'blessing':
        return blessingBg;
      case 'reward':
      case 'pedestal':
        return rewardBg;
      case 'mob':
      case 'elite':
      case 'boss':
        return dangerBg;
      case 'curse':
      case 'glitch':
        return curseBg;
    }
  };
  const bg = getBackground();

  const leave = () => {
    if (region.exiting) return;

    analytics.addDesignEvent([player.realm, 'mysticKeyComplete'], {
      name: key.name,
      success: region.failedRegion ? 0 : 1,
      failed: region.failedRegion ? 1 : 0,
    });

    if (!region.failedRegion) {
      const realmIndex = realms.indexOf(key.realm as Realm);
      const current = flags[mysticalRegionProgress] || 0;

      if (realmIndex > current) {
        dispatch(setFlag({ flag: mysticalRegionProgress, value: realmIndex }));
      }
    }

    dispatch(beginExitMysticalRegion());
  };

  useDiscordPresence(
    t('Challenging {name}', {
      name: key ? t(key.displayName ?? key.name) : '',
    }),
  );

  // Create a player entity that includes all currently active region blessings,
  // matching what the actual combat entity will look like when combat starts.
  const entityRevision = getPlayerEntityCacheRevision();
  const tooltipBlessings = useMemo(
    () =>
      Object.freeze(
        region.blessings.map((e) => {
          const blessing = blessingMap[e];
          return {
            ...blessing.buff,
            stacks: blessing.stacks,
          };
        }),
      ),
    [region.blessings, entityRevision],
  );
  const createPlayerEntityForTooltip = () =>
    withCombatBuffs(getPlayerCombatEntity(), tooltipBlessings);

  const isCombatProgress = (progress: RegionProgress): progress is 'mob' | 'elite' | 'boss' =>
    progress === 'mob' || progress === 'elite' || progress === 'boss';
  const previewProgressIndex =
    currentProgress !== undefined && isCombatProgress(currentProgress)
      ? region.progressIndex
      : regionProgress.findIndex(
          (progress, index) => index >= region.progressIndex && isCombatProgress(progress),
        );
  const previewProgress =
    previewProgressIndex >= 0 ? regionProgress[previewProgressIndex] : undefined;
  const previewEnemy =
    previewProgress !== undefined && isCombatProgress(previewProgress)
      ? (() => {
          const pool = encounterPool[previewProgress];
          if (pool.length === 0) return undefined;
          // Match the seeded encounter choice without consuming the portal's RNG state.
          const previewRng = new Prando(
            `${flags['month']}${region.key ?? ''}${flags['day']}region${previewProgressIndex}`,
          );
          return pool[previewRng.nextInt(0, pool.length - 1)];
        })()
      : undefined;
  const curseEntityForTooltip = useMemo(
    () =>
      key
        ? getEncounterEntityForTooltip(key, previewEnemy ? [previewEnemy] : undefined, flags)
        : undefined,
    [key, previewEnemy, flags],
  );

  if (!key || key.kind !== 'mystical_key') {
    return null;
  }

  const rewardPools: RewardPool[] = getMysticalRegionRewardPools(key, flags);

  const earnedRewardPools = rewardPools.flatMap((pool) => [pool, ...(pool.attunementPools ?? [])]);

  const regionComplete =
    region.rewards.filter(
      (e, i) =>
        !region.openedRewards[i] &&
        (e === vesselTrophy.name || earnedRewardPools.find((p) => p.name === e)),
    ).length === 0;

  const createContents = () => {
    switch (currentProgress) {
      case 'curse':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <CurseStep
              mysticalKey={effectiveKey ?? key}
              rngSeed={rngSeed}
              curseEntity={curseEntityForTooltip ?? createPlayerEntityForTooltip()}
              rewardPools={rewardPools}
            />
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'curse',
        );
      case 'mob':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <EncounterPortal
              mysticalKey={effectiveKey ?? key}
              rng={rng}
              pool={encounterPool.mob}
              encounterName={t('Encounter')}
              currentProgress={currentProgress}
            />
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'mob',
        );
      case 'elite':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <EncounterPortal
              mysticalKey={effectiveKey ?? key}
              rng={rng}
              pool={encounterPool.elite}
              encounterName={t('Hard Encounter')}
              currentProgress={currentProgress}
            />
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'elite',
        );
      case 'boss':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <EncounterPortal
              mysticalKey={effectiveKey ?? key}
              rng={rng}
              pool={encounterPool.boss}
              encounterName={t('Brutal Encounter')}
              currentProgress={currentProgress}
            />
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'boss',
        );
      case 'blessing':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <BlessingStep
              mysticalKey={effectiveKey ?? key}
              rngSeed={rngSeed}
              playerEntity={createPlayerEntityForTooltip()}
              curseEntity={curseEntityForTooltip ?? createPlayerEntityForTooltip()}
              rewardPools={rewardPools}
            />
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'blessing',
        );
      case 'reward':
        return injectEventBefore(
          <Box
            sx={{
              position: 'relative',
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                overflowY: 'auto',
                overflowX: 'hidden',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '50px',
                }}
              >
                <RewardsStep
                  rng={rng}
                  regionComplete={regionComplete}
                  leave={leave}
                  rewardAnimSpeed={rewardAnimSpeed}
                  mysticalKey={effectiveKey ?? key}
                  rewardPools={earnedRewardPools}
                />
              </Box>
            </Box>
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'reward',
        );
      case 'pedestal':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                alignSelf: 'center',
              }}
            >
              <PedestalStep mysticalKey={effectiveKey ?? key} rng={rng} rewardPools={rewardPools} />
            </Box>
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'pedestal',
        );
      case 'glitch':
        return injectEventBefore(
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                alignSelf: 'center',
              }}
            >
              <PortalComponent
                img={getPortalImg(currentProgress)}
                rng={rng}
                ariaLabel={t('Enter mysterious glitched portal')}
                onClick={() => {
                  const event = { ...formationCoreAcquireEvent };
                  dispatch(
                    startEvent({
                      player: player,
                      gameEvent: event,
                    }),
                  );
                }}
                footer={
                  <Typography
                    sx={{
                      color: 'white',
                      textAlign: 'center',
                      alignSelf: 'center',
                    }}
                  >
                    {t('Enter £%*!=+-)& _)*$')}
                  </Typography>
                }
                tooltip={<TooltipLine>{getProgressDesc(currentProgress)}</TooltipLine>}
              />
            </Box>
          </Box>,
          overrideEventSteps,
          rng,
          currentProgress,
          'glitch',
        );
    }
  };

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Screen reader announcements */}
        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={{
            position: 'absolute',
            left: '-10000px',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
          }}
        >
          {currentProgress === 'reward'
            ? t('Reached final rewards stage. Collect your earned rewards.')
            : t(`Current stage: {stage}`, {
                stage: getProgressDesc(currentProgress),
              })}
        </Box>
        <BackgroundImage image={bg} screenEffect="chromatic" />

        <GameDialog
          dialogZIndex={theme.zIndex.modal - 2}
          id={tutorialContexts.mysticalRegion}
          removePad
          title={t(key.displayName ?? key.name)}
          borderType="mystic"
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              overflow: 'hidden',
              py: 3,
              color: '#e8d4a0',
              background: 'radial-gradient(circle, #2a2520, black)',
            }}
          >
            <Box
              component="img"
              src={dialogBg}
              alt=""
              aria-hidden="true"
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                left: '0',
                top: '0',
                objectFit: 'cover',
                opacity: 0.6,
              }}
            />
            <Box
              sx={{
                flexGrow: 1,
                m: 1,
                display: 'flex',
                flexDirection: 'column',
                zIndex: 1,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <TutorialWrapper elementId={mysticalRegionProgression}>
                  <Box
                    role="list"
                    aria-label={t('Mystical Region Progress')}
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mt: 9,
                    }}
                  >
                    <RegionProgressComponent regionProgress={regionProgress} />
                  </Box>
                </TutorialWrapper>
              </Box>

              <TutorialWrapper elementId={mysticalRegionPortals}>
                {createContents()}
              </TutorialWrapper>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <TutorialWrapper elementId={mysticalRegionBlessings}>
                  <Box
                    role="region"
                    aria-label={t('Active Blessings')}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      width: '200px',
                      px: 2,
                      py: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                        fontSize: '120%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Blessings')}
                    </Typography>
                    <Box
                      role="list"
                      sx={{
                        display: 'flex',
                        minHeight: '30px',
                        gap: '5px',
                      }}
                    >
                      {region.blessings.map((e) => {
                        const blessing = blessingMap[e];
                        return (
                          <GameTooltip
                            provider={() => (
                              <BuffTooltip
                                buff={{
                                  ...blessing.buff,
                                  name: t('Blessing of {name}', {
                                    name: t(blessing.buff.displayName ?? blessing.buff.name),
                                  }),
                                  colour: 'darkgreen',
                                  stacks: blessing.stacks,
                                }}
                                entity={createPlayerEntityForTooltip()}
                              />
                            )}
                          >
                            <Box role="listitem">
                              <Badge
                                badgeContent={
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'center',
                                      width: '16px',
                                      height: '16px',
                                      background: 'black',
                                      color: 'white',
                                      borderRadius: '50%',
                                      p: 0.25,
                                      marginTop: '-15px',
                                      marginRight: '25px',
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        textAlign: 'center',
                                        fontSize: '90%',
                                      }}
                                    >
                                      {blessing.stacks}
                                    </Typography>
                                  </Box>
                                }
                                anchorOrigin={{
                                  vertical: 'bottom',
                                  horizontal: 'right',
                                }}
                              >
                                <Avatar
                                  src={blessing.buff.icon}
                                  aria-label={t(
                                    'Blessing of {name}, {stacks} [[{stacks} | 1 : stack | stacks]]',
                                    {
                                      name: t(blessing.buff.displayName ?? blessing.buff.name),
                                      stacks: blessing.stacks,
                                    },
                                  )}
                                  sx={{
                                    background: 'darkgreen',
                                    border: '2px outset gold',
                                  }}
                                />
                              </Badge>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  </Box>
                </TutorialWrapper>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <TutorialWrapper elementId={mysticalRegionCurses}>
                  <Box
                    role="region"
                    aria-label={t('Active Curses')}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      width: '200px',
                      px: 2,
                      py: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                        fontSize: '120%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Curses')}
                    </Typography>
                    <Box
                      role="list"
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        minHeight: '30px',
                        gap: '5px',
                      }}
                    >
                      {[
                        ...(effectiveKey?.factionCurses ?? key.factionCurses),
                        ...region.curses,
                      ].map((e) => {
                        const curse = blessingMap[e];
                        return (
                          <GameTooltip
                            provider={() => (
                              <BuffTooltip
                                buff={{
                                  ...curse.buff,
                                  displayName: t('Curse of {name}', {
                                    name: t(curse.buff.displayName ?? curse.buff.name),
                                  }),
                                  colour: 'darkred',
                                  stacks: curse.stacks,
                                }}
                                entity={curseEntityForTooltip ?? createPlayerEntityForTooltip()}
                              />
                            )}
                          >
                            <Box role="listitem">
                              <Badge
                                badgeContent={
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'center',
                                      width: '16px',
                                      height: '16px',
                                      background: 'black',
                                      color: 'white',
                                      borderRadius: '50%',
                                      p: 0.25,
                                      marginTop: '-15px',
                                      marginRight: '25px',
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        textAlign: 'center',
                                        fontSize: '90%',
                                      }}
                                    >
                                      {curse.stacks}
                                    </Typography>
                                  </Box>
                                }
                                anchorOrigin={{
                                  vertical: 'bottom',
                                  horizontal: 'right',
                                }}
                              >
                                <Avatar
                                  src={curse.buff.icon}
                                  aria-label={t(
                                    'Curse of {name}, {stacks} [[{stacks} | 1 : stack | stacks]]',
                                    {
                                      name: t(curse.buff.displayName ?? curse.buff.name),
                                      stacks: curse.stacks,
                                    },
                                  )}
                                  sx={{
                                    background: 'darkred',
                                    border: '2px outset gold',
                                  }}
                                />
                              </Badge>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  </Box>
                </TutorialWrapper>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <TutorialWrapper elementId={mysticalRegionRewards}>
                  <Box
                    role="region"
                    aria-label={t('Earned Rewards')}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      width: '200px',
                      px: 2,
                      py: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                        fontSize: '120%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Rewards')}
                    </Typography>
                    <Box
                      role="list"
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        minHeight: '30px',
                        gap: '5px',
                      }}
                    >
                      {region.rewards.map((e) => {
                        const pool = earnedRewardPools.find((reward) => reward.name === e);
                        const label = t(pool?.displayName ?? e);
                        const accessibleLabel = label.replace(/<\/?glitch>/g, '');
                        return (
                          <GameTooltip
                            provider={() => (
                              <GameTooltipBox>
                                <TooltipLine>{parseTooltipLine(label)}</TooltipLine>
                              </GameTooltipBox>
                            )}
                          >
                            <Box
                              role="listitem"
                              aria-label={t('Reward: {name}', { name: accessibleLabel })}
                              sx={{
                                position: 'relative',
                              }}
                            >
                              <Avatar src={stepReward} aria-hidden="true" />
                              <Avatar
                                src={
                                  e === vesselTrophy.name
                                    ? vesselTrophy.icon
                                    : getFullItem(pool?.rewards[0].item)?.icon
                                }
                                aria-hidden="true"
                                sx={{
                                  position: 'absolute',
                                  bottom: 0,
                                  right: 0,
                                  width: '20px',
                                  height: '20px',
                                }}
                              />
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  </Box>
                </TutorialWrapper>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
              </Box>
            </Box>
          </Box>
        </GameDialog>

        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: 'none',
            zIndex: theme.zIndex.modal - 1,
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
    </>
  );
};
