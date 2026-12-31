import { z } from 'zod';
import { useGameFlow } from '../../mcp/useGameFlow';
import { defineGameFlow } from '../../mcp/gameFlows';
import { inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import { Box, Slider, SvgIcon, Typography } from '@mui/material';
import {
  ArrowBack,
  Pause,
  PlayArrow,
  Replay,
  SkipNext,
  SkipPrevious,
} from '@mui/icons-material';
import { GameIconButton } from '../../components/mui/GameIconButton';
import type { useCombatReplayPlayback } from './useCombatReplayPlayback';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import { getKeyDisplayName } from '../../types/keybindings';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { beginRoundButton, firstStanceButton, pillButton } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { CombatEntity, PlayerEntity, StoredStance } from '../../types/entity';
import actionBarImg from '../../assets/ui/actionBar.png';
import {
  consumePill,
  applyCombatConsumable,
  applyConcoction,
} from '../../combat/combatActions';
import { CurrentCombatState } from '../../types/combat';
import type { CombatReplay } from '../../combat/combatReplay';
import { CombatPillItem, ConcoctionItem, CombatItem } from '../../types';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { advanceTutorial, skipTutorial } from '../../store/slices/tutorialSlice';
import { waitTechnique } from '../../data/techniques/none/waitTechnique';
import { t } from '../../util/translation';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';

import { ItemUsePips } from './ItemUsePips';
import { ToxicityBar } from './ToxicityBar';
import { StanceSelectDialog } from './StanceSelectDialog';
import { UseItemDialog } from './UseItemDialog';
import { ActionBarButton } from './ActionBarButton';
import { getAvailableAutoUseItems } from '../../combat/getAvailableAutoUseItems';
import { consumeAutoUseItems } from '../../combat/consumeAutoUseItems';

import fleeIcon from '../../assets/ui/fleeIcon.png';
import useItemIcon from '../../assets/ui/useItemIcon.png';
import autobattleIcon from '../../assets/ui/autobattleIcon.png';
import changeStanceIcon from '../../assets/ui/changestanceIcon.png';
import useCurrentStanceIcon from '../../assets/ui/currentstanceIcon.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { uiEntryMotion } from './useCombatEntry';
import { getToxicityMultiplier } from '../../util/getResistance';
import { ControllerContext } from '../../components/controller/ControllerContext';

export interface CombatActionBarProps {
  player: React.MutableRefObject<PlayerEntity>;
  entity: React.MutableRefObject<CombatEntity>;
  opponent: React.MutableRefObject<CombatEntity>;
  inRound: boolean;
  combatComplete: boolean;
  combatState: React.MutableRefObject<CurrentCombatState>;
  updateCombatState: (state: CurrentCombatState) => void;
  replay: CombatReplay;
  commitRound: (state: CurrentCombatState) => void;
  autoBattleEnabled: boolean;
  setAutoBattleEnabled: (enabled: boolean) => void;
  toxicity: number;
  maxtoxicity: number;
  consumedPills: number;
  pillsPerRound: number;
  roundNum: number;
  trainingMode: boolean;
  onFlee: () => void;
  onOpenSettings: () => void;
}

const CombatActionBar: React.FC<CombatActionBarProps> = ({
  player,
  entity,
  opponent,
  combatState,
  updateCombatState,
  replay,
  commitRound,
  inRound,
  combatComplete,
  autoBattleEnabled,
  setAutoBattleEnabled,
  toxicity,
  maxtoxicity,
  consumedPills,
  pillsPerRound,
  roundNum,
  trainingMode,
  onFlee,
  onOpenSettings,
}) => {
  const hasTutorial = useSelector(
    (state: RootState) => state.tutorial.currentTutorial !== undefined,
  );
  const hasCombatTutorial = useSelector(
    (state: RootState) => state.tutorial.currentTutorial?.name === 'combatTutorial',
  );
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { bindings } = useKeybindings();
  const { speed, speedMult } = useContext(CombatContext);
  const { pauseAutoBattleOnLowHealth } = useContext(GameSettings);
  const { muteItemSounds } = useContext(VolumeManagerContext);
  const controller = useContext(ControllerContext);
  const [showStanceDialog, setShowStanceDialog] = useState<boolean>(false);
  const [showItemDialog, setShowItemDialog] = useState<boolean>(false);
  const autoBattleEnabledRef = useRef(autoBattleEnabled);
  autoBattleEnabledRef.current = autoBattleEnabled;

  const inventory = useSelector((state: RootState) => state.inventory);

  const actionBarRef = useRef<HTMLDivElement>(null);
  const stanceAnchorRef = useRef<HTMLDivElement>(null);

  const playerStances = player.current.stances ?? [];
  const stances: StoredStance[] =
    playerStances.length > 0 ? playerStances : [{ name: '', techniques: [] }];

  const activeStance = entity.current.stance;
  const activeTechniqueNames =
    activeStance?.techniques
      .filter((technique) => technique.name !== waitTechnique.name)
      .map((technique) => technique.name)
      .filter(Boolean)
      .join(',') ?? '';
  const matchingStances = stances.filter(
    (stance) => stance.techniques.filter(Boolean).join(',') === activeTechniqueNames,
  );
  const currentStance =
    (activeStance?.storedStanceIndex !== undefined
      ? stances[activeStance.storedStanceIndex]
      : undefined) ??
    matchingStances.find((stance) => stance.name === activeStance?.name) ??
    (matchingStances.length === 1 ? matchingStances[0] : undefined);

  const executeStance = (chosenStance: StoredStance) => {
    let state = replay.stance(
      combatState.current,
      {
        stance: chosenStance,
        storedStanceIndex: stances.indexOf(chosenStance),
        knownTechniques: player.current.knownTechniques,
      },
      chosenStance === currentStance,
    );

    const playerVariables = getVariablesFromEntity(state.playerState!).asRecord();
    const autoUseSlots = player.current.currentAutoUseLoadout?.slots ?? [];

    if (autoUseSlots.length > 0 && !playerVariables.pillsDisabled) {
      const toxMultiplier = getToxicityMultiplier(playerVariables.resistance);
      const pillsLimit = Math.floor(playerVariables.pillsPerRound);

      const available = getAvailableAutoUseItems(
        autoUseSlots,
        entity.current,
        state.enemyState ?? undefined,
        inventory.items,
        state.pillTracking ?? {},
        state.autoUseRowTracking ?? {},
        // The auto-use preset has its own kill switch on the player record
        // (issue #8399). When the player disabled it, skip the lookup entirely
        // so neither the inventory nor the pill tracking are touched.
        player.current.autoUseEnabled ?? true,
      );

      // Lifted out of this method (issue #8983) so the toxicity-cap rule
      // and the row tracking have a seam to unit-test.
      const result = consumeAutoUseItems(
        state,
        available,
        inventory.items,
        player.current.realm,
        toxMultiplier,
        playerVariables.maxtoxicity,
        pillsLimit,
        muteItemSounds
          ? undefined
          : (name) => {
              playSfx(name);
            },
        replay.capture,
      );
      state = result.state;
    }

    commitRound(replay.begin(state));
    setShowStanceDialog(false);

    if (hasTutorial) {
      dispatch(advanceTutorial(firstStanceButton));
    }
  };

  const executeStanceIndex = (index: number) => {
    const allStances = [currentStance ?? stances[0], ...stances];

    if (index >= allStances.length) {
      return;
    }
    const chosenStance = allStances[index];

    playSfx('SelectStance');
    executeStance(chosenStance);
  };

  // Single source of truth for the auto-battle toggle. Used by the on-screen
  // Auto Battle button and the Space / Enter keybinding handlers.
  const toggleAutoBattle = () => {
    const enabling = !autoBattleEnabledRef.current;
    if (enabling && hasCombatTutorial) {
      dispatch(skipTutorial());
    }
    setAutoBattleEnabled(enabling);
  };

  useKeybinding(
    0.2,
    inRound || combatComplete
      ? {
          Escape: () => {
            setAutoBattleEnabled(false);
          },
          Enter: () => {
            toggleAutoBattle();
          },
        }
      : {
          // Enter toggles auto-battle in every combat state. Begin a round via the
          // Change Stance button or the stance number keys instead.
          Enter: () => {
            toggleAutoBattle();
          },
          Escape: () => {
            if (autoBattleEnabledRef.current) {
              setAutoBattleEnabled(false);
            } else if (showStanceDialog) {
              setShowStanceDialog(false);
              playSfx('SelectStance');
            } else {
              onOpenSettings();
            }
          },
          e: () => {
            if (consumedPills < pillsPerRound) {
              setShowItemDialog(true);
            }
          },
          ...Object.fromEntries([...Array(10).keys()].map((n) => [n, () => executeStanceIndex(n)])),
        },
    false,
    'combat',
  );

  // Space mirrors the Enter auto-battle toggle. The combat-context scope above is
  // namespaced (e.g. 'combat.Enter'), so the global Space->Enter override cannot
  // reach it; bind Space here in the general scope with that override disabled.
  useKeybinding(
    0.2,
    {
      ' ': () => {
        toggleAutoBattle();
      },
    },
    true,
    'general',
  );

  // Auto-battle effect
  useEffect(() => {
    if (autoBattleEnabled && !inRound && !combatComplete) {
      if (pauseAutoBattleOnLowHealth) {
        const vars = getVariablesFromEntity(entity.current);
        const currentMaxHp = vars.get('maxhp') ?? entity.current.stats.maxhp;
        // Temporary health and barrier absorb damage before HP, so they should
        // count toward the player's remaining health for the auto-battle pause.
        const currentHealth =
          entity.current.stats.hp + entity.current.stats.temphp + entity.current.stats.barrier;
        if (currentMaxHp > 0 && currentHealth / currentMaxHp <= 0.25) {
          setAutoBattleEnabled(false);
          return;
        }
      }
      const timer = setTimeout(() => {
        const stanceToExecute = currentStance || stances[0];
        if (stanceToExecute) {
          executeStance(stanceToExecute);
        }
      }, 100 + (speed === 'Instant (Animated)' && roundNum > 0 ? 500 * speedMult : 0));
      return () => clearTimeout(timer);
    }
  }, [
    autoBattleEnabled,
    inRound,
    combatComplete,
    currentStance,
    combatState,
    pauseAutoBattleOnLowHealth,
    roundNum,
    speed,
    speedMult,
  ]);

  // Disable auto-battle when combat completes.
  useEffect(() => {
    if (combatComplete && autoBattleEnabled) {
      setAutoBattleEnabled(false);
    }
  }, [combatComplete, autoBattleEnabled]);

  const disabled = inRound || combatComplete || autoBattleEnabled;

  const handleUseItem = (item: CombatPillItem | ConcoctionItem | CombatItem) => {
    const copy = { ...item };
    copy.stacks = 1;

    let state = combatState.current;

    if (copy.kind === 'pill' && copy.pillKind === 'combat') {
      state = consumePill(state, copy as CombatPillItem);
      if (!muteItemSounds) playSfx('Eat');
    } else if (copy.kind === 'concoction') {
      state = applyConcoction(state, copy as ConcoctionItem);
      if (!muteItemSounds) playSfx('CraftFail');
    } else if (copy.kind === 'consumable') {
      state = applyCombatConsumable(state, copy as CombatItem);
      if (!muteItemSounds) playSfx('CrystalCrack');
    }

    updateCombatState(state);

    // Only close the dialog if the player is out of item uses for the round
    if (consumedPills + 1 >= pillsPerRound) {
      setShowItemDialog(false);
    }
  };

  const isPlayer = entity.current.entityType === 'Player';

  useGameFlow(actionBarRef, () => defineGameFlow(
    z.discriminatedUnion('action', [
      z.object({ action: z.literal('round'), stance: z.number().int().min(0) }).strict(),
      z.object({ action: z.literal('auto'), enabled: z.boolean() }).strict(),
      z.object({ action: z.literal('items') }).strict(),
    ]),
    {
      name: 'combat_turn',
      description: 'Execute a complete round with a saved stance, set auto battle, or open usable items.',
      priority: 0,
      state: { inRound, combatComplete, autoBattleEnabled, roundNum, currentStance: currentStance?.name, consumedPills, pillsPerRound, toxicity, maxtoxicity },
      options: stances.map((stance, index) => ({ id: index, name: stance.name, techniques: stance.techniques })),
      plan(input) {
        if (combatComplete) throw new Error('Combat has ended.');
        if (input.action === 'auto') return {
          summary: { autoBattleEnabled: input.enabled },
          commit: () => { if (autoBattleEnabledRef.current !== input.enabled) toggleAutoBattle(); },
        };
        if (disabled) throw new Error('Wait for the round to end and disable auto battle first.');
        if (input.action === 'items') {
          if (!isPlayer || consumedPills >= pillsPerRound) throw new Error('No item uses available.');
          return { summary: { open: 'combat items' }, commit: () => setShowItemDialog(true) };
        }
        const stance = stances[input.stance];
        if (!stance || (!isPlayer && input.stance !== 0)) throw new Error('Stance unavailable.');
        return { summary: { stance: stance.name, round: roundNum + 1 }, commit: () => {
          playSfx('SelectStance');
          dispatch(advanceTutorial(beginRoundButton));
          executeStance(stance);
        } };
      },
    },
  ));

  // Image dimensions for the action bar asset
  const barWidth = 900;
  const barHeight = 200;

  // Action bar entry: swipe in from below, overshoot, settle. Shares its
  // config with every other UI group so the top bar, action bar and quick-use
  // items all appear at the same time.
  const actionBarEntry = useMemo(() => uiEntryMotion({ fromTop: false }), []);

  return (
    <>
      <div
        style={{
          position: 'fixed',
          bottom: -10,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          pointerEvents: 'none',
        }}
      >
        <motion.div
          ref={actionBarRef}
          style={{
            willChange: 'transform, opacity',
          }}
          initial={controller.active ? false : actionBarEntry.initial}
          animate={actionBarEntry.animate}
          transition={actionBarEntry.transition}
        >
          {/* Toxicity bar - positioned below the main bar */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 25,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 250,
            }}
          >
            <ToxicityBar toxicity={toxicity} maxtoxicity={maxtoxicity} />
          </Box>

          {/* Main container with background image */}
          <Box
            sx={{
              position: 'relative',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
            }}
            style={{
              width: inlineCssLength(inlineDimension(barWidth)),
              height: inlineCssLength(inlineDimension(barHeight)),
              backgroundImage: `url(${safeUrlEncode(actionBarImg)})`,
            }}
          >
            {/* Button container - positioned over the bar */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 18,
                transform: 'translateX(0)',
              }}
            >
              {/* Left buttons group */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  mr: 'auto',
                  ml: 6,
                }}
              >
                {/* Change Stance Button - only for Player */}
                {isPlayer && (
                  <TutorialWrapper elementId={beginRoundButton}>
                    <Box>
                      <GameTooltip
                        provider={() => (
                          <GameTooltipBox>
                            <Typography
                              sx={{
                                fontSize: '150%',
                              }}
                            >
                              {t('Change Stance')}{' '}
                              <span style={{ fontSize: '70%', opacity: 0.7 }}>(Enter)</span>
                            </Typography>
                            {currentStance?.name && (
                              <Typography sx={{ opacity: 0.8, mt: 0.5 }}>
                                {t('Current: {stance}', {
                                  stance: currentStance.name,
                                })}
                              </Typography>
                            )}
                          </GameTooltipBox>
                        )}
                      >
                        <Box sx={{ pointerEvents: 'all' }}>
                          <ActionBarButton
                            disabled={disabled}
                            clickSfx="SelectStance"
                            onClick={() => {
                              setShowStanceDialog(true);
                              dispatch(advanceTutorial(beginRoundButton));
                            }}
                            size={75}
                          >
                            <Box
                              component="img"
                              src={changeStanceIcon}
                              alt={t('Change Stance')}
                              sx={{ width: 40, height: 40, objectFit: 'contain' }}
                            />
                          </ActionBarButton>
                        </Box>
                      </GameTooltip>
                    </Box>
                  </TutorialWrapper>
                )}

                {/* Use Item Button - only for Player */}
                {isPlayer && (
                  <TutorialWrapper elementId={pillButton}>
                    <Box
                      sx={{
                        position: 'relative',
                      }}
                    >
                      <GameTooltip
                        provider={() => (
                          <GameTooltipBox>
                            <Typography
                              sx={{
                                fontSize: '150%',
                              }}
                            >
                              {t('Use Item')}{' '}
                              <span style={{ fontSize: '70%', opacity: 0.7 }}>
                                ({getKeyDisplayName(bindings.combatUseItem)})
                              </span>
                            </Typography>
                            <Typography sx={{ opacity: 0.8, mt: 0.5 }}>
                              {t('Item uses remaining: {remaining} of {total}', {
                                remaining: pillsPerRound - consumedPills,
                                total: pillsPerRound,
                              })}
                            </Typography>
                          </GameTooltipBox>
                        )}
                      >
                        <Box sx={{ pointerEvents: 'all' }}>
                          <ActionBarButton
                            disabled={disabled || consumedPills >= pillsPerRound}
                            clickSfx="ChangeTab"
                            onClick={() => setShowItemDialog(true)}
                            size={75}
                          >
                            <Box
                              component="img"
                              src={useItemIcon}
                              alt={t('Use Item')}
                              sx={{ width: 40, height: 40, objectFit: 'contain' }}
                            />
                          </ActionBarButton>
                        </Box>
                      </GameTooltip>
                      <ItemUsePips consumedPills={consumedPills} pillsPerRound={pillsPerRound} />
                    </Box>
                  </TutorialWrapper>
                )}
              </Box>

              {/* Center button (Auto Battle) - in the medallion */}
              <Box
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '150%',
                        }}
                      >
                        {t('Auto Battle')}{' '}
                        <span style={{ fontSize: '70%', opacity: 0.7 }}>
                          ({getKeyDisplayName(bindings.combatAutoBattle)})
                        </span>
                      </Typography>
                      <Typography sx={{ opacity: 0.8, mt: 0.5 }}>
                        {autoBattleEnabled
                          ? t('Automatically execute current stance each round')
                          : t('Click to enable automatic combat')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box sx={{ pointerEvents: 'all' }}>
                    <ActionBarButton
                      clickSfx="SelectStance"
                      active={autoBattleEnabled}
                      controllerDefault
                      glowing
                      onClick={() => {
                        toggleAutoBattle();
                      }}
                      size={95}
                    >
                      <Box
                        component="img"
                        src={autobattleIcon}
                        alt={t('Auto Battle')}
                        sx={{ width: 50, height: 50, objectFit: 'contain' }}
                      />
                    </ActionBarButton>
                  </Box>
                </GameTooltip>
              </Box>

              {/* Right buttons group */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  ml: 'auto',
                  mr: 6,
                }}
              >
                {/* Use Current Stance Button */}
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '150%',
                        }}
                      >
                        {t('Use Current Stance')}{' '}
                        <span style={{ fontSize: '70%', opacity: 0.7 }}>
                          ({getKeyDisplayName(bindings.combatSelectStance0)})
                        </span>
                      </Typography>
                      {currentStance?.name && (
                        <Typography sx={{ opacity: 0.8, mt: 0.5 }}>{currentStance.name}</Typography>
                      )}
                    </GameTooltipBox>
                  )}
                >
                  <Box sx={{ pointerEvents: 'all' }}>
                    <ActionBarButton
                      disabled={disabled || !currentStance}
                      clickSfx="SelectStance"
                      onClick={() => {
                        if (currentStance) {
                          executeStance(currentStance);
                        }
                      }}
                      size={75}
                    >
                      <Box
                        component="img"
                        src={useCurrentStanceIcon}
                        alt={t('Use Current Stance')}
                        sx={{ width: 40, height: 40, objectFit: 'contain' }}
                      />
                    </ActionBarButton>
                  </Box>
                </GameTooltip>

                {/* Flee Button */}
                {(() => {
                  const fleeTurns = 4 - roundNum;
                  const canFlee = fleeTurns < 0 || trainingMode;
                  return (
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <Typography
                            sx={{
                              fontSize: '120%',
                            }}
                          >
                            {canFlee
                              ? t('Flee')
                              : t('Flee ({turns} {unit} remaining)', {
                                  turns: fleeTurns + 1,
                                  unit: fleeTurns > 0 ? t('rounds') : t('round'),
                                })}
                          </Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          pointerEvents: 'all',
                        }}
                      >
                        <ActionBarButton
                          disabled={disabled || !canFlee}
                          clickSfx="ChangeTab"
                          onClick={() => onFlee()}
                          size={75}
                        >
                          <Box
                            component="img"
                            src={fleeIcon}
                            alt={t('Flee')}
                            sx={{ width: 40, height: 40, objectFit: 'contain' }}
                          />
                        </ActionBarButton>
                        {!canFlee && (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 2,
                              right: 2,
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              backgroundColor: 'rgba(0, 0, 0, 0.7)',
                              border: '1px solid rgba(212, 175, 55, 0.6)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              pointerEvents: 'none',
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: '12px',
                                fontWeight: 700,
                                color: '#f4e4bc',
                                lineHeight: 1,
                              }}
                            >
                              {fleeTurns + 1}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </GameTooltip>
                  );
                })()}
              </Box>
            </Box>

            {/* Stance dialog anchor - centered above the bar */}
            <Box
              ref={stanceAnchorRef}
              sx={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 1,
                height: 1,
                pointerEvents: 'none',
              }}
            />
          </Box>
        </motion.div>
      </div>

      <StanceSelectDialog
        anchorEl={stanceAnchorRef.current}
        open={showStanceDialog && !inRound && !combatComplete}
        onClose={() => setShowStanceDialog(false)}
        stances={stances}
        conditionalCycles={player.current.currentStyle?.conditionalCycles ?? []}
        currentStance={currentStance}
        onSelectStance={(stance) => {
          playSfx('SelectStance');
          executeStance(stance);
        }}
        knownTechniques={player.current.knownTechniques}
        realm={player.current.realm}
        entity={entity.current}
        opponent={opponent.current}
      />

      <UseItemDialog
        open={showItemDialog}
        onClose={() => setShowItemDialog(false)}
        onUseItem={handleUseItem}
        inventory={inventory}
        entity={entity.current}
        player={player.current}
        toxicity={toxicity}
        maxtoxicity={maxtoxicity}
        pillTracking={combatState.current.pillTracking}
      />
    </>
  );
};

