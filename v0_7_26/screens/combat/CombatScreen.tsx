import { trackDefeatLog } from '../../combat/defeatAnalysis';
import { clearCombatMessages } from '../../combat/dropRenderOutput';
import { opponentOverlayBuffs } from '../../util/buffCombatImage';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';

import { GameDialog } from '../../components/game/GameDialog';
import { getCombatVisibilityButtonLayout } from '../../components/game/debugButtonPosition';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import {
  updateCurrentCombatState,
  updateCurrentCombatLog,
  registerCombatStateSetter,
} from '../../mod/combatStateRegistry';
import { trackCombatSummary, updateCompletedCombatSummary } from '../../mcp/combatSummary';
import { recordCombatComplete } from '../../store/slices/monthSlice';
import { CombatEntity, CombatMessage, PlayerEntity } from '../../types/entity';

import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { CombatArena } from './CombatArena';
import { MemoCombatEntityComponent } from './CombatEntityComponent';
import { techniquePriorities } from '../../types/technique';
import type { CombatVfxCue } from '../../types/combatVfx';
import { techniqueVfxStrength } from './vfx/techniqueVfx';
import { CombatPresentation } from './presentation/playback';
import { combatArenaTerrain } from './presentation/terrain';
import { locationMap } from '../../data/locations/locations';
import { nineMountainSect } from '../../data/locations/sect/nineMountainSect';
import { MemoCombatRoundOrder } from './CombatRoundOrder';
import { CombatReplayControls, MemoCombatActionBar } from './CombatActionBar';
import { FloatingMessage } from './FloatingMessage';
import { appendCombatMessage, type FloatingCombatMessage } from './combatMessages';
import { MemoCombatHeader } from './CombatHeader';
import { CombatLog } from './CombatLog';
import { RenderBounds } from './RenderBounds';
import { SHAKE_PRESETS } from './useScreenShake';
import { CombatShake } from './CombatShake';

import {
  CombatContext,
  combatSpeeds,
  type CombatSpeed,
} from '../../components/contexts/combat/combatContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getActivePlayerPosePack } from '../../util/getPlayerImages';
import { playerCombatImages } from '../../util/playerCombatImages';
import { getFigmentCombatImagesFromCustom } from '../../util/getFigmentCustomImages';
import { getAvailableAutoUseItems } from '../../combat/getAvailableAutoUseItems';
import { getConsumedCountForStack, hasConsumedOncePerFight } from '../../combat/pillTracking';
import {
  loseCombat,
  resolveBetweenRoundOutcome,
  initCombat,
  consumePill,
  applyConcoction,
  applyCombatConsumable,
} from '../../combat/combatActions';

import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { CombatCompleteStatsDialog } from './CombatCompleteStatsDialog';
import { VictoryDialog } from './VictoryDialog';
import { CombatMetrics, playerTournamentFinalId } from './combatMetrics';
import { CombatReplay } from '../../combat/combatReplay';
import { useCombatReplayPlayback } from './useCombatReplayPlayback';
import ItemComponent from '../../components/game/ItemComponent';
import { getFullItem } from '../../util/getFullItem';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { CombatPillItem, ConcoctionItem, CombatItem, Item, CurrentCombatState } from '../../types';
import { getBuffsFromEffects, isBuffAlreadyActive } from '../../combat/itemBuffUtils';
import { AnimationQueueContext, useAnimationQueueManager } from './useAnimationQueue';
import LootBurst from './LootBurst';
import { lootGroundPosition } from './lootBurstMotion';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { CombatState } from '../../types/reduxState';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getEffectivePillToxicity } from '../../util/getEffectivePillToxicity';
import { useCombatEntry, uiEntryMotion } from './useCombatEntry';
import { motion } from 'motion/react';
import { resolveCombatEntityName } from '../../util/resolveCombatEntityName';
import { MemoCombatNameplate } from './CombatNameplate';
import { progenitorSongs } from '../../data/audio/progenitorSongs';
import { ProgenitorChorus } from './ProgenitorChorus';
import { TournamentCrowd } from '../tournament/TournamentCrowd';
import { TournamentAnnouncer } from '../tournament/TournamentAnnouncer';
import { useCombatCommentary } from './useCombatCommentary';
import { useTournamentConfig } from '../tournament/useTournament';
import { getToxicityMultiplier } from '../../util/getResistance';
import { normalizeGuidanceEntityImage } from '../discipleGuidance/guidanceImageUrls';
import { useCombatPreload } from './vfx/useCombatPreload';

// The animations that switch an entity's avatar to a different pose: its attack/cast
// poses (the technique priorities) plus 'hurt', which shows the hit pose. In
// 'Instant (Animated)' an entity plays one weighted pose from this set; element attacks
// are handled separately so they always play alongside the pose.
const poseAnimations = new Set<string>([...techniquePriorities.filter((p) => p !== ''), 'hurt']);

// A source's collected animations for a round. 'entity' sources (root + party members)
// pick one weighted pose; 'accessory' sources (buffs + artefacts) play their bump. Both
// additionally play every element attack they emitted.
type RoundAnimationSource = {
  kind: 'entity' | 'accessory';
  counts: Map<string, number>;
  vfx?: CombatVfxCue;
};

const isAttackAnimation = (name: string): boolean =>
  name === 'attack' || name.startsWith('attack_');

/**
 * Re-resolve the active uploaded-image variant for any figment party member
 * whose package declares variants, against the live combat variables of that
 * member merged with the game flags. Only the pose image URLs are swapped; the
 * existing (party-shrunk) scales are preserved so the avatar does not pop size
 * when a variant changes. Returns the same array reference when nothing changed
 * so the memoised entity stays identity-stable.
 */
const reEvaluatePartyPoses = (
  party: CombatEntity[] | undefined,
  gameFlags: Record<string, number>,
): CombatEntity[] | undefined => {
  if (!party?.length) return party;
  let changed = false;
  const next = party.map((member) => {
    if (member.entityType !== 'PlayerParty' || !member.customImages?.variants?.length) {
      return member;
    }
    const resolved = getFigmentCombatImagesFromCustom(member.customImages, {
      ...gameFlags,
      ...getVariablesFromEntity(member).asRecord(),
    });
    // Guard against a malformed custom-images package returning a partially
    // populated pose record (missing support/defensive/etc). Returning the
    // unchanged member keeps the avatar stable and avoids a runtime crash.
    if (
      !resolved ||
      !resolved.supportImage ||
      !resolved.defensiveImage ||
      !resolved.utilityImage ||
      !resolved.aggressiveImage ||
      !resolved.offensiveImage ||
      !resolved.hitImage
    ) {
      return member;
    }
    if (
      member.image === resolved.image &&
      member.imageFlipX === resolved.imageFlipX &&
      member.supportImage?.image === resolved.supportImage.image &&
      member.defensiveImage?.image === resolved.defensiveImage.image &&
      member.utilityImage?.image === resolved.utilityImage.image &&
      member.aggressiveImage?.image === resolved.aggressiveImage.image &&
      member.offensiveImage?.image === resolved.offensiveImage.image &&
      member.hitImage?.image === resolved.hitImage.image
    ) {
      return member;
    }
    changed = true;
    const swap = (
      next: { image: string; scale: number },
      prev: { image: string; scale: number } | undefined,
    ) => ({ ...next, scale: prev?.scale ?? next.scale });
    return {
      ...member,
      image: resolved.image,
      imageFlipX: resolved.imageFlipX,
      supportImage: swap(resolved.supportImage, member.supportImage),
      defensiveImage: swap(resolved.defensiveImage, member.defensiveImage),
      utilityImage: swap(resolved.utilityImage, member.utilityImage),
      aggressiveImage: swap(resolved.aggressiveImage, member.aggressiveImage),
      offensiveImage: swap(resolved.offensiveImage, member.offensiveImage),
      hitImage: swap(resolved.hitImage, member.hitImage),
    };
  });
  return changed ? next : party;
};

