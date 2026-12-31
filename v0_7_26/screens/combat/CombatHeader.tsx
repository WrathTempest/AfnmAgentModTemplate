import { useTheme } from '@mui/material/styles';
import { Box, Menu, MenuItem, Typography } from '@mui/material';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccountCircle,
  List,
  Settings,
  PlayArrow,
  FlashOn,
  FlashAuto,
  Pause,
} from '@mui/icons-material';
import { motion } from 'motion/react';
import { AutoUseItem, CombatEntity, PlayerEntity } from '../../types/entity';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import combatUiHeaderImg from '../../assets/ui/combatUiHeader.png';
import { MemoCombatEntityReadout } from './CombatEntityReadout';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import {
  CombatContext,
  CombatSpeed,
  combatSpeeds,
} from '../../components/contexts/combat/combatContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { GameDialog } from '../../components/game/GameDialog';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import { CurrentStatsDialog } from './CurrentStatsDialog';
import { CurrentCombatState, RoundState } from '../../types/combat';
import { t } from '../../util/translation';
import { ModUISlot } from '../../mod/ModUISlot';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { uiEntryMotion } from './useCombatEntry';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { combatSpeedButton } from '../../data/tutorial/tutorialIds';

// The combat header art and the slots cut into it (as % of the art): a central
// medallion for the round indicator, flanked by two button slots each side.
const HEADER_W = 4538;
const HEADER_H = 828;
const HEADER_SLOTS = [29.7, 37.0, 63.0, 70.3];
const HEADER_BUTTON_Y = 23.6;
const ROUND_TEXT_SHADOW =
  '-1px -1px 2px rgba(0,0,0,0.8), 1px -1px 2px rgba(0,0,0,0.8), -1px 1px 2px rgba(0,0,0,0.8), 1px 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(212, 175, 55, 0.3)';

const headerSlotStyle = (x: number): React.CSSProperties => ({
  position: 'absolute',
  left: `${x}%`,
  top: `${HEADER_BUTTON_Y}%`,
  transform: 'translate(-50%, -50%)',
  pointerEvents: 'all',
});

interface CombatHeaderProps {
  playerEntity: CombatEntity | undefined;
  enemyEntity: CombatEntity | undefined;
  round: number;
  combatState: CurrentCombatState;
  showSettings: boolean;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
  /** Auto-use consumable forecast, rendered under the player's artefact stances. */
  autoUseItems?: AutoUseItem[];
  /** Pills the player has consumed this combat, used to badge the next fire round. */
  consumedPills?: number;
  /** Pills-per-round cap, forwarded to the auto-use row for round-index math. */
  pillsPerRound?: number;
  /** Whether the compact combat log overlay is open. Used by the 'L' keybinding
   *  to toggle it without holding the boolean in two places. The log itself is
   *  rendered by CombatScreen, outside the shake wrapper, so it paints on top
   *  of the tournament crowd/announcer bubbles. */
  showCombatLog: boolean;
  onShowCombatLogChange?: (next: boolean) => void;
}

interface CornerStatusProps {
  entity: CombatEntity | undefined;
  /** The opposing root entity, used for the stance technique tooltips. */
  opponent: CombatEntity | undefined;
  left: boolean;
  /** Current combat round, forwarded to each readout's buff bar. */
  round: number;
  /** The player object, so the player's own readout can show forename + surname. */
  player?: PlayerEntity;
  /** The live round state, so each readout's stance animates as techniques are used. */
  roundState?: RoundState;
  phaseCount?: number;
  currentPhase?: number;
  phaseTransitioning?: boolean;
  /** Auto-use consumable forecast, rendered under the artefact stances on the player's side. */
  autoUseItems?: AutoUseItem[];
  /** Pills the player has consumed this combat, used to badge the next fire round. */
  consumedPills?: number;
  /** Pills-per-round cap, forwarded to the auto-use row for round-index math. */
  pillsPerRound?: number;
  /** Number of additional enemies folded into the root entity for a horde fight. */
  additionalEnemyCount?: number;
}

const partyMemberKey = (left: boolean, member: CombatEntity, index: number): string =>
  `${left ? 'player' : 'enemy'}-party-${member.partyMemberIndex ?? index}`;

