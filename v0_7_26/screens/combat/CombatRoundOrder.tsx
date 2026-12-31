import { cssVariableStyle } from '../../util/inlineStyles';
import { Avatar, Box, Typography } from '@mui/material';
import { AutoAwesome, SportsScore, WbTwilight } from '@mui/icons-material';
import { AnimatePresence, motion } from 'motion/react';
import React, { ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { CombatEntity } from '../../types/entity';
import { RoundState } from '../../types/combat';
import { Technique } from '../../types/technique';
import { ArtefactTechnique } from '../../types/item';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { ArtefactTechniqueTooltip } from '../../components/tooltip/ArtefactTechniqueTooltip';
import { t } from '../../util/translation';

/** The categories that drive a step's ring design, colour and badge. */
type SourceKind =
  'player' | 'playerParty' | 'playerArtefact' | 'enemy' | 'enemyParty' | 'enemyArtefact' | 'phase';

/** Visual role: ring design is keyed off this, colour off the source/side. */
type Role = 'root' | 'party' | 'artefact' | 'phase';

const ROLE_OF: Record<SourceKind, Role> = {
  player: 'root',
  enemy: 'root',
  playerParty: 'party',
  enemyParty: 'party',
  playerArtefact: 'artefact',
  enemyArtefact: 'artefact',
  phase: 'phase',
};

const SOURCE_COLOUR: Record<SourceKind, string> = {
  player: '#3fae5a',
  playerParty: '#28c8c8',
  playerArtefact: '#4a90d9',
  enemy: '#d8413a',
  enemyParty: '#e08a2b',
  enemyArtefact: '#9b59b6',
  phase: '#b0a070',
};

// Canonical left-to-right ordering of entity filter buttons.
const SOURCE_ORDER: Record<SourceKind, number> = {
  player: 0,
  playerParty: 1,
  playerArtefact: 2,
  enemy: 3,
  enemyParty: 4,
  enemyArtefact: 5,
  phase: 6,
};

const INNER_BG =
  'radial-gradient(ellipse at center, rgba(60,52,42,0.96) 0%, rgba(22,18,14,0.97) 100%)';

// Width of the soft fade at each end of the scroll viewport. The queue is padded by
// this same amount so the first/last actions rest just past the fade.
const FADE_PX = 44;

// Diameter of a filter ring button (size + 2*thickness). The filter row reserves
// this height even when hidden, so the queue below never jumps as sources appear
// or disappear (e.g. an ally or artefact running out of actions mid-round).
const FILTER_ROW_HEIGHT = 34;

// Layer 1: horizontal edge fade across everything but the bottom strip.
// Layer 2: a fully-opaque bottom strip so the scrollbar is never faded.
const FADE_MASK =
  `linear-gradient(90deg, transparent 0, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent 100%), ` +
  'linear-gradient(#000, #000)';

// Per-role ring artwork. Root = polished metallic sweep, party = beaded segments,
// artefact = alternating gold-jewelled facets, phase = muted band. Colour sets the side.
const ringBackground = (role: Role, c: string): string => {
  switch (role) {
    case 'root':
      return `conic-gradient(from 130deg, ${c}, #ffffffd0, ${c}, ${c}88, ${c}, #ffffffd0, ${c})`;
    case 'party':
      return `repeating-conic-gradient(${c} 0deg 15deg, ${c}33 15deg 27deg)`;
    case 'artefact':
      return `conic-gradient(from 0deg, ${c}, #ffd86b, ${c}, #ffd86b, ${c}, #ffd86b, ${c}, #ffd86b, ${c})`;
    case 'phase':
      return `conic-gradient(${c}cc, ${c}cc)`;
  }
};

interface RingFrameProps {
  role: Role;
  colour: string;
  size: number;
  thickness: number;
  current?: boolean;
  dim?: boolean;
  children: ReactNode;
}

/** A circular icon wrapped in a thick, role-specific decorative ring. */
const RingFrame: React.FC<RingFrameProps> = ({
  role,
  colour,
  size,
  thickness,
  current,
  dim,
  children,
}) => {
  return (
    <Box
      sx={{
        borderRadius: '50%',
        flexShrink: 0,
        transition: 'opacity 0.2s ease, box-shadow 0.2s ease',
        '@keyframes rqPulse': {
          '0%, 100%': { boxShadow: 'var(--afnm-ring-combatroundorder-0-4)' },
          '50%': { boxShadow: 'var(--afnm-ring-combatroundorder-0-5)' },
        },
      }}
      style={cssVariableStyle({
        background: ringBackground(role, colour),
        boxShadow: current ? `0 0 6px ${colour}, 0 0 16px ${colour}dd` : `0 0 5px ${colour}66`,
        opacity: dim ? 0.5 : 1,
        animation: current ? 'rqPulse 1.4s ease-in-out infinite' : undefined,
        '--afnm-ring-combatroundorder-0-4': `0 0 5px ${colour}, 0 0 12px ${colour}99`,
        '--afnm-ring-combatroundorder-0-5': `0 0 9px ${colour}, 0 0 22px ${colour}`,
        padding: `${thickness}px`,
      })}
    >
      <Box
        sx={{
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1px solid rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        style={{
          background: INNER_BG,
          width: `${size}px`,
          height: `${size}px`,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

const phaseIcon = (kind: 'buffsStart' | 'buffs' | 'end') => {
  const sx = {
    color: '#f4e4bc',
    width: '64%',
    height: '64%',
    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
  };

  switch (kind) {
    case 'buffsStart':
      return <WbTwilight sx={sx} />;
    case 'buffs':
      return <AutoAwesome sx={sx} />;
    case 'end':
      return <SportsScore sx={sx} />;
  }
};

const phaseLabel = (kind: 'buffsStart' | 'buffs' | 'end') => {
  switch (kind) {
    case 'buffsStart':
      return t('Round Start');
    case 'buffs':
      return t('End of Round Effects');
    case 'end':
      return t('Round End');
  }
};

interface ResolvedStep {
  key: string;
  /** Position in the live round queue, used to advance through this step on click. */
  queueIndex: number;
  /** Identity of the acting entity, used for the per-entity filter. */
  sourceId: string;
  source: SourceKind;
  role: Role;
  side: 'left' | 'right' | 'neutral';
  label: string;
  actionLabel: string;
  iconSrc?: string;
  phaseKind?: 'buffsStart' | 'buffs' | 'end';
  badge?: string;
  tooltip: () => ReactNode;
}

interface CombatRoundOrderProps {
  roundState: RoundState;
  playerState: CombatEntity;
  enemyState: CombatEntity;
  onAdvanceToStep?: (queueIndex: number) => void;
  /** When true this is a forecast of the upcoming round, so no turn is "current" yet. */
  preview?: boolean;
}

/**
 * The always-visible turn order for the active round, shown in the centre of the
 * screen. It replaces the per-entity stance rows: each upcoming action is a circular
 * technique (or round-phase) icon framed in a thick role-specific ring with a source
 * badge. Entity buttons above filter the queue to a single combatant; as the round
 * runs the current action pulses out and the rest slide left.
 */
const CombatRoundOrder: React.FC<CombatRoundOrderProps> = ({
  roundState,
  playerState,
  enemyState,
  onAdvanceToStep,
  preview = false,
}) => {
  const speedMult = useContext(CombatContext).speedMult;
  const [filter, setFilter] = useState<string | undefined>(undefined);

  const steps = useMemo<ResolvedStep[]>(() => {
    const out: ResolvedStep[] = [];

    // Per-source counters over the REMAINING queue. Because each turn consumes its
    // technique via Array.shift(), `source.techniques[counter]` is the next-to-use,
    // and `used.length + counter` is the stable round-slot index (used for keys so
    // an upcoming action keeps its identity as earlier turns resolve).
    let playerC = 0;
    let enemyC = 0;
    const partyPlayerC: Record<number, number> = {};
    const partyEnemyC: Record<number, number> = {};
    const artPlayerC: Record<number, number> = {};
    const artEnemyC: Record<number, number> = {};

    const techTooltip = (tech: Technique, entity: CombatEntity, opponent: CombatEntity) => () => (
      <TechniqueTooltip technique={tech} entity={entity} opponent={opponent} />
    );

    const artTooltip =
      (artefactOwner: CombatEntity, index: number, tech: ArtefactTechnique) => () => (
        <ArtefactTechniqueTooltip
          artefact={artefactOwner.artefacts[index]}
          technique={tech}
          entity={artefactOwner}
        />
      );

    for (const [queueIndex, step] of roundState.roundQueue.entries()) {
      switch (step.kind) {
        case 'player': {
          const slot = roundState.player.used.length + playerC;
          const tech = roundState.player.techniques[playerC];
          playerC++;
          if (!tech) break;
          out.push({
            key: `player-${slot}`,
            queueIndex,
            sourceId: 'player',
            source: 'player',
            role: 'root',
            side: 'left',
            label: playerState.name ?? t('You'),
            actionLabel: `${playerState.name ?? t('You')}: ${t(tech.name)}`,
            iconSrc: tech.icon,
            badge: playerState.image,
            tooltip: techTooltip(tech, playerState, enemyState),
          });
          break;
        }
        case 'enemy': {
          const slot = roundState.enemy.used.length + enemyC;
          const tech = roundState.enemy.techniques[enemyC];
          enemyC++;
          if (!tech) break;
          out.push({
            key: `enemy-${slot}`,
            queueIndex,
            sourceId: 'enemy',
            source: 'enemy',
            role: 'root',
            side: 'right',
            label: enemyState.displayName
              ? t(enemyState.displayName)
              : (enemyState.name ?? t('Enemy')),
            actionLabel: `${enemyState.displayName ? t(enemyState.displayName) : (enemyState.name ?? t('Enemy'))}: ${t(tech.name)}`,
            iconSrc: tech.icon,
            badge: enemyState.image,
            tooltip: techTooltip(tech, enemyState, playerState),
          });
          break;
        }
        case 'playerParty': {
          const c = partyPlayerC[step.index] ?? 0;
          partyPlayerC[step.index] = c + 1;
          const roundEntry = roundState.playerParty[step.index];
          const member = playerState.party?.[step.index];
          const tech = roundEntry?.techniques[c];
          if (!tech || !member) break;
          out.push({
            key: `playerParty-${step.index}-${(roundEntry.used.length ?? 0) + c}`,
            queueIndex,
            sourceId: `playerParty-${step.index}`,
            source: 'playerParty',
            role: 'party',
            side: 'left',
            label: member.name ?? t('Ally {index}', { index: step.index + 1 }),
            actionLabel: `${member.name ?? t('Ally {index}', { index: step.index + 1 })}: ${t(tech.name)}`,
            iconSrc: tech.icon,
            badge: member.image,
            tooltip: techTooltip(tech, member, enemyState),
          });
          break;
        }
        case 'enemyParty': {
          const c = partyEnemyC[step.index] ?? 0;
          partyEnemyC[step.index] = c + 1;
          const roundEntry = roundState.enemyParty[step.index];
          const member = enemyState.party?.[step.index];
          const tech = roundEntry?.techniques[c];
          if (!tech || !member) break;
          out.push({
            key: `enemyParty-${step.index}-${(roundEntry.used.length ?? 0) + c}`,
            queueIndex,
            sourceId: `enemyParty-${step.index}`,
            source: 'enemyParty',
            role: 'party',
            side: 'right',
            label: member.name ?? t('Enemy Ally {index}', { index: step.index + 1 }),
            actionLabel: `${member.name ?? t('Enemy Ally {index}', { index: step.index + 1 })}: ${t(tech.name)}`,
            iconSrc: tech.icon,
            badge: member.image,
            tooltip: techTooltip(tech, member, playerState),
          });
          break;
        }
        case 'playerArtefact': {
          const c = artPlayerC[step.index] ?? 0;
          artPlayerC[step.index] = c + 1;
          const roundEntry = roundState.playerArtefacts[step.index];
          const tech = roundEntry?.techniques[c];
          const artefact = playerState.artefacts[step.index];
          if (!tech || !artefact) break;
          out.push({
            key: `playerArtefact-${step.index}-${(roundEntry.used.length ?? 0) + c}`,
            queueIndex,
            sourceId: `playerArtefact-${step.index}`,
            source: 'playerArtefact',
            role: 'artefact',
            side: 'left',
            label: artefact.name,
            actionLabel: artefact.name,
            iconSrc: tech.icon,
            badge: artefact.icon,
            tooltip: artTooltip(playerState, step.index, tech),
          });
          break;
        }
        case 'enemyArtefact': {
          const c = artEnemyC[step.index] ?? 0;
          artEnemyC[step.index] = c + 1;
          const roundEntry = roundState.enemyArtefacts[step.index];
          const tech = roundEntry?.techniques[c];
          const artefact = enemyState.artefacts[step.index];
          if (!tech || !artefact) break;
          out.push({
            key: `enemyArtefact-${step.index}-${(roundEntry.used.length ?? 0) + c}`,
            queueIndex,
            sourceId: `enemyArtefact-${step.index}`,
            source: 'enemyArtefact',
            role: 'artefact',
            side: 'right',
            label: artefact.name,
            actionLabel: artefact.name,
            iconSrc: tech.icon,
            badge: artefact.icon,
            tooltip: artTooltip(enemyState, step.index, tech),
          });
          break;
        }
        case 'buffsStart':
        case 'buffs':
        case 'end': {
          const kind = step.kind;
          out.push({
            key: `phase-${kind}`,
            queueIndex,
            sourceId: 'phase',
            source: 'phase',
            role: 'phase',
            side: 'neutral',
            label: phaseLabel(kind),
            actionLabel: phaseLabel(kind),
            phaseKind: kind,
            tooltip: () => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {phaseLabel(kind)}
                </Typography>
              </GameTooltipBox>
            ),
          });
          break;
        }
      }
    }

    return out;
  }, [roundState, playerState, enemyState]);

  // Unique acting entities (excluding round-phase markers) for the filter buttons,
  // held in a fixed canonical order (player, player party, player artefacts, enemy,
  // enemy party, enemy artefacts) so the buttons never reorder as turns resolve.
  const sources = useMemo(() => {
    const seen = new Map<
      string,
      {
        sourceId: string;
        source: SourceKind;
        badge?: string;
        label: string;
        order: number;
      }
    >();
    for (const s of steps) {
      if (s.source === 'phase' || seen.has(s.sourceId)) continue;
      const index = parseInt(s.sourceId.split('-')[1] ?? '0', 10);
      seen.set(s.sourceId, {
        sourceId: s.sourceId,
        source: s.source,
        badge: s.badge,
        label: s.label,
        order: SOURCE_ORDER[s.source] * 100 + index,
      });
    }
    return [...seen.values()].sort((a, b) => a.order - b.order);
  }, [steps]);

  // Drop a stale filter if the chosen entity no longer has any actions.
  useEffect(() => {
    if (filter && !sources.some((s) => s.sourceId === filter)) {
      setFilter(undefined);
    }
  }, [filter, sources]);

  if (steps.length === 0) {
    return null;
  }

  const currentKey = !preview ? steps[0].key : undefined;
  const visibleSteps = filter ? steps.filter((s) => s.sourceId === filter) : steps;
  const dur = Math.max(0.1, 0.3 * speedMult);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        pointerEvents: 'none',
      }}
    >
      {/* Per-entity filter buttons. Always rendered at a fixed height (even with
          nothing in it) so the queue below doesn't jump when the source list
          shrinks to one entry mid-round. */}
      <Box
        style={{
          minHeight: `${FILTER_ROW_HEIGHT}px`,
          visibility: sources.length > 1 ? 'visible' : 'hidden',
          pointerEvents: sources.length > 1 ? 'all' : 'none',
        }}
        sx={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}
      >
        {sources.length > 1 &&
          sources.map((src) => {
            const active = filter === src.sourceId;
            return (
              <GameTooltip
                key={src.sourceId}
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {src.label}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <Box
                  role="button"
                  aria-label={src.label}
                  onClick={() => setFilter(active ? undefined : src.sourceId)}
                  sx={{
                    cursor: 'pointer',
                    flexShrink: 0,
                    transform: 'var(--afnm-combatroundorder-14-0)',
                    transition: 'transform 0.15s ease',
                    '&:hover': { transform: 'scale(1.12)' },
                  }}
                  style={cssVariableStyle({
                    '--afnm-combatroundorder-14-0': active ? 'scale(1.12)' : 'scale(1)',
                  })}
                >
                  <RingFrame
                    role={ROLE_OF[src.source]}
                    colour={SOURCE_COLOUR[src.source]}
                    size={28}
                    thickness={3}
                    current={active}
                    dim={filter !== undefined && !active}
                  >
                    {src.badge && (
                      <Box
                        component="img"
                        src={src.badge}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}
                  </RingFrame>
                </Box>
              </GameTooltip>
            );
          })}
      </Box>

      {/* Scrolling action queue: no frame, fixed edge fade. Items are inset by the
          fade width (FADE_PX) so the first/last actions sit just past the fade and are
          never clipped at the scroll limits, while mid-scroll items fade as they cross.
          A second, fully-opaque mask layer over the bottom strip keeps the scrollbar
          itself unfaded. overflowX is always 'scroll' (not 'auto') so the scrollbar
          track's height is reserved even when the queue isn't wide enough to need
          it, and the row above never jumps as items are consumed mid-round. */}
      <Box
        onWheel={(event: React.WheelEvent<HTMLDivElement>) => {
          if (event.deltaY === 0) return;

          const element = event.currentTarget;
          const maxScrollLeft = element.scrollWidth - element.clientWidth;
          const nextScrollLeft = Math.min(
            maxScrollLeft,
            Math.max(0, element.scrollLeft + event.deltaY),
          );

          if (nextScrollLeft !== element.scrollLeft) {
            element.scrollLeft = nextScrollLeft;
            event.preventDefault();
          }
        }}
        style={{
          maskImage: FADE_MASK,
          WebkitMaskImage: FADE_MASK,
          paddingLeft: `${FADE_PX}px`,
          paddingRight: `${FADE_PX}px`,
        }}
        sx={{
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'flex-start',
          gap: '10px',
          maxWidth: '74vw',
          overflowX: 'scroll',
          overflowY: 'hidden',
          pt: 1,
          pb: 2.5,
          pointerEvents: 'all',
          maskRepeat: 'no-repeat, no-repeat',
          maskSize: '100% calc(100% - 10px), 100% 10px',
          maskPosition: '0 0, 0 100%',
          WebkitMaskRepeat: 'no-repeat, no-repeat',
          WebkitMaskSize: '100% calc(100% - 10px), 100% 10px',
          WebkitMaskPosition: '0 0, 0 100%',
          scrollbarWidth: 'thin',
          scrollbarColor: '#d4af37 transparent',
          '&::-webkit-scrollbar': { height: '8px' },
          '&::-webkit-scrollbar-thumb': { background: '#d4af37', borderRadius: '4px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {visibleSteps.map((step) => {
            const isCurrent = step.key === currentKey;
            const colour = SOURCE_COLOUR[step.source];
            const size = isCurrent ? 54 : 44;
            const inner = step.iconSrc ? (
              <Box
                component="img"
                src={step.iconSrc}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              phaseIcon(step.phaseKind!)
            );

            return (
              <motion.div
                key={step.key}
                layout="position"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.7 }}
                transition={{ duration: dur, layout: { duration: dur } }}
                style={{
                  flexShrink: 0,
                  willChange: 'transform',
                }}
              >
                <GameTooltip provider={step.tooltip}>
                  <Box
                    component={onAdvanceToStep ? 'button' : 'div'}
                    type={onAdvanceToStep ? 'button' : undefined}
                    aria-label={step.actionLabel}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={onAdvanceToStep && (() => onAdvanceToStep(step.queueIndex))}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      pointerEvents: 'all',
                      appearance: 'none',
                      border: 0,
                      padding: 0,
                      background: 'transparent',
                      color: 'inherit',
                      cursor: onAdvanceToStep ? 'pointer' : undefined,
                      borderRadius: '50%',
                      '&:focus-visible': {
                        outline: '2px solid #f4e4bc',
                        outlineOffset: '4px',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                      }}
                    >
                      <RingFrame
                        role={step.role}
                        colour={colour}
                        size={size}
                        thickness={isCurrent ? 5 : 4}
                        current={isCurrent}
                      >
                        {inner}
                      </RingFrame>
                      {step.badge && (
                        <Avatar
                          src={step.badge}
                          sx={{
                            position: 'absolute',
                            bottom: '-4px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.6)',
                          }}
                          style={{
                            ...(step.side === 'right' ? { left: '-4px' } : { right: '-4px' }),
                            width: isCurrent ? '22px' : '18px',
                            height: isCurrent ? '22px' : '18px',
                            border: `1.5px solid ${colour}`,
                          }}
                        />
                      )}
                    </Box>
                    {isCurrent && (
                      <Typography
                        sx={{
                          fontSize: '80%',
                          fontWeight: 600,
                          color: '#f4e4bc',
                          mt: '3px',
                          whiteSpace: 'nowrap',
                          textShadow: '0 1px 2px rgba(0,0,0,0.9)',
                        }}
                      >
                        {t('Current Turn')}
                      </Typography>
                    )}
                  </Box>
                </GameTooltip>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>
    </Box>
  );
};

export const MemoCombatRoundOrder = React.memo(CombatRoundOrder);