export const CombatScreen = () => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();
  const gameSettings = useContext(GameSettings);
  const isometricCombat = !gameSettings.disableIsometricCombat;
  const parentUIVisibility = useContext(UIVisibilityContext);
  const [hideCombatUI, setHideCombatUI] = useState(false);
  const hideUI = parentUIVisibility.hideUI || hideCombatUI;
  const toggleCombatUI = useCallback(() => {
    if (hideUI) {
      setHideCombatUI(false);
      parentUIVisibility.setHideUI(false);
    } else {
      setHideCombatUI(true);
    }
  }, [hideUI, parentUIVisibility.setHideUI]);
  const combatUIVisibility = useMemo(
    () => ({
      ...parentUIVisibility,
      hideUI,
      setHideUI: setHideCombatUI,
      toggleHideUI: toggleCombatUI,
    }),
    [parentUIVisibility, hideUI, toggleCombatUI],
  );
  const { muteItemSounds } = useContext(VolumeManagerContext);
  const isMobileLayout = useMobileLayout();

  // Pin the entry-sequence mount time so the same value is shared by every
  // child that asks for it. Empty deps so the value stays stable across
  // re-renders within a single combat; a new combat remounts the screen,
  // which is exactly when we want a fresh shuffle.
  useCombatEntry();

  const inventory = useSelector((state: RootState) => state.inventory);
  const quickAccess = useSelector((state: RootState) => state.player.player.quickAccess);
  const baseCombatState: CombatState = useSelector((state: RootState) => state.combat);
  const currentLocation = useSelector((state: RootState) => state.location.current);
  // The outgoing screen remains mounted briefly after combat cleanup clears its scenery.
  const [{ background, screenEffect, terrain }] = useState(() => {
    const { background, screenEffect } = baseCombatState;
    const eventLocation =
      locationMap[
        baseCombatState.eventStateSnapshot?.locationOverride ??
          baseCombatState.eventStateSnapshot?.gameEvent?.location ??
          currentLocation
      ];
    // Several locations share background art. Preserve the encounter's actual location.
    const location =
      (eventLocation?.image === background ? eventLocation : undefined) ??
      Object.values(locationMap).find((entry) => entry.image === background) ??
      eventLocation ??
      nineMountainSect;
    return { background, screenEffect, terrain: combatArenaTerrain(background, location) };
  });
  // When the fight is part of a tournament, the arena crowd watches it too.
  const tournamentActive = useSelector(
    (state: RootState) => state.tournament.tournamentId !== undefined,
  );
  const songUrl = baseCombatState.customBgm?.[0];
  const subtitleUrl = songUrl ? progenitorSongs.get(songUrl) : undefined;
  const finalId = useSelector((state: RootState) => playerTournamentFinalId(state.tournament));
  const tournamentConfig = useTournamentConfig();
  const crowdPlayerName = useSelector(
    (state: RootState) => `${state.player.player.forename} ${state.player.player.surname}`,
  );
  const [{ state: liveState, replay, openingLog }, setFight] = useState(() => {
    const replay = new CombatReplay(undefined, undefined, !gameSettings.disableCombatRecording);
    const openingLog: CurrentCombatState['combatLog'] = [];
    const stopCollecting = replay.recordingEnabled
      ? undefined
      : replay.liveLog.subscribe((entry) => openingLog.push(entry));
    trackCombatSummary(replay.liveLog);
    if (replay.recordingEnabled) trackDefeatLog(replay.liveLog);
    const state = initCombat(baseCombatState, flags, inventory.items, replay.capture);
    replay.capture(state);
    state.combatLog = [];
    stopCollecting?.();
    return { state, replay, openingLog };
  });
  const setCombatState = useCallback(
    (state: CurrentCombatState) => setFight({ state, replay, openingLog }),
    [replay, openingLog],
  );
  const playback = useCombatReplayPlayback(replay, liveState, isometricCombat);
  const cursor = playback.cursor;
  const combatState = cursor?.state ?? liveState;
  const { speedMult, setSpeed, speed, previousSpeed } = playback.context;
  const isManualAdvance = speed === 'Manual';
  const animationQueue = useAnimationQueueManager(
    speedMult,
    !isometricCombat && cursor && !cursor.animate ? cursor.state : undefined,
  );
  useCombatPreload(liveState, inventory.items);
  const presentationRef = useRef<CombatPresentation | undefined>(undefined);
  if (isometricCombat) {
    presentationRef.current ??= new CombatPresentation(cursor ? replay.getFrame(0) : combatState);
  } else {
    presentationRef.current = undefined;
  }
  const presentation = presentationRef.current;
  useEffect(() => {
    if (combatState.combatState) presentation?.setOutcome(combatState.combatState);
  }, [combatState.combatState, presentation]);

  // Arena announcer + crowd commentary for the player's own bout (speaks only in a tournament).
  const combatCommentary = useCombatCommentary(
    combatState,
    tournamentActive,
    crowdPlayerName,
    tournamentConfig,
  );

  const logExport = useRef<AbortController | null>(null);
  const exportSignal = useCallback(() => (logExport.current ??= new AbortController()).signal, []);
  useEffect(
    () => () => {
      logExport.current?.abort();
      logExport.current = null;
    },
    [],
  );

  const [metrics] = useState(() => new CombatMetrics());
  const challenge = baseCombatState.pendingChallengeResult;
  const challengeKind = challenge && (challenge.buildId ? 'postedSeal' : 'practice');
  useEffect(() => {
    metrics.update(
      liveState,
      replay.recordingEnabled ? replay.liveLog : openingLog,
      tournamentActive,
      finalId,
      challengeKind,
    );
    openingLog.length = 0;
  }, [metrics, liveState, replay, openingLog, tournamentActive, finalId, challengeKind]);

  useEffect(() => replay.liveLog.subscribe(metrics.recordEntry), [metrics, replay]);

  // Victory is ready as soon as the simulation resolves the final enemy's death.
  // The arena keeps playing its queued impacts and animation tails behind the dialog.
  const [resultsHidden, setResultsHidden] = useState(false);
  const combatCompleteDialogOpen =
    liveState.combatState === 'victory' ||
    (liveState.combatState === 'defeat' && !liveState.roundState?.roundQueue.length);

  // Sync combat state to registry for modAPI access
  useEffect(() => {
    updateCurrentCombatState(liveState);
    updateCurrentCombatLog(replay.liveLog);
    if (liveState.combatState) updateCompletedCombatSummary(liveState, replay.liveLog);
  }, [liveState, replay]);

  // Register combat state setter for modAPI.setCombatState
  useEffect(() => {
    return registerCombatStateSetter((state) => {
      replay.capture(state);
      setCombatState(state);
    });
  }, [replay, setCombatState]);

  // Internal loot burst queue for rendering multiple concurrent bursts
  const [activeBursts, setActiveBursts] = useState<
    {
      id: string;
      loot: Item[];
      qi: number;
      fromPosition: { x: number; y: number };
      toPosition: { x: number; y: number };
      enemyBounds?: DOMRect;
      playerBounds?: DOMRect;
      scale?: number;
    }[]
  >([]);
  const pendingLootBursts = useRef<typeof activeBursts>([]);

  const combatStateRef = useRef(liveState);
  combatStateRef.current = liveState;

  const [messages, setMessages] = useState<FloatingCombatMessage[]>([]);
  const messagesRef = useRef<FloatingCombatMessage[]>(messages);
  messagesRef.current = messages;

  const playerBounds = useRef<RenderBounds>({});
  const enemyBounds = useRef<RenderBounds>({});

  // Message-based screenshake state
  const [damageShakeTrigger, setDamageShakeTrigger] = useState<{
    trigger: boolean;
    preset: { intensity: number; duration: number; frequency?: number };
  }>({ trigger: false, preset: SHAKE_PRESETS.light });

  const setPosition = (renderBounds: RenderBounds, message: CombatMessage) => {
    let rect: DOMRect | undefined;
    switch (message.bindPoint) {
      case 'hp':
        rect = renderBounds.hp;
        break;
      case 'buff':
        rect = renderBounds.buff;
        break;
      case 'technique':
        rect = renderBounds.technique;
        break;
    }

    if (!rect) {
      return;
    }

    message.position = {
      x: rect.left + rect.width / 2,
      y: rect.top,
    };
  };

  const triggerScreenshakeForMessage = useCallback((message: CombatMessage) => {
    if (message.screenshake && message.bindPoint === 'hp') {
      const shakePreset = SHAKE_PRESETS[message.screenshake.intensity];
      setDamageShakeTrigger({ trigger: true, preset: shakePreset });

      setTimeout(() => {
        setDamageShakeTrigger({ trigger: false, preset: shakePreset });
      }, 100);
    }
  }, []);

  const processCombatMessages = useCallback(
    (state: CurrentCombatState) => {
      if (
        !state.player ||
        (!state.playerState?.messages?.length && !state.enemyState?.messages?.length)
      ) {
        return;
      }

      let newMessages: FloatingCombatMessage[] = [...messagesRef.current];

      if (gameSettings.removeCombatNumbers) {
        newMessages = [];
      } else if (speed === 'Instant' || speed === 'Instant (Animated)') {
        newMessages = newMessages.filter((e) => {
          const content = t(e.text).replaceAll('!', '').replaceAll('.', '').replace(/\d+/g, '');
          return content.length > 0;
        });
      } else {
        const now = performance.now();
        const processEntityMessages = (
          entityMessages: CombatMessage[],
          bounds: React.MutableRefObject<RenderBounds>,
          target: string,
        ) => {
          for (const m of entityMessages) {
            if (isometricCombat && (m.bindPoint !== 'hp' || m.resource === 'toxicity')) {
              continue;
            }
            const message = { ...m };
            setPosition(bounds.current, message);
            if (message.position) {
              if (isometricCombat) {
                appendCombatMessage(newMessages, message, target, now);
              } else {
                newMessages.push(message);
              }
              triggerScreenshakeForMessage(message);
            }
          }
        };

        if (state.playerState?.messages) {
          processEntityMessages(state.playerState.messages, playerBounds, 'player');
        }
        if (state.enemyState?.messages) {
          processEntityMessages(
            state.enemyState.messages,
            enemyBounds,
            `enemy:${state.enemies.length}:${state.currentPhase}`,
          );
        }
      }

      const limitedMessages = newMessages.slice(-20);
      messagesRef.current = limitedMessages;
      setMessages(limitedMessages);
    },
    [gameSettings.removeCombatNumbers, isometricCombat, speed],
  );

  const processEntityAnimations = useCallback(
    (
      entity: CombatEntity | undefined,
      prefix: string,
      doAddAnimation: (parts: string[], isAvatarBuff?: boolean, vfx?: CombatVfxCue) => void,
    ) => {
      if (entity?.animations) {
        const cues = entity.vfxCues ?? [];
        entity.animations.forEach((a) => {
          if (!cues.some((cue) => !cue.emitter) || !isAttackAnimation(a))
            doAddAnimation([prefix, a]);
        });
        cues.forEach((cue) => {
          const parts = cue.emitter
            ? [prefix, cue.emitter.kind, cue.emitter.name, 'vfx']
            : [prefix, 'vfx'];
          doAddAnimation(parts, cue.emitter?.avatar, cue);
        });
        entity.vfxCues = undefined;
        entity.animations = [];
      }
    },
    [],
  );

  const processPartyAnimations = useCallback(
    (
      entity: CombatEntity | undefined,
      prefix: string,
      doAddAnimation: (parts: string[], isAvatarBuff?: boolean, vfx?: CombatVfxCue) => void,
    ) => {
      entity?.party?.forEach((partyMember, index) => {
        processEntityAnimations(partyMember, `${prefix}_party_${index}`, doAddAnimation);
      });
    },
    [processEntityAnimations],
  );

  const processBuffAnimations = useCallback(
    (
      entity: CombatEntity | undefined,
      prefix: string,
      doAddAnimation: (parts: string[], isAvatarBuff?: boolean) => void,
    ) => {
      entity?.buffs.forEach((buff) => {
        if (buff.combatImage?.animations) {
          // Companion and guardian buffs render as full avatars and animate their
          // attacks via pose animations, so they must be treated like entities (not
          // accessories) when collecting a round's representative animation.
          const isAvatarBuff =
            buff.combatImage.position === 'companion' || buff.combatImage.position === 'guardian';
          buff.combatImage.animations.forEach((a) =>
            doAddAnimation([prefix, 'buff', buff.name, a], isAvatarBuff),
          );
          buff.combatImage.animations = [];
        }
      });
    },
    [],
  );

  const processArtefactAnimations = useCallback(
    (
      entity: CombatEntity | undefined,
      prefix: string,
      doAddAnimation: (parts: string[]) => void,
    ) => {
      entity?.artefacts.forEach((artefact) => {
        if (artefact.animations) {
          artefact.animations.forEach((a) =>
            doAddAnimation([prefix, 'artefact', artefact.name, a]),
          );
          artefact.animations = [];
        }
      });
    },
    [],
  );

  const processClassicAnimations = useCallback((state: CurrentCombatState) => {
    const addedAnimation = new Set<string>();
    const doAddAnimation = (parts: string[], _isAvatarBuff?: boolean, vfx?: CombatVfxCue) => {
      const anim = parts.join('_');
      if (
        !vfx &&
        isAttackAnimation(parts[parts.length - 1]) &&
        addedAnimation.has([...parts.slice(0, -1), 'vfx'].join('_'))
      )
        return;
      if (!vfx && addedAnimation.has(anim)) {
        return;
      }
      addedAnimation.add(anim);
      animationQueue.addAnimation(anim, vfx);
    };

    processEntityAnimations(state.playerState, 'player', doAddAnimation);
    processEntityAnimations(state.enemyState, 'enemy', doAddAnimation);
    processPartyAnimations(state.playerState, 'player', doAddAnimation);
    processPartyAnimations(state.enemyState, 'enemy', doAddAnimation);
    processBuffAnimations(state.playerState, 'player', doAddAnimation);
    processBuffAnimations(state.enemyState, 'enemy', doAddAnimation);
    processArtefactAnimations(state.playerState, 'player', doAddAnimation);
    processArtefactAnimations(state.enemyState, 'enemy', doAddAnimation);
  }, []);

  // Tally the animations produced by a round step, grouped per source (each entity,
  // buff, artefact and party member is its own group), and clear them off the state so
  // they aren't dispatched again. Used by 'Instant (Animated)'. Outer key is the source
  // (e.g. 'enemy', 'player_buff_Foo'); inner key is the animation name and its count.
  const collectRoundAnimations = useCallback(
    (state: CurrentCombatState, tally: Map<string, RoundAnimationSource>) => {
      const makeVisit =
        (defaultKind: 'entity' | 'accessory') =>
        (parts: string[], isAvatarBuff?: boolean, vfx?: CombatVfxCue) => {
          // Avatar-rendered buffs (companions, guardians) animate via poses, so collect
          // them as entities even though they arrive through the buff visit.
          const kind = isAvatarBuff ? 'entity' : vfx?.emitter ? 'accessory' : defaultKind;
          const animName = parts[parts.length - 1];
          const sourceKey = parts.slice(0, -1).join('_');
          let source = tally.get(sourceKey);
          if (!source) {
            source = { kind, counts: new Map<string, number>() };
            tally.set(sourceKey, source);
          }
          if (!vfx && source.vfx && isAttackAnimation(animName)) return;
          source.counts.set(animName, (source.counts.get(animName) ?? 0) + 1);
          if (
            vfx &&
            (!source.vfx ||
              techniqueVfxStrength(vfx.technique) > techniqueVfxStrength(source.vfx.technique))
          ) {
            source.vfx = vfx;
          }
        };

      const entityVisit = makeVisit('entity');
      const accessoryVisit = makeVisit('accessory');

      processEntityAnimations(state.playerState, 'player', entityVisit);
      processEntityAnimations(state.enemyState, 'enemy', entityVisit);
      processPartyAnimations(state.playerState, 'player', entityVisit);
      processPartyAnimations(state.enemyState, 'enemy', entityVisit);
      processBuffAnimations(state.playerState, 'player', accessoryVisit);
      processBuffAnimations(state.enemyState, 'enemy', accessoryVisit);
      processArtefactAnimations(state.playerState, 'player', accessoryVisit);
      processArtefactAnimations(state.enemyState, 'enemy', accessoryVisit);
    },
    [
      processEntityAnimations,
      processPartyAnimations,
      processBuffAnimations,
      processArtefactAnimations,
    ],
  );

  // Pick one animation at random, weighted by how often it appeared across the round,
  // so the most common animation is the most likely to play.
  const pickWeightedAnimation = useCallback((tally: Map<string, number>): string | undefined => {
    let total = 0;
    for (const count of tally.values()) {
      total += count;
    }
    if (total === 0) {
      return undefined;
    }

    let roll = Math.random() * total;
    for (const [anim, count] of tally) {
      roll -= count;
      if (roll < 0) {
        return anim;
      }
    }
    return undefined;
  }, []);

  const processAnimations = useCallback(
    (state: CurrentCombatState) => {
      if (presentationRef.current) {
        presentationRef.current.capture(state);
      } else processClassicAnimations(state);
    },
    [processClassicAnimations],
  );

  const processLootBursts = useCallback(
    (state: CurrentCombatState) => {
      if (state.lootBurstQueue.length === 0) {
        return;
      }

      const calculateBurstPosition = (bounds: DOMRect | undefined, fallbackX: number) => ({
        x: bounds ? bounds.left + bounds.width / 2 : fallbackX,
        y: bounds ? bounds.top + bounds.height / 2 : window.innerHeight * 0.5,
      });

      const newBursts = state.lootBurstQueue.map((burst) => ({
        id: burst.id,
        loot: burst.loot,
        qi: burst.qi,
        fromPosition: presentationRef.current
          ? lootGroundPosition(enemyBounds.current.technique, {
              x: window.innerWidth * 0.75,
              y: window.innerHeight * 0.5,
            })
          : calculateBurstPosition(enemyBounds.current.technique, window.innerWidth * 0.75),
        toPosition: calculateBurstPosition(
          playerBounds.current.technique,
          window.innerWidth * 0.25,
        ),
        enemyBounds: enemyBounds.current.technique,
        playerBounds: playerBounds.current.technique,
      }));

      if (presentationRef.current) pendingLootBursts.current.push(...newBursts);
      else setActiveBursts((previous) => [...previous, ...newBursts]);
      state.lootBurstQueue = [];
    },
    [isometricCombat],
  );

  const showDefeatedEnemyLoot = useCallback(
    (enemy: DOMRect | undefined, player: DOMRect | undefined, scale: number) => {
      const burst = pendingLootBursts.current.shift();
      if (!burst) return;
      setActiveBursts((previous) => [
        ...previous,
        {
          ...burst,
          enemyBounds: enemy ?? burst.enemyBounds,
          playerBounds: player ?? burst.playerBounds,
          fromPosition: lootGroundPosition(enemy, burst.fromPosition),
          scale,
          toPosition: player
            ? { x: player.x + player.width / 2, y: player.y + player.height / 2 }
            : burst.toPosition,
        },
      ]);
    },
    [],
  );

  useEffect(() => {
    if (!isometricCombat && pendingLootBursts.current.length) {
      const pending = pendingLootBursts.current;
      pendingLootBursts.current = [];
      setActiveBursts((previous) => [...previous, ...pending]);
    }
  }, [isometricCombat]);

  const commitCombatState = useCallback(
    (state: CurrentCombatState) => {
      processCombatMessages(state);
      clearCombatMessages(state.playerState);
      clearCombatMessages(state.enemyState);
      processAnimations(state);
      // Replay already recorded this batch, so the next simulation step starts with an empty log.
      state.combatLog = [];

      setCombatState(state);
      combatStateRef.current = state;

      processLootBursts(state);

      if (state.lootBurstQueue.length > 0) {
        setCombatState(state);
        combatStateRef.current = state;
      }
    },
    [processCombatMessages, processAnimations, processLootBursts, setCombatState],
  );

  const updateCombatState = useCallback(
    (state: CurrentCombatState) => {
      replay.capture(state);
      commitCombatState(state);
    },
    [replay, commitCombatState],
  );

  const advanceToRoundStep = useCallback(
    (queueIndex: number) => {
      let state = combatStateRef.current;
      for (let index = 0; index <= queueIndex && state.roundState; index++) {
        state = replay.advance(state);
      }
      commitCombatState(state);
    },
    [replay, commitCombatState],
  );

  // The same arena and HUD stay mounted. Only the source of their actions changes.
  const lastPlayback = useRef<typeof cursor>(null);
  useLayoutEffect(() => {
    if (!cursor && !lastPlayback.current) return;
    const switchedLayout = !!cursor && lastPlayback.current === cursor;
    lastPlayback.current = cursor;
    if (!cursor?.animate || switchedLayout) {
      messagesRef.current = [];
      setMessages([]);
      pendingLootBursts.current = [];
      setActiveBursts([]);
      animationQueue.clear();
      presentation?.seek(
        cursor ? (switchedLayout ? replay.getFrame(cursor.index) : cursor.state) : liveState,
        cursor?.previous,
      );
      return;
    }
    processCombatMessages(cursor.state);
    clearCombatMessages(cursor.state.playerState);
    clearCombatMessages(cursor.state.enemyState);
    processAnimations(cursor.state);
    processLootBursts(cursor.state);
  }, [cursor, presentation]);

  const [promptFlee, setPromptFlee] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [showCombatSettings, setShowCombatSettings] = useState<boolean>(false);
  const [autoBattleEnabled, setAutoBattleEnabled] = useState<boolean>(false);
  // Compact combat log state lives here so the log can be rendered at the
  // CombatScreen level (above the shake wrapper) and paint on top of the
  // tournament crowd/announcer bubbles. The header still holds the toggle
  // button and 'L' keybinding, so it gets the state as a prop.
  const [showCombatLog, setShowCombatLog] = useState<boolean>(false);

  const playerRef = useRef<PlayerEntity>(baseCombatState.player ?? ({} as PlayerEntity));
  playerRef.current = baseCombatState.player ?? ({} as PlayerEntity);

  // Re-evaluate the player's pose variant against the live combat entity on
  // every state change so variants that key off combat stats (e.g. "wounded
  // when hp < maxhp * 0.3") swap mid-fight, not just at combat start. The
  // override only fires when the variant changes; identity-stable otherwise
  // so MemoCombatEntityComponent doesn't re-render on unrelated updates.
  const livePlayerState = useMemo<CombatEntity | undefined>(() => {
    const baseState = combatState.playerState;
    const player = combatState.player;
    if (!baseState || !player || baseState.entityType === 'Lifeform') {
      return baseState;
    }

    // Re-resolve figment party members independently of the player: their pose
    // variants react to their own hp/barriers even when the player's pose is
    // unchanged.
    const liveParty = reEvaluatePartyPoses(baseState.party, combatState.gameFlags);
    const partyChanged = liveParty !== baseState.party;

    // Re-resolve the player's own pose. Mod sprites use the pose pack's base;
    // custom-image variant players use the resolved idle. Players with neither
    // have no player-side change to apply.
    const playerCustomImages = baseCombatState.pendingGuidanceTrial
      ? normalizeGuidanceEntityImage(player.customImages)
      : player.customImages;
    const livePosePack = getActivePlayerPosePack(
      player.sex,
      player.imageIndex,
      player.customImagePath,
      playerCustomImages,
      combatState.gameFlags,
      () => getVariablesFromEntity(baseState).asRecord(),
      player.imageId,
    );

    let playerImageFields: Partial<CombatEntity> | null = null;
    if (
      baseState.image !== livePosePack.idle ||
      baseState.supportImage?.image !== livePosePack.support ||
      baseState.defensiveImage?.image !== livePosePack.defensive ||
      baseState.utilityImage?.image !== livePosePack.utility ||
      baseState.aggressiveImage?.image !== livePosePack.aggressive ||
      baseState.offensiveImage?.image !== livePosePack.offensive ||
      baseState.hitImage?.image !== livePosePack.hit
    ) {
      playerImageFields = playerCombatImages(livePosePack, playerCustomImages ? undefined : baseState);
    }

    if (!playerImageFields && !partyChanged) {
      return baseState;
    }
    return {
      ...baseState,
      ...(playerImageFields ?? {}),
      party: liveParty,
    };
  }, [
    combatState.playerState,
    combatState.player,
    combatState.gameFlags,
    baseCombatState.pendingGuidanceTrial,
  ]);

  const playerEntityRef = useRef<CombatEntity>(livePlayerState ?? ({} as CombatEntity));
  playerEntityRef.current = livePlayerState ?? ({} as CombatEntity);

  const enemyEntityRef = useRef<CombatEntity>(combatState.enemyState ?? ({} as CombatEntity));
  enemyEntityRef.current = combatState.enemyState ?? ({} as CombatEntity);

  useDiscordPresence(
    combatState.combatState
      ? t('Reflecting on {state}', { state: combatState.combatState })
      : t('Battling {name}', {
          name:
            combatState.enemies[0]?.displayName ??
            combatState.enemies[0]?.name ??
            t('Unknown Enemy'),
        }),
  );

  const announceCombatSpeed = (newSpeed: CombatSpeed) => {
    if (newSpeed === speed) return;

    setSpeed(newSpeed);
    const combatMessage: CombatMessage = {
      id: Date.now(),
      text: t('Combat Speed: {speed}', { speed: newSpeed }),
      bindPoint: 'technique',
      color: 'white',
      lifetime: 2000,
    };
    setPosition(playerBounds.current, combatMessage);
    setMessages((previousMessages) => [...previousMessages, combatMessage]);
    playSfx('ChangeTab');
  };

  const adjustCombatSpeed = (direction: -1 | 1) => {
    const currentIndex = combatSpeeds.indexOf(speed);
    if (currentIndex < 0) return;

    const nextIndex = Math.max(0, Math.min(combatSpeeds.length - 1, currentIndex + direction));
    const newSpeed = combatSpeeds[nextIndex];
    if (newSpeed) announceCombatSpeed(newSpeed);
  };

  useKeybinding(
    0,
    {
      m: () => {
        if (speed === 'Manual') {
          announceCombatSpeed(previousSpeed);
        } else {
          announceCombatSpeed('Manual');
        }
      },
      '+': () => adjustCombatSpeed(1),
      '-': () => adjustCombatSpeed(-1),
      ...(cursor && { Escape: playback.stop }),
      s: () => {
        setShowStats((prev) => !prev);
        playSfx('ChangeTab');
      },
    },
    false,
    'combat',
  );

  useEffect(() => {
    if (cursor || combatState !== combatStateRef.current) return;
    const resolved = resolveBetweenRoundOutcome(combatState);
    if (resolved !== combatState) updateCombatState(resolved);
  }, [combatState, cursor, updateCombatState]);

  useEffect(() => {
    let last = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - last;
      last = now;

      let needsChange = false;
      for (const message of messagesRef.current) {
        message.elapsed = (message.elapsed ?? 0) + elapsed;
        if (message.elapsed >= message.lifetime) {
          needsChange = true;
        }
      }

      if (needsChange) {
        const newMessages = messagesRef.current.filter((e) => (e.elapsed ?? 0) <= e.lifetime);
        messagesRef.current = newMessages;
        setMessages(newMessages);
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (combatState.roundState && !isManualAdvance && !cursor) {
      const runBurst = (presentStep?: (step: CurrentCombatState) => void) => {
        const result = replay.advanceBurst(combatStateRef.current, presentStep);
        commitCombatState(result);
      };
      if (presentation && (speed === 'Instant' || speed === 'Instant (Animated)')) {
        runBurst((step) => {
          if (replay.lastStepVisible) processAnimations(step);
        });
      } else if (speed === 'Instant') {
        // Whole round at once; only the final state is committed, so run it with a
        // single up-front clone (advanceRoundBurst) instead of one clone per step.
        runBurst();
      } else if (speed === 'Instant (Animated)') {
        // Run the whole round at once, collecting every animation it produces, grouped
        // per source (each entity, buff, artefact and party member separately).
        const tally = new Map<string, RoundAnimationSource>();
        runBurst((step) => collectRoundAnimations(step, tally));

        // Show the round's result immediately, then play a representative set per source:
        // entities play one weighted pose, buffs/artefacts play their bump, and both also
        // play every element attack they landed.
        for (const [sourceKey, { kind, counts, vfx }] of tally) {
          const toPlay: string[] = [];
          if (kind === 'entity') {
            const poseCounts = new Map([...counts].filter(([name]) => poseAnimations.has(name)));
            const pose = pickWeightedAnimation(poseCounts);
            if (pose) {
              toPlay.push(pose);
            }
          } else if (counts.has('bump')) {
            toPlay.push('bump');
          }
          for (const name of counts.keys()) {
            if (isAttackAnimation(name) && !vfx) {
              toPlay.push(name);
            }
          }
          for (const anim of toPlay) {
            animationQueue.addAnimation(`${sourceKey}_${anim}`);
          }
          if (vfx) {
            animationQueue.addAnimation(`${sourceKey}_vfx`, vfx);
          }
        }
      } else {
        const delay = combatState.roundState.delay * speedMult;
        const adjustedDelay = Math.max(0, delay);
        const timer = setTimeout(() => {
          commitCombatState(replay.advance(combatStateRef.current));
        }, adjustedDelay);
        return () => clearTimeout(timer);
      }
    }
  }, [combatState.roundState?.roundQueue, isManualAdvance, !!cursor]);

  useEffect(() => {
    if (liveState.combatState === 'victory') {
      playSfx('ChangeTab');
      dispatch(recordCombatComplete('victory'));
    } else if (liveState.combatState === 'defeat') {
      playSfx('DialogClose');
      dispatch(recordCombatComplete('defeat'));
    }
  }, [liveState.combatState]);

  const quickAccessData = useMemo(() => {
    if (cursor || !combatState.playerState) return [];
    const inventoryItems = inventory.items ?? [];
    const oncePerFightConsumed = hasConsumedOncePerFight(combatState.pillTracking);
    return (quickAccess ?? []).filter(Boolean).map((item) => {
      const baseItem = inventoryItems.find((e) => e.name === item) ?? {
        name: item!,
        stacks: 0,
      };
      const consumedThisCombat = getConsumedCountForStack(combatState.pillTracking, baseItem);
      const availableStacks = Math.max(0, baseItem.stacks - consumedThisCombat);
      const fullItem = getFullItem({ ...baseItem, stacks: availableStacks }) as
        CombatPillItem | ConcoctionItem | CombatItem;
      const buffs = getBuffsFromEffects(fullItem.effects);
      const hasNonStackingBuff = isBuffAlreadyActive(buffs, combatState.playerState!);
      const isOncePerFightBlocked =
        fullItem.kind === 'pill' &&
        fullItem.pillKind === 'combat' &&
        fullItem.oncePerFight === true &&
        oncePerFightConsumed;
      return {
        item,
        fullItem,
        availableStacks,
        hasNonStackingBuff,
        isOncePerFightBlocked,
      };
    });
  }, [quickAccess, inventory.items, combatState.pillTracking, combatState.playerState, cursor]);

  const liveAutoUseItems = useMemo(() => {
    if (!liveState.playerState) return [];
    return getAvailableAutoUseItems(
      playerRef.current.currentAutoUseLoadout?.slots ?? [],
      liveState.playerState,
      liveState.enemyState ?? undefined,
      inventory.items,
      liveState.pillTracking ?? {},
      liveState.autoUseRowTracking ?? {},
      // Hide the preview chips when the player has disabled the preset.
      // The actual consumption path in CombatActionBar is gated by the same
      // flag (issue #8399).
      playerRef.current.autoUseEnabled ?? true,
    ).map((a) => a.slot);
  }, [liveState.pillTracking, liveState.autoUseRowTracking, liveState.enemyState, inventory.items]);
  useLayoutEffect(() => {
    replay.recordAutoUsePreview(liveAutoUseItems);
  }, [liveAutoUseItems, replay]);
  const autoUseItemsForDisplay = cursor ? replay.getAutoUsePreview(cursor.index) : liveAutoUseItems;

  // Per-combat shuffled entry slots. Each character (root entity + party
  // members) is assigned a unique slot 0..total-1, randomly permuted so the
  // arrival order is different every combat. The two top-level entities also
  // need slots of their own, so we always have at least two slots.
  const entrySlots = useMemo(() => {
    const playerPartyCount = combatState.playerState?.party?.length ?? 0;
    const enemyPartyCount = combatState.enemyState?.party?.length ?? 0;
    const total = 2 + playerPartyCount + enemyPartyCount;
    const slots = Array.from({ length: total }, (_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    return {
      total,
      player: slots[0],
      enemy: slots[1],
      playerParty: slots.slice(2, 2 + playerPartyCount),
      enemyParty: slots.slice(2 + playerPartyCount),
    };
  }, [combatState.playerState?.party?.length, combatState.enemyState?.party?.length]);

  // Quick-use items row: a UI group that hovers above the action bar. Shares
  // its config with every other UI group so the top bar, action bar and
  // quick-use items all appear at the same time.
  const quickAccessEntry = useMemo(() => uiEntryMotion({ fromTop: false }), []);

  // Briefly announces the current enemy via a corner nameplate: once when combat
  // starts, and again whenever a horde fight advances to its next opponent. A
  // phase transition replaces enemies[0] in place without shrinking the queue, so
  // tracking the queue length (rather than the enemy's identity) naturally skips
  // phase changes without needing the phaseTransitioning flag.
  const prevEnemyCountRef = useRef<number | undefined>(undefined);
  const spawnAnnounceCounterRef = useRef(0);
  const [spawnAnnounce, setSpawnAnnounce] = useState<
    | {
        key: number;
        name: string;
        realm: CombatEntity['realm'];
        realmProgress: CombatEntity['realmProgress'];
      }
    | undefined
  >(undefined);

  useEffect(() => {
    const enemyCount = combatState.enemies.length;
    const isFirstSighting = prevEnemyCountRef.current === undefined;
    const isHordeAdvance = !isFirstSighting && enemyCount < (prevEnemyCountRef.current as number);
    prevEnemyCountRef.current = enemyCount;

    if (
      (!cursor || cursor.animate) &&
      (isFirstSighting || isHordeAdvance) &&
      combatState.enemyState &&
      enemyCount > 0
    ) {
      spawnAnnounceCounterRef.current += 1;
      setSpawnAnnounce({
        key: spawnAnnounceCounterRef.current,
        name: resolveCombatEntityName(combatState.enemyState, undefined),
        realm: combatState.enemyState.realm,
        realmProgress: combatState.enemyState.realmProgress,
      });
    }
  }, [combatState.enemies.length]);

  const createCombatButtons = () => {
    const variables = getVariablesFromEntity(combatState.playerState!);
    const toxMultiplier = getToxicityMultiplier(variables.get('resistance') ?? 0);
    const pillsPerRound = variables.get('pillsPerRound') ?? 0;
    const maxtoxicity = variables.get('maxtoxicity') ?? 0;
    const hide = combatState.roundState || combatState.combatState !== undefined;

    return (
      <Box
        style={{
          opacity: hideUI ? 0 : 1,
          position: hideUI || isMobileLayout ? 'absolute' : 'relative',
          bottom: isMobileLayout ? 0 : undefined,
          top: isMobileLayout ? 0 : undefined,
          left: isMobileLayout ? 0 : undefined,
          right: isMobileLayout ? 0 : undefined,
        }}
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          {hide && (isManualAdvance || !!cursor) && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignSelf: 'center',
                gap: '10px',
              }}
            >
              {combatState.roundState && (
                <MemoCombatRoundOrder
                  roundState={combatState.roundState}
                  playerState={combatState.playerState!}
                  enemyState={combatState.enemyState!}
                  onAdvanceToStep={cursor ? playback.jumpToQueuedStep : advanceToRoundStep}
                />
              )}
              {!cursor && (
                <GameButton
                  sx={{ alignSelf: 'center', pointerEvents: 'all' }}
                  keybinding="Enter"
                  onClick={() => advanceToRoundStep(0)}
                >
                  {t('Advance Round')}
                </GameButton>
              )}
            </Box>
          )}
        </Box>
        <Box
          style={{
            flexDirection: isMobileLayout ? 'row' : 'column',
          }}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            transition: '0.25s opacity',
          }}
        >
          {cursor ? (
            <CombatReplayControls playback={playback} />
          ) : (
            <MemoCombatActionBar
              player={playerRef}
              entity={playerEntityRef}
              opponent={enemyEntityRef}
              combatState={combatStateRef}
              updateCombatState={updateCombatState}
              replay={replay}
              commitRound={commitCombatState}
              inRound={combatState.roundState !== undefined}
              combatComplete={combatState.combatState !== undefined}
              autoBattleEnabled={autoBattleEnabled}
              setAutoBattleEnabled={setAutoBattleEnabled}
              toxicity={combatState.playerState?.stats.toxicity ?? 0}
              maxtoxicity={combatState.playerState ? maxtoxicity : 0}
              consumedPills={combatState.consumedPills}
              pillsPerRound={combatState.playerState ? pillsPerRound : 0}
              roundNum={combatState.roundNum}
              trainingMode={combatState.trainingMode ?? false}
              onFlee={() => setPromptFlee(true)}
              onOpenSettings={() => setShowCombatSettings(true)}
            />
          )}

          {/* Quick-use items above action bar. The auto-battler drives this
              loop without player input; hiding the row under auto-battle stops
              the per-pill re-bind from reading as a flicker (issue #8875).
              The companion auto-use forecast row is unaffected, since it
              animates per round and is not clickable. */}
          {!cursor && playerEntityRef.current.entityType === 'Player' && !autoBattleEnabled && (
            <div
              style={{
                position: 'fixed',
                bottom: 170,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1001,
                pointerEvents: 'all',
              }}
            >
              <motion.div
                style={{
                  willChange: 'transform, opacity',
                }}
                initial={quickAccessEntry.initial}
                animate={quickAccessEntry.animate}
                transition={quickAccessEntry.transition}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '5px',
                    maxWidth: '460px',
                  }}
                >
                  {quickAccessData.map(
                    ({
                      item,
                      fullItem,
                      availableStacks,
                      hasNonStackingBuff,
                      isOncePerFightBlocked,
                    }) => {
                      return (
                        <GameTooltip
                          key={item}
                          provider={() => (
                            <ItemTooltip
                              item={fullItem}
                              equipped={undefined}
                              entity={playerEntityRef.current}
                              player={playerRef.current}
                              craftingEntity={getPlayerCraftingEntity()}
                            />
                          )}
                        >
                          <Box>
                            <ItemComponent
                              item={fullItem}
                              equipped={false}
                              size="50px"
                              showIfZero
                              disabled={
                                combatState.roundState !== undefined ||
                                combatState.consumedPills >= pillsPerRound ||
                                availableStacks <= 0 ||
                                (fullItem.kind === 'pill' &&
                                  fullItem.pillKind === 'combat' &&
                                  (fullItem.toxicity > 0
                                    ? Math.max(
                                        1,
                                        Math.ceil(
                                          getEffectivePillToxicity(
                                            fullItem,
                                            playerRef.current.realm,
                                            toxMultiplier,
                                          ),
                                        ),
                                      )
                                    : 0) +
                                    combatState.playerState?.stats.toxicity! >
                                    maxtoxicity) ||
                                hasNonStackingBuff ||
                                isOncePerFightBlocked
                              }
                              onClick={() => {
                                if (combatState.roundState !== undefined) return;
                                if (hasNonStackingBuff) return;
                                if (isOncePerFightBlocked) return;
                                if (availableStacks <= 0) return;
                                if (
                                  fullItem.kind === 'pill' &&
                                  fullItem.pillKind === 'combat' &&
                                  (fullItem.toxicity > 0
                                    ? Math.max(
                                        1,
                                        Math.ceil(
                                          getEffectivePillToxicity(
                                            fullItem,
                                            playerRef.current.realm,
                                            toxMultiplier,
                                          ),
                                        ),
                                      )
                                    : 0) +
                                    combatState.playerState!.stats.toxicity >
                                    maxtoxicity
                                )
                                  return;

                                const copy = { ...fullItem };
                                copy.stacks = 1;

                                if (copy.kind === 'pill' && copy.pillKind === 'combat') {
                                  updateCombatState(consumePill(combatState, copy));
                                  if (!muteItemSounds) playSfx('Eat');
                                } else if (copy.kind === 'concoction') {
                                  updateCombatState(applyConcoction(combatState, copy));
                                  if (!muteItemSounds) playSfx('CraftFail');
                                } else if (copy.kind === 'consumable') {
                                  updateCombatState(applyCombatConsumable(combatState, copy));
                                  if (!muteItemSounds) playSfx('CrystalCrack');
                                }

                                // Items are tracked via pillTracking and removed at combat end
                              }}
                            />
                          </Box>
                        </GameTooltip>
                      );
                    },
                  )}
                </Box>
              </motion.div>
            </div>
          )}
        </Box>
      </Box>
    );
  };

  const createCombatEntities = () => {
    if (!presentation) {
      const pillsPerRound =
        getVariablesFromEntity(combatState.playerState!).get('pillsPerRound') ?? 0;

      // When the enemy is rendered larger than 1.5 scale it overflows and stretches.
      // Normalise the whole scene by this factor so the enemy is capped at 1.5 while
      // the player (and all its dependent visuals) shrinks by the same ratio, keeping
      // the size relationship intact. Only ever shrinks (factor <= 1).
      // Use the maximum scale across all upcoming enemies (and all phases of the
      // current enemy) so the player doesn't visibly resize mid-fight when the
      // opponent changes.
      const allScales: number[] = [
        ...(combatState.enemies?.map((e) => e.imageScale) ?? []),
        ...(combatState.allPhases?.map((e) => e.imageScale) ?? []),
      ];
      const maxEnemyRenderScale = allScales.length > 0 ? Math.max(...allScales) : 1;
      const sceneVisualScale = maxEnemyRenderScale > 1.8 ? 1.8 / maxEnemyRenderScale : 1;

      return (
        <AnimationQueueContext.Provider value={animationQueue}>
          <Box
            sx={{
              display: 'flex',
              zIndex: 10,
            }}
          >
            <MemoCombatEntityComponent
              left={true}
              incomingOverlays={opponentOverlayBuffs(combatState.enemyState)}
              entity={livePlayerState ?? combatState.playerState!}
              dead={combatState.defeatReason === 'death'}
              opponent={enemyEntityRef}
              boundsRef={playerBounds}
              roundTechniques={combatState.roundState?.player.techniques}
              usedTechniques={combatState.roundState?.player.used}
              artefactRoundState={combatState.roundState?.playerArtefacts}
              partyRoundState={combatState.roundState?.playerParty}
              enemyBounds={enemyBounds}
              backgroundImage={background}
              autoUseItems={autoUseItemsForDisplay}
              consumedPills={combatState.consumedPills}
              pillsPerRound={pillsPerRound}
              roundNum={combatState.roundNum}
              visualScale={sceneVisualScale}
              combatZoom={gameSettings.combatZoom}
              entryIndex={entrySlots.player}
              totalEntrySlots={entrySlots.total}
              partyEntryIndices={entrySlots.playerParty}
            />
            {createCombatButtons()}
            {hideUI && (
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
            )}
            <MemoCombatEntityComponent
              left={false}
              incomingOverlays={opponentOverlayBuffs(livePlayerState ?? combatState.playerState)}
              entity={combatState.enemyState!}
              opponent={playerEntityRef}
              boundsRef={enemyBounds}
              roundTechniques={combatState.roundState?.enemy.techniques}
              usedTechniques={combatState.roundState?.enemy.used}
              artefactRoundState={combatState.roundState?.enemyArtefacts}
              partyRoundState={combatState.roundState?.enemyParty}
              enemyBounds={playerBounds}
              backgroundImage={background}
              phaseCount={combatState.allPhases?.length}
              currentPhase={combatState.currentPhase}
              dead={combatState.enemyState!.stats.hp <= 0 && !combatState.phaseTransitioning}
              visualScale={sceneVisualScale}
              combatZoom={gameSettings.combatZoom}
              entryIndex={entrySlots.enemy}
              totalEntrySlots={entrySlots.total}
              partyEntryIndices={entrySlots.enemyParty}
            />
          </Box>
        </AnimationQueueContext.Provider>
      );
    }
    return (
      <AnimationQueueContext.Provider value={animationQueue}>
        <CombatArena
          restWhenIdle={
            !cursor &&
            ((combatCompleteDialogOpen && !resultsHidden) ||
              (isManualAdvance && (showCombatLog || showStats)))
          }
          presentation={presentation}
          replayPlayback={
            cursor
              ? { rate: playback.playbackRate, onBusyChange: playback.setArenaBusy }
              : undefined
          }
          player={livePlayerState ?? combatState.playerState!}
          playerBounds={playerBounds}
          enemyBounds={enemyBounds}
          onEnemyDefeated={showDefeatedEnemyLoot}
          terrain={terrain}
        />
        {createCombatButtons()}
      </AnimationQueueContext.Provider>
    );
  };

  const createFleeDialog = () => {
    if (!promptFlee) {
      return null;
    }

    return (
      <GameDialog
        id="combat-flee"
        showBackdrop
        width="sm"
        height="30vh"
        onClose={() => setPromptFlee(false)}
        title={t('Flee')}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '120%',
            my: 5,
          }}
        >
          {t('Are you sure you want to flee the battle?')}
        </Typography>
        <GameButton
          sx={{ alignSelf: 'center', fontSize: '120%', px: 3 }}
          onClick={() => {
            setPromptFlee(false);
            updateCombatState(loseCombat(combatStateRef.current));
            setTimeout(() => {
              playSfx('Footstep');
            }, 100);
          }}
        >
          {t('Flee')}
        </GameButton>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </GameDialog>
    );
  };

  if (!combatState.playerState) {
    return null;
  }

  // Helper function to detect critical hits
  const detectCritical = (text: string): boolean => {
    const critMatch = text.match(/!\s*\d+\s*!/);
    return (
      text.includes('!') &&
      (text.includes('Critical') || text.includes('CRIT') || critMatch !== null)
    );
  };

  const getMessages = (bindPoint: string) => {
    if (presentation && bindPoint !== 'hp') return null;

    return messages
      .filter((e) => e.bindPoint === bindPoint && (!presentation || e.resource !== 'toxicity'))
      .reverse()
      .map((e, i) => {
        const translatedText = t(e.text);
        const isCritical =
          (Boolean(presentation) && (e.critCount ?? 0) > 0) || detectCritical(translatedText);

        return (
          <FloatingMessage
            key={e.id}
            isCritical={isCritical}
            fontSize={presentation ? (isCritical ? '1.125rem' : '1rem') : undefined}
            style={cssVariableStyle({
              left: e.position?.x,
              top:
                (e.position?.y ?? 0) -
                i * (presentation ? (isCritical ? 24 : 20) : isCritical ? 35 : 25),
              '--anim': e.lifetime + 'ms',
            })}
            sx={{
              color: e.color,
              position: 'fixed',
              transition: '250ms top',
              zIndex: 9999999,
            }}
          >
            {parseTooltipLine(translatedText)}
          </FloatingMessage>
        );
      });
  };

  const uiVisibilityLabel = hideUI ? t('Show UI') : t('Hide UI');

  const battlefield = (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
      }}
    >
      <BackgroundImage image={background} screenEffect={screenEffect} />
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.1)',
        }}
      />
      <CombatShake trigger={damageShakeTrigger.trigger} config={damageShakeTrigger.preset}>
        <Box sx={{ display: hideUI ? 'none' : 'contents' }}>
          <MemoCombatHeader
            playerEntity={livePlayerState ?? combatState.playerState}
            enemyEntity={combatState.enemyState ?? undefined}
            round={playback.currentRound ? playback.currentRound.round - 1 : combatState.roundNum}
            combatState={combatState}
            showSettings={showCombatSettings}
            onOpenSettings={() => setShowCombatSettings(true)}
            onCloseSettings={() => setShowCombatSettings(false)}
            autoUseItems={autoUseItemsForDisplay}
            consumedPills={combatState.consumedPills}
            pillsPerRound={
              combatState.playerState
                ? (getVariablesFromEntity(combatState.playerState).get('pillsPerRound') ?? 0)
                : 0
            }
            showCombatLog={showCombatLog}
            onShowCombatLogChange={replay.recordingEnabled ? setShowCombatLog : undefined}
          />
        </Box>
        {createCombatEntities()}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </CombatShake>

      <GameIconButton
        aria-label={uiVisibilityLabel}
        aria-pressed={hideUI}
        tooltip={uiVisibilityLabel}
        clickSfx="ChangeTab"
        onClick={toggleCombatUI}
        sx={{
          position: 'fixed',
          ...getCombatVisibilityButtonLayout(gameSettings.hideBugReportButton),
          zIndex: 210,
          pointerEvents: 'auto',
        }}
      >
        {hideUI ? <Visibility /> : <VisibilityOff />}
      </GameIconButton>

      {/* Tournament crowd, in FRONT of the fighters like the front row of an arena (mounted
          after the entity layer). Roars each round and reacts to the announcer. Screen-space
          and pointer-events-none, so it never blocks the combat controls. Chatter and emotes
          are unaffected by the combat log: the log is rendered above the shake wrapper at a
          higher z-index, so it paints on top of any crowd bubbles. */}
      {subtitleUrl && songUrl ? (
        <>
          <TournamentCrowd enableChatter={false} hasAnnouncer={false} gap={{ from: 30, to: 70 }} />
          <ProgenitorChorus key={songUrl} url={songUrl} subtitleUrl={subtitleUrl} />
        </>
      ) : (
        tournamentActive && (
          <TournamentCrowd
            intensity={0.3}
            roarKey={combatState.roundNum}
            announcerKey={combatCommentary.line?.id ?? 0}
            getIdleChatter={combatCommentary.getIdleChatter}
            gap={{ from: 30, to: 70 }}
          />
        )
      )}

      {/* Auto-use consumable forecast. Previously rendered as a fixed-position row above
          the action bar; now surfaced as a row under the artefact stances inside the
          player-side corner readout (see CombatHeader → CornerStatus → CombatEntityReadout). */}

      <MemoCombatNameplate
        left={false}
        name={spawnAnnounce?.name ?? ''}
        realm={spawnAnnounce?.realm ?? 'mundane'}
        realmProgress={spawnAnnounce?.realmProgress ?? 'Early'}
      />

      {getMessages('buff')}
      {getMessages('hp')}
      {getMessages('technique')}

      {tournamentActive && (
        <TournamentAnnouncer
          line={combatCommentary.line}
          characterName={tournamentConfig?.announcerCharacter}
        />
      )}
      {activeBursts.map((burst) => (
        <LootBurst
          key={burst.id}
          loot={burst.loot}
          qi={burst.qi}
          fromPosition={burst.fromPosition}
          toPosition={burst.toPosition}
          enemyBounds={burst.enemyBounds}
          playerBounds={burst.playerBounds}
          scale={burst.scale}
          onComplete={() => {
            // Remove this burst from the internal queue when animation completes
            setActiveBursts((prev) => prev.filter((b) => b.id !== burst.id));
          }}
        />
      ))}
      {combatCompleteDialogOpen && (
        <VictoryDialog
          combatState={liveState}
          combatLog={replay.liveLog}
          onHiddenChange={setResultsHidden}
          exportSignal={exportSignal}
          watchingReplay={!!cursor}
          recordingEnabled={replay.recordingEnabled}
          onWatchReplay={replay.recordingEnabled ? playback.start : undefined}
        />
      )}
      {createFleeDialog()}
      {showStats && (
        <CombatCompleteStatsDialog combatState={combatState} onClose={() => setShowStats(false)} />
      )}

      {/* Compact combat log: rendered above the shake wrapper (which would otherwise
          trap it inside a stacking context at z=auto, where the tournament
          announcer's z=5 speech bubble paints on top) so the log is always the
          topmost element in the arena. Wrapper establishes a stacking context
          at a high z-index; the panel itself is the absolute-positioned Box.
          Gated on the victory/defeat dialog being closed rather than on combat
          being unfinished: when the player dies mid-round in manual mode the
          combat state flips to 'defeat' while the round queue is still draining,
          and the log has to stay reachable for that window (issue #8385). Once
          the completion dialog takes over it carries its own log, so the compact
          overlay stands down instead of fighting it for the screen. */}
      {showCombatLog && (!combatCompleteDialogOpen || cursor) && (
        <Box sx={{ position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none' }}>
          <CombatLog
            log={replay.liveLog}
            exportSignal={exportSignal}
            length={cursor ? replay.getLogLength(cursor.index) : undefined}
            mode="compact"
          />
        </Box>
      )}
    </Box>
  );
  return (
    <UIVisibilityContext.Provider value={combatUIVisibility}>
      <CombatContext.Provider value={playback.context}>{battlefield}</CombatContext.Provider>
    </UIVisibilityContext.Provider>
  );
};