export const MemoCombatActionBar = React.memo(CombatActionBar);

export function CombatReplayControls({
  playback,
}: {
  playback: ReturnType<typeof useCombatReplayPlayback>;
}) {
  const {
    position,
    last,
    playing,
    rounds,
    currentRound,
    jumpToRound,
    deathPosition,
    jumpToDeath,
    scrub,
    step,
    toggle,
    stop,
  } = playback;
  const marks = useMemo(() => rounds.map((start) => ({ value: start.position })), [rounds]);
  const labels = useMemo(() => {
    // Keep nearby ticks separate even when their labels would overlap.
    let previous = -Infinity;
    return rounds.filter((start) => {
      if (start.position - previous < last / 4) return false;
      previous = start.position;
      return true;
    });
  }, [rounds, last]);
  const playLabel = playing ? t('Pause') : position === last ? t('Replay') : t('Play');
  const stepLabel = (value: number) => {
    const step = t('Step {step} of {total}', { step: value + 1, total: last + 1 });
    const start = rounds.findLast((boundary) => boundary.position <= value);
    return start ? `${t('Round {round}', { round: start.round })} · ${step}` : step;
  };
  const button = (label: string, icon: React.ReactNode, onClick: () => void, disabled = false) => (
    <GameIconButton
      aria-label={label}
      tooltip={label}
      disabled={disabled}
      onClick={onClick}
      sx={{ width: { xs: 30, sm: 36 }, height: { xs: 30, sm: 36 }, p: 0 }}
    >
      {icon}
    </GameIconButton>
  );
  return (
    <Box
      role="group"
      aria-label={t('Replay controls')}
      sx={{
        position: 'fixed',
        left: '50%',
        bottom: -10,
        transform: 'translateX(-50%)',
        zIndex: 1000,
        width: 'min(706px, 100vw)',
        height: 'clamp(142px, 28.3vw, 200px)',
        pointerEvents: 'none',
        backgroundImage: `url(${safeUrlEncode(actionBarImg)})`,
        backgroundSize: '100% 100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: '75%',
          display: 'flex',
          alignItems: 'center',
          gap: { xs: '10px', sm: '16px' },
          pointerEvents: 'auto',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            gap: { xs: '4px', sm: '5px' },
          }}
        >
          {button(t('Previous action'), <SkipPrevious />, () => step(-1), position === 0)}
          {button(
            playLabel,
            playing ? <Pause /> : position === last ? <Replay /> : <PlayArrow />,
            toggle,
            !last,
          )}
          {button(t('Next action'), <SkipNext />, () => step(1), position === last)}
          {deathPosition !== null &&
            button(
              t('Jump to death'),
              // Google Material Symbols, "skull" (24px outlined, Apache-2.0).
              <SvgIcon viewBox="0 -960 960 960">
                <path d="M240-80v-170q-39-17-68.5-45.5t-50-64.5q-20.5-36-31-77T80-520q0-158 112-259t288-101q176 0 288 101t112 259q0 42-10.5 83t-31 77q-20.5 36-50 64.5T720-250v170H240Zm80-80h40v-80h80v80h80v-80h80v80h40v-142q38-9 67.5-30t50-50q20.5-29 31.5-64t11-74q0-125-88.5-202.5T480-800q-143 0-231.5 77.5T160-520q0 39 11 74t31.5 64q20.5 29 50.5 50t67 30v142Zm100-200h120l-60-120-60 120Zm-80-80q33 0 56.5-23.5T420-520q0-33-23.5-56.5T340-600q-33 0-56.5 23.5T260-520q0 33 23.5 56.5T340-440Zm280 0q33 0 56.5-23.5T700-520q0-33-23.5-56.5T620-600q-33 0-56.5 23.5T540-520q0 33 23.5 56.5T620-440ZM480-160Z" />
              </SvgIcon>,
              jumpToDeath,
            )}
        </Box>
        <Box sx={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex' }}>
          <Slider
            aria-label={t('Combat replay timeline')}
            getAriaValueText={stepLabel}
            valueLabelFormat={stepLabel}
            valueLabelDisplay="auto"
            min={0}
            max={Math.max(1, last)}
            marks={marks}
            slotProps={{
              mark: {
                // Keep the release on the tick even when the moving thumb covers it.
                onPointerDown: (event) => event.currentTarget.setPointerCapture(event.pointerId),
                onClick: (event) => {
                  const { left, right } = event.currentTarget.getBoundingClientRect();
                  if (event.clientX < left - 3 || event.clientX > right + 3) return;
                  const start = rounds[Number(event.currentTarget.dataset.index)];
                  if (start) jumpToRound(start.position);
                },
              },
            }}
            disabled={!last}
            value={position}
            onPointerDown={(event) => {
              if (event.button === 0 && last) scrub(position, false);
            }}
            onChange={(_, value) => {
              if (typeof value === 'number') scrub(value, false);
            }}
            onChangeCommitted={(_, value) => {
              if (typeof value === 'number') scrub(value, true);
            }}
            onPointerCancel={() => scrub(position, true)}
            sx={{
              color: '#edcb7c',
              my: 0,
              py: '6px',
              '@media (pointer: coarse)': { py: '6px' },
              '& .MuiSlider-mark': {
                width: rounds.length > 40 ? '1px' : '2px',
                height: rounds.length > 40 ? 7 : 10,
                bgcolor: '#fff0b8',
                opacity: 1,
                boxShadow: rounds.length > 40 ? 'none' : '0 0 0 1px #4a371a',
              },
            }}
          />
          {labels.length > 0 && (
            <Box sx={{ position: 'absolute', top: '100%', left: 0, right: 0 }}>
              {labels.map((start) => (
                <Box
                  component="button"
                  type="button"
                  key={start.position}
                  aria-label={t('Go to round {round}', { round: start.round })}
                  aria-current={currentRound?.position === start.position ? 'step' : undefined}
                  onClick={() => jumpToRound(start.position)}
                  style={{ left: `${(100 * start.position) / Math.max(1, last)}%` }}
                  sx={{
                    position: 'absolute',
                    transform:
                      start.position === 0
                        ? undefined
                        : start.position === last
                          ? 'translateX(-100%)'
                          : 'translateX(-50%)',
                    height: 16,
                    lineHeight: '16px',
                    px: 0.5,
                    border: 0,
                    background: 'transparent',
                    color: '#f4e4bc',
                    textShadow: '0 1px 2px black',
                    font: 'inherit',
                    fontSize: { xs: 11, sm: 12 },
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    '&:hover, &:focus-visible, &[aria-current]': {
                      color: '#ffdc77',
                      textDecoration: 'underline',
                    },
                  }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    {t('Round {round}', { round: start.round })}
                  </Box>
                  <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                    {start.round}
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>
        <Box
          component="span"
          aria-hidden
          sx={{
            display: { xs: 'none', sm: 'inline' },
            color: '#f4e4bc',
            whiteSpace: 'nowrap',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {position + 1}/{last + 1}
        </Box>
        {button(t('Back to results'), <ArrowBack />, stop)}
      </Box>
    </Box>
  );
}