interface PartyDisplaySlot {
  key: string;
  member: CombatEntity;
  /** The member's live index in the party (for its round state); undefined for ghosts. */
  roundIndex?: number;
  /** A member removed from combat state, kept mounted so its bar can finish shattering. */
  dying: boolean;
}

interface PartyGhost {
  key: string;
  member: CombatEntity;
}

/**
 * Tracks party members that were removed from combat state (which happens the
 * round they die) and keeps a snapshot of each for a short beat, so its readout
 * stays mounted long enough to finish shattering. Live members are rendered
 * straight from combat state by the caller (so their bars never lag); this hook
 * only surfaces the lingering dead ones as ghosts.
 *
 * A just-removed member is derived during render (comparing against the previous
 * commit) so it appears the same render it leaves combat state. Its readout keeps
 * the same React key across the hand-off from live to ghost, so the component
 * never unmounts and its shatter animation plays exactly once.
 */
const useDyingGhosts = (
  party: CombatEntity[] | undefined,
  left: boolean,
  lingerMs: number,
): PartyGhost[] => {
  const [ghosts, setGhosts] = useState<PartyGhost[]>([]);
  const prevRef = useRef<Map<string, CombatEntity>>(new Map());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const liveMembers = new Map<string, CombatEntity>();
  (party ?? []).forEach((member, index) =>
    liveMembers.set(partyMemberKey(left, member, index), member),
  );

  // Members present in the previous commit but gone now, not yet promoted to the
  // timed ghost list. Surfaced immediately this render so there is no unmount gap.
  const justRemoved: PartyGhost[] = [];
  prevRef.current.forEach((member, key) => {
    if (!liveMembers.has(key) && !ghosts.some((g) => g.key === key)) {
      justRemoved.push({ key, member });
    }
  });

  useEffect(() => {
    const timers = timersRef.current;

    // Promote just-removed members to the timed ghost list.
    prevRef.current.forEach((member, key) => {
      if (liveMembers.has(key) || timers.has(key)) {
        return;
      }
      setGhosts((g) => (g.some((x) => x.key === key) ? g : [...g, { key, member }]));
      const timer = setTimeout(() => {
        setGhosts((g) => g.filter((x) => x.key !== key));
        timers.delete(key);
      }, lingerMs);
      timers.set(key, timer);
    });

    // A member back under the same key (revived or re-summoned) drops its ghost.
    for (const key of liveMembers.keys()) {
      const timer = timers.get(key);
      if (timer) {
        clearTimeout(timer);
        timers.delete(key);
        setGhosts((g) => g.filter((x) => x.key !== key));
      }
    }

    prevRef.current = liveMembers;
  }, [party, left, lingerMs]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return ghosts.length > 0 || justRemoved.length > 0 ? [...ghosts, ...justRemoved] : ghosts;
};

/**
 * One side's hoisted readout, anchored into a top corner of the screen: the root
 * combatant's HP bar, buff row and stance, with each party member's matching
 * (narrower) readout stacked beneath it. Left-aligned for the player, mirrored
 * for the enemy.
 */
const CornerStatus: React.FC<CornerStatusProps> = ({
  entity,
  opponent,
  left,
  round,
  player,
  roundState,
  phaseCount,
  currentPhase,
  phaseTransitioning,
  autoUseItems,
  consumedPills,
  pillsPerRound,
  additionalEnemyCount,
}) => {
  const speedMult = useContext(CombatContext).speedMult;
  const ghosts = useDyingGhosts(entity?.party, left, 820 * speedMult);

  if (!entity) {
    return null;
  }

  const rootRound = left ? roundState?.player : roundState?.enemy;
  const partyRounds = left ? roundState?.playerParty : roundState?.enemyParty;
  const rootArtefactRounds = left ? roundState?.playerArtefacts : roundState?.enemyArtefacts;

  // Live members render straight from combat state; recently-removed members
  // linger as ghosts (which shatter) so their bars can finish breaking apart.
  // Order both by their stable partyMemberIndex so a ghost holds the slot its
  // member occupied.
  // A member shatters the moment its HP hits 0, not when it is later pruned
  // from combat state at end of round. The ghost below keeps the same React key,
  // so the shatter (which fires once when `dying` flips true) plays exactly once
  // and the bar stays broken through the hand-off from live slot to ghost.
  const liveSlots: PartyDisplaySlot[] = (entity.party ?? []).map((member, index) => ({
    key: partyMemberKey(left, member, index),
    member,
    roundIndex: index,
    dying: member.stats.hp <= 0,
  }));
  const liveKeys = new Set(liveSlots.map((s) => s.key));
  const ghostSlots: PartyDisplaySlot[] = ghosts
    .filter((g) => !liveKeys.has(g.key))
    .map((g) => ({ key: g.key, member: g.member, dying: true }));
  const displayParty = [...liveSlots, ...ghostSlots].sort(
    (a, b) => (a.member.partyMemberIndex ?? 0) - (b.member.partyMemberIndex ?? 0),
  );

  return (
    <Box
      style={{
        alignItems: left ? 'flex-start' : 'flex-end',
      }}
      sx={{
        display: "flex",
        flexDirection: "column",
        width: '100%',
        maxWidth: { xs: '94vw', sm: '40vw' },
        gap: 3,
        pointerEvents: 'none'
      }}>
      <MemoCombatEntityReadout
        entity={entity}
        opponent={opponent}
        left={left}
        entityKey={left ? 'player' : 'enemy'}
        round={round}
        player={player}
        entityRound={rootRound}
        artefactRounds={rootArtefactRounds}
        phaseCount={phaseCount}
        currentPhase={currentPhase}
        phaseTransitioning={phaseTransitioning}
        // The root combatant's HP bar stays put on death; only party-member bars
        // shatter and clear away (see the party slots below).
        dying={false}
        autoUseItems={autoUseItems}
        consumedPills={consumedPills}
        pillsPerRound={pillsPerRound}
        additionalEnemyCount={additionalEnemyCount}
      />
      {displayParty.map((slot) => (
        <MemoCombatEntityReadout
          key={slot.key}
          entity={slot.member}
          opponent={opponent}
          left={left}
          entityKey={slot.key}
          round={round}
          entityRound={slot.roundIndex !== undefined ? partyRounds?.[slot.roundIndex] : undefined}
          isParty
          dying={slot.dying}
        />
      ))}
    </Box>
  );
};

const ArrowsIcon = ({ count, reversed }: { count: number; reversed?: boolean }) => {
  const inlineStyleTheme = useTheme();

  const size = count >= 3 ? '0.75em' : count === 2 ? '0.85em' : '1em';
  const margin = count >= 3 ? '-0.65em' : count === 2 ? '-0.65em' : '0';

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        fontSize: "18px"
      }}>
      {Array.from({ length: count }).map((_, i) => (
        <PlayArrow
          key={i}
          sx={{
            filter: 'none !important',
          }}
          style={{
            marginLeft: inlineStyleTheme.spacing(i > 0 ? margin : 0),
            fontSize: size,
            transform: reversed ? 'scaleX(-1)' : undefined,
          }}
        />
      ))}
    </Box>
  );
};

const getSpeedIcon = (speedOption: CombatSpeed) => {
  switch (speedOption) {
    case 'Manual':
      return <Pause />;
    case 'Very Slow':
      return <ArrowsIcon count={2} reversed />;
    case 'Slow':
      return <ArrowsIcon count={1} reversed />;
    case 'Normal':
      return <ArrowsIcon count={1} />;
    case 'Fast':
      return <ArrowsIcon count={2} />;
    case 'Very Fast':
      return <ArrowsIcon count={3} />;
    case 'Instant':
      return <FlashOn />;
    case 'Instant (Animated)':
      return <FlashAuto />;
    default:
      return <PlayArrow />;
  }
};

const CombatHeader: React.FC<CombatHeaderProps> = ({
  playerEntity,
  enemyEntity,
  round,
  combatState,
  showSettings,
  onOpenSettings,
  onCloseSettings,
  autoUseItems,
  consumedPills,
  pillsPerRound,
  onShowCombatLogChange,
  showCombatLog,
}) => {
  const playSfx = usePlaySfx();
  const { speed, setSpeed } = useContext(CombatContext);
  const { hideUI } = useContext(UIVisibilityContext);

  const [speedMenuAnchor, setSpeedMenuAnchor] = useState<HTMLElement | null>(null);
  const [showCurrentStats, setShowCurrentStats] = useState(false);

  const [topBarElement, setTopBarElement] = useState<HTMLElement | null>(null);
  const [topBarPlayerInfoElement, setTopBarPlayerInfoElement] = useState<HTMLElement | null>(null);
  const [topBarLeftButtonsElement, setTopBarLeftButtonsElement] = useState<HTMLElement | null>(
    null,
  );
  const [topBarRoundInfoElement, setTopBarRoundInfoElement] = useState<HTMLElement | null>(null);
  const [topBarRightButtonsElement, setTopBarRightButtonsElement] = useState<HTMLElement | null>(
    null,
  );
  const [topBarEnemyInfoElement, setTopBarEnemyInfoElement] = useState<HTMLElement | null>(null);

  const handleSpeedMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setSpeedMenuAnchor(event.currentTarget);
  };

  const handleSpeedMenuClose = () => {
    setSpeedMenuAnchor(null);
  };

  const handleSpeedSelect = (newSpeed: CombatSpeed) => {
    setSpeed(newSpeed);
    setSpeedMenuAnchor(null);
  };

  useKeybinding(
    0,
    {
      l: () => {
        if (!onShowCombatLogChange) return;
        onShowCombatLogChange(!showCombatLog);
        playSfx('ChangeTab');
      },
    },
    false,
    'combat',
  );

  // Top bar entry animation: swipe in from above the screen, overshoot, then
  // settle back into place. Shares its config with every other UI group so the
  // top bar, action bar and quick-use items all appear at the same time.
  const topBarEntry = useMemo(() => uiEntryMotion({ fromTop: true }), []);

  return (
    <>
      <motion.div
        id="topBar"
        ref={setTopBarElement}
        style={{
          flexGrow: 2,
          position: 'relative',
          zIndex: 20,
          willChange: 'transform, opacity',
          pointerEvents: 'none',
        }}
        initial={topBarEntry.initial}
        animate={topBarEntry.animate}
        transition={topBarEntry.transition}
      >
        <ModUISlot name="topBar" element={topBarElement} />
        <Box
          sx={{
            display: "flex",
            position: "absolute",
            width: "100%",
            height: "100%",
            pointerEvents: 'none'
          }}>
          <Box
            id="topBarPlayerInfo"
            ref={setTopBarPlayerInfoElement}
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: "flex"
            }}>
            <ModUISlot name="topBarPlayerInfo" element={topBarPlayerInfoElement} />
            <CornerStatus
              entity={playerEntity}
              opponent={enemyEntity}
              left
              round={round}
              player={combatState.player}
              roundState={combatState.roundState}
              autoUseItems={autoUseItems}
              consumedPills={consumedPills}
              pillsPerRound={pillsPerRound}
            />
            <Box sx={{
              flexGrow: 1
            }} />
          </Box>

          {/* Ornate combat header: the round indicator sits in the central
              medallion, flanked by the action buttons in the side slots. */}
          <Box
            id="topBarRoundInfo"
            ref={setTopBarRoundInfoElement}
            sx={{
              // Absolutely centred so the header's width never steals space from the
              // HP bar readouts (which fill the flex regions on either side).
              position: 'absolute',
              left: '50%',
              top: 0,
              transform: 'translateX(-50%)',
              width: '28vw',
              pointerEvents: 'none',
              zIndex: 1,
            }}
            style={{
              aspectRatio: `${HEADER_W} / ${HEADER_H}`,
            }}
          >
            <ModUISlot name="topBarRoundInfo" element={topBarRoundInfoElement} />
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
              style={{
                backgroundImage: `url(${safeUrlEncode(combatUiHeaderImg)})`,
              }}
            />

            {/* Round indicator, in the central medallion. */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '33%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                lineHeight: 1,
              }}
            >
              <Typography
                style={{
                  textShadow: ROUND_TEXT_SHADOW,
                }}
                sx={{
                  fontWeight: 600,
                  color: "#f4e4bc",
                  fontSize: '120%',
                  lineHeight: 1
                }}>
                {t('Round', {}, 'combat')}
              </Typography>
              <Typography
                style={{
                  textShadow: ROUND_TEXT_SHADOW,
                }}
                sx={{
                  fontWeight: 700,
                  color: "#f4e4bc",
                  fontSize: '200%',
                  lineHeight: 1.1
                }}>
                {round + 1}
              </Typography>
            </Box>

            {!hideUI && (
              <>
                <Box style={headerSlotStyle(HEADER_SLOTS[0])} ref={setTopBarLeftButtonsElement}>
                  <ModUISlot name="topBarLeftButtons" element={topBarLeftButtonsElement} />
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>{t('Settings')}</Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <GameIconButton clickSfx="PlayerDialogOpen" onClick={() => onOpenSettings()}>
                      <Settings />
                    </GameIconButton>
                  </GameTooltip>
                </Box>

                <Box style={headerSlotStyle(HEADER_SLOTS[1])}>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>
                          {t('Combat Speed: {speed}', { speed })}
                        </Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <TutorialWrapper elementId={combatSpeedButton}>
                      <GameIconButton clickSfx="ChangeTab" onClick={handleSpeedMenuOpen}>
                        {getSpeedIcon(speed)}
                      </GameIconButton>
                    </TutorialWrapper>
                  </GameTooltip>
                </Box>

                <Box style={headerSlotStyle(HEADER_SLOTS[2])} ref={setTopBarRightButtonsElement}>
                  <ModUISlot name="topBarRightButtons" element={topBarRightButtonsElement} />
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>{t('Current Stats')}</Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <GameIconButton
                      clickSfx="PlayerDialogOpen"
                      onClick={() => setShowCurrentStats(true)}
                    >
                      <AccountCircle />
                    </GameIconButton>
                  </GameTooltip>
                </Box>

                {onShowCombatLogChange && (
                  <Box style={headerSlotStyle(HEADER_SLOTS[3])}>
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <Typography sx={{
                            fontSize: "120%"
                          }}>{t('Combat Log')}</Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <GameIconButton
                        clickSfx="ChangeTab"
                        onClick={() => onShowCombatLogChange(!showCombatLog)}
                      >
                        <List />
                      </GameIconButton>
                    </GameTooltip>
                  </Box>
                )}

                <Menu
                  anchorEl={speedMenuAnchor}
                  open={Boolean(speedMenuAnchor)}
                  onClose={handleSpeedMenuClose}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                >
                  {combatSpeeds.map((speedOption) => (
                    <MenuItem
                      key={speedOption}
                      selected={speedOption === speed}
                      onClick={() => handleSpeedSelect(speedOption)}
                      sx={{ gap: 1 }}
                    >
                      {getSpeedIcon(speedOption)}
                      {t(speedOption, {}, 'speed')}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}
          </Box>

          <Box
            id="topBarEnemyInfo"
            ref={setTopBarEnemyInfoElement}
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: "flex"
            }}>
            <ModUISlot name="topBarEnemyInfo" element={topBarEnemyInfoElement} />
            <Box sx={{
              flexGrow: 1
            }} />
            <CornerStatus
              entity={enemyEntity}
              opponent={playerEntity}
              left={false}
              round={round}
              roundState={combatState.roundState}
              phaseCount={combatState.allPhases?.length}
              currentPhase={combatState.currentPhase}
              phaseTransitioning={combatState.phaseTransitioning}
              additionalEnemyCount={combatState.enemies.length - 1}
            />
          </Box>
        </Box>
      </motion.div>
      {showSettings && (
        <GameDialog
          id="combat-settings"
          onClose={() => onCloseSettings()}
          width="sm"
          height="80vh"
          showBackdrop
          title={t('Settings')}
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}
      {showCurrentStats && (
        <CurrentStatsDialog combatState={combatState} onClose={() => setShowCurrentStats(false)} />
      )}
    </>
  );
};

export const MemoCombatHeader = React.memo(CombatHeader);
