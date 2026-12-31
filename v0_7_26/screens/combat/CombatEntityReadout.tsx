import { Avatar, Box } from '@mui/material';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { AutoUseItem, CombatEntity, PlayerEntity } from '../../types/entity';
import { EntityRoundState, ArtefactRoundState } from '../../types/combat';
import { realmToTier } from '../../types/realm';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { MemoCombatStatusFrame } from './CombatStatusFrame';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { ArtefactTechniqueTooltip } from '../../components/tooltip/ArtefactTechniqueTooltip';
import { MemoAutoUseItemsBar } from './AutoUseItemsBar';
import { t } from '../../util/translation';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { stanceTechniques } from '../../data/tutorial/tutorialIds';
import { resolveCombatEntityName } from '../../util/resolveCombatEntityName';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { BasicPhaseBar, PhaseShatterBurst } from './phaseBar';
import { phaseHue, PHASE_FRAME_ASPECT, PHASE_STEP_X_VW, PHASE_STEP_Y_VW } from './phaseBarStyle';

interface CombatEntityReadoutProps {
  entity: CombatEntity;
  /** The entity this one is fighting; used for technique tooltip estimates. */
  opponent: CombatEntity | undefined;
  /** Left-aligned readout (player side) or mirrored to the right (enemy side). */
  left: boolean;
  /** Stable identifier for this entity, forwarded to the buff bar so its expand
   *  button knows which entity's panel to pin/replace. */
  entityKey: string;
  /** Current combat round, forwarded to the buff bar's static-buff detection. */
  round: number;
  /** Provided for the player's own readout so the name reads forename + surname. */
  player?: PlayerEntity;
  /** This entity's live round state, so the stance animates as techniques are used. */
  entityRound?: EntityRoundState;
  /** This entity's artefacts' live round state, so artefact stances animate too. */
  artefactRounds?: ArtefactRoundState[];
  /** Party members render narrower so they read as subordinate to the parent. */
  isParty?: boolean;
  phaseCount?: number;
  currentPhase?: number;
  phaseTransitioning?: boolean;
  /** The entity has died: the HP frame shatters and the stance rows drop away. */
  dying?: boolean;
  /** Auto-use consumable forecast. Only rendered for the root player's readout. */
  autoUseItems?: AutoUseItem[];
  /** Pills the player has consumed this combat, used to badge the next fire round. */
  consumedPills?: number;
  /** Pills-per-round cap, forwarded to the auto-use row for round-index math. */
  pillsPerRound?: number;
  /** Number of additional enemies folded into this entity for a horde fight, shown as "+N". */
  additionalEnemyCount?: number;
}

const BUFF_SIZE = 34;
const PARTY_BUFF_SIZE = 34;
const STANCE_SIZE = 40;
const PARTY_STANCE_SIZE = 40;
const ICON_GAP_PX = 4;

interface StanceTech {
  icon: string;
  name?: string;
  i?: number;
}

interface AnimatedStanceRowProps<T extends StanceTech> {
  /** The techniques still to be used this round (or the full stance between rounds). */
  techniques: T[];
  /** The techniques consumed this round, newest last; drives the burst and greyout. */
  used: T[] | undefined;
  left: boolean;
  size: number;
  border: string;
  background: (tech: T) => string;
  tooltip: (tech: T) => React.ReactNode;
  ariaLabel: string;
  mt?: string;
}

/**
 * A stance row that animates as techniques are consumed: every technique keeps
 * its slot for the whole round, with a ghost of the just-used technique
 * bursting outward while the icon beneath greys out in place. Icons always
 * read left-to-right in execution order on both sides; only the block anchor
 * mirrors. The row always reserves its height so the readout below it never
 * shifts. Generic over the technique shape so it serves both entity stances
 * and artefact stances.
 */
function AnimatedStanceRow<T extends StanceTech>({
  techniques,
  used,
  left,
  size,
  border,
  background,
  tooltip,
  ariaLabel,
  mt,
}: AnimatedStanceRowProps<T>): React.ReactElement {
  const speedMult = useContext(CombatContext).speedMult;
  const [justUsed, setJustUsed] = useState(false);
  const lastUsed = used?.at(-1);
  const usedCount = used?.length ?? 0;
  useEffect(() => {
    setJustUsed(!!lastUsed);
    if (!lastUsed) {
      return;
    }
    const timer = setTimeout(() => setJustUsed(false), 500 * speedMult);
    return () => clearTimeout(timer);
  }, [`${lastUsed?.icon}-${usedCount}`]);

  // The full round in execution order: consumed techniques, then the remaining queue.
  const row = [...(used ?? []), ...techniques];

  return (
    <Box
      role="region"
      aria-label={ariaLabel}
      sx={{
        display: 'flex',
        width: '100%',
        flexShrink: 0,
        pointerEvents: 'none',
        mx: '20px',
      }}
      style={{
        gap: `${ICON_GAP_PX}px`,
        marginTop: mt,
        justifyContent: left ? 'flex-start' : 'flex-end',
        height: `${size}px`,
      }}
    >
      {row.map((tech, i) => {
        const isUsed = i < usedCount;
        const isBursting = justUsed && i === usedCount - 1;
        return (
          <GameTooltip key={`stance-${tech.i ?? i}`} provider={() => tooltip(tech)}>
            <Box
              tabIndex={0}
              sx={{
                position: 'relative',
                flexShrink: 0,
                pointerEvents: 'all',
              }}
              style={{
                width: `${size}px`,
                height: `${size}px`,
              }}
            >
              <Avatar
                src={tech.icon}
                role="img"
                aria-label={tech.name}
                sx={{}}
                style={{
                  border: border,
                  width: `${size}px`,
                  height: `${size}px`,
                  background: background(tech),
                  filter: isUsed ? 'grayscale(1) brightness(0.55)' : 'none',
                  opacity: isUsed ? 0.6 : 1,
                  transition: `filter ${300 * speedMult}ms, opacity ${300 * speedMult}ms`,
                }}
              />
              {isBursting && (
                <Avatar
                  src={tech.icon}
                  role="presentation"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    opacity: 0,
                    zIndex: 1,
                    pointerEvents: 'none',
                    '@keyframes stanceUsed': {
                      '0%': { transform: 'scale(1)', opacity: 1 },
                      '100%': { transform: 'scale(2.4)', opacity: 0 },
                    },
                  }}
                  style={{
                    border: border,
                    width: `${size}px`,
                    height: `${size}px`,
                    background: background(tech),
                    animation: `stanceUsed ${500 * speedMult}ms ease-out forwards`,
                  }}
                />
              )}
            </Box>
          </GameTooltip>
        );
      })}
    </Box>
  );
}

/**
 * One entity's hoisted readout: a name/realm caption and HP/barrier bar (in the
 * frame), then the entity's stance and a stance row per equipped artefact. Used
 * for a root combatant and for each party member (edge-aligned).
 */
const CombatEntityReadout: React.FC<CombatEntityReadoutProps> = ({
  entity,
  opponent,
  left,
  entityKey,
  round,
  player,
  entityRound,
  artefactRounds,
  isParty = false,
  phaseCount,
  currentPhase,
  dying = false,
  autoUseItems,
  consumedPills,
  pillsPerRound,
  additionalEnemyCount,
}) => {
  const buffSize = isParty ? PARTY_BUFF_SIZE : BUFF_SIZE;
  const stanceSize = isParty ? PARTY_STANCE_SIZE : STANCE_SIZE;

  // Multi-phase enemies render as a staircase of health bars: the final phase in
  // the canonical corner, each earlier phase one step down and toward screen
  // centre, and the live phase (bottom-most, toward centre) carrying the full
  // name/buff/stance readout. As each phase breaks its bar shatters and the live
  // readout climbs a step towards the corner. Only the root enemy gets this.
  const speedMult = useContext(CombatContext).speedMult;
  const vfxOff = useContext(VfxContext).quality === 'off';
  const isEnemyMultiPhase =
    !left && !isParty && phaseCount !== undefined && phaseCount > 1 && currentPhase !== undefined;
  const totalPhases = phaseCount ?? 1;
  const curIndex = currentPhase ?? 0;
  // Steps between the live phase and the final phase's canonical corner.
  const curSteps = Math.max(0, totalPhases - 1 - curIndex);

  // Hold the just-broken phase for a beat so its bar can shatter in place after
  // the live entity has already advanced to the next phase.
  const [shatterPhase, setShatterPhase] = useState<number | null>(null);
  const prevPhaseRef = useRef(curIndex);
  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = curIndex;
    if (!isEnemyMultiPhase || curIndex <= prev) {
      return;
    }
    setShatterPhase(prev);
    const timer = setTimeout(() => setShatterPhase(null), 750 * speedMult);
    return () => clearTimeout(timer);
  }, [curIndex, isEnemyMultiPhase, speedMult]);

  // Absolute slot offset for a bar `steps` back from the final phase's corner.
  // Preview frames span the full readout width (matching the live readout) and
  // derive their height from the frame art's aspect ratio; the horizontal step
  // is a translate so it never shrinks the bar.
  const slotStyle = (steps: number): React.CSSProperties => ({
    top: `${steps * PHASE_STEP_Y_VW}vw`,
    [left ? 'left' : 'right']: 0,
    width: '100%',
    aspectRatio: `${PHASE_FRAME_ASPECT}`,
    transform: `translateX(${(left ? 1 : -1) * steps * PHASE_STEP_X_VW}vw)`,
  });

  const name = resolveCombatEntityName(entity, player);
  // Some enemy names bake the realm tier in (e.g. "Yichan Dancer (IV)"), so the
  // default "{name} ({tier}) {progress}" template would duplicate the "(IV)" marker.
  // When the name already carries the current realm tier, drop the "({tier})" piece
  // but keep {progress} (Early/Middle/Late) and the horde +{count} suffix intact,
  // since those are still useful info even when the tier is shown in the name.
  const tier = realmToTier[entity.realm];
  const nameIncludesRealmTier = name.includes(`(${tier})`);
  const caption = name
    ? nameIncludesRealmTier
      ? additionalEnemyCount && additionalEnemyCount > 0
        ? t('{name} {progress} +{count}', {
            name,
            progress: t(entity.realmProgress),
            count: additionalEnemyCount,
          })
        : t('{name} {progress}', {
            name,
            progress: t(entity.realmProgress),
          })
      : additionalEnemyCount && additionalEnemyCount > 0
        ? t('{name} ({tier}) {progress} +{count}', {
            name,
            tier,
            progress: t(entity.realmProgress),
            count: additionalEnemyCount,
          })
        : t('{name} ({tier}) {progress}', {
            name,
            tier,
            progress: t(entity.realmProgress),
          })
    : undefined;

  // Gate the entity stance row on the FULL stance, not the live remaining, so the
  // row keeps its reserved height when the remaining empties mid-round.
  const hasStance = !!entity.stance?.techniques?.some((tech) => tech.name);
  const displayedStanceTechniques = (
    entityRound?.techniques ??
    entity.stance?.techniques ??
    []
  ).filter((tech) => tech.name);
  const artefacts = entity.artefacts
    .map((artefact, index) => ({ artefact, index }))
    .filter(({ artefact }) => artefact.techniques.some((tech) => tech.icon));
  // Stack the stance rows so they read top→bottom in firing order on both sides.
  // The player readout stacks upward from its status frame, so its rows need
  // reversing; the enemy readout stacks the other way and keeps loadout order.
  const orderedArtefacts = left ? [...artefacts].reverse() : artefacts;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '70%',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.25,
      }}
      style={{
        alignItems: left ? 'flex-start' : 'flex-end',
      }}
    >
      {/* Preview bars for phases the enemy has yet to reach, climbing from the
          live phase up to the final phase in the corner. */}
      {isEnemyMultiPhase &&
        Array.from({ length: curSteps }, (_, k) => {
          const phase = curIndex + 1 + k;
          return (
            <Box
              key={`phase-preview-${phase}`}
              sx={{
                position: 'absolute',
                pointerEvents: 'none',
              }}
              style={{
                // Nearer-to-current phases overlap on top of farther ones.
                zIndex: totalPhases - phase,
                ...slotStyle(totalPhases - 1 - phase),
              }}
            >
              <BasicPhaseBar hue={phaseHue(phase)} left={left} />
            </Box>
          );
        })}

      {/* A breaking phase: its vacated bar shatters one step down/toward centre. */}
      {isEnemyMultiPhase && shatterPhase !== null && (
        <Box
          key={`phase-shatter-${shatterPhase}`}
          sx={{
            position: 'absolute',
            pointerEvents: 'none',
            overflow: 'visible',
          }}
          style={{
            zIndex: totalPhases + 2,
            ...slotStyle(totalPhases - 1 - shatterPhase),
          }}
        >
          {!vfxOff && (
            <PhaseShatterBurst hue={phaseHue(shatterPhase)} left={left} speedMult={speedMult} />
          )}
        </Box>
      )}

      {/* The live phase's full readout, stepped to its place on the staircase and
          fading in whenever a new phase takes over. */}
      <Box
        key={isEnemyMultiPhase ? `phase-group-${curIndex}` : undefined}
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 0.25,
          '@keyframes phaseMaterialise': {
            '0%': { opacity: 0.1, filter: 'brightness(1.8)' },
            '60%': { opacity: 1, filter: 'brightness(1.2)' },
            '100%': { opacity: 1, filter: 'brightness(1)' },
          },
        }}
        style={{
          alignItems: left ? 'flex-start' : 'flex-end',
          zIndex: totalPhases + 1,
          transform: isEnemyMultiPhase
            ? `translateX(${(left ? 1 : -1) * curSteps * PHASE_STEP_X_VW}vw)`
            : undefined,
          animation: isEnemyMultiPhase
            ? `phaseMaterialise ${650 * speedMult}ms ease-out both`
            : undefined,
          marginTop: isEnemyMultiPhase ? `${curSteps * PHASE_STEP_Y_VW}vw` : undefined,
        }}
      >
        <Box sx={{ width: '100%', mt: '10px', mx: '5px' }}>
          <MemoCombatStatusFrame
            entity={entity}
            left={left}
            round={round}
            buffSize={buffSize}
            entityKey={entityKey}
            entityName={name}
            caption={caption}
            currentPhase={currentPhase}
            tutorialAnchor={left && !isParty}
            dying={dying}
          />
        </Box>

        {hasStance &&
          !dying &&
          (() => {
            const stanceRow = (
              <AnimatedStanceRow
                techniques={displayedStanceTechniques}
                used={entityRound?.used.filter((tech) => tech.name)}
                left={left}
                size={stanceSize}
                border="1px outset gold"
                background={getTechniqueBackgroundGradient}
                tooltip={(tech) => (
                  <TechniqueTooltip technique={tech} entity={entity} opponent={opponent} />
                )}
                ariaLabel="Stance techniques"
              />
            );
            // Anchor the combat tutorial's stance-display step on the root player's row.
            return left && !isParty ? (
              <TutorialWrapper elementId={stanceTechniques} enabled>
                <Box sx={{ width: '100%' }}>{stanceRow}</Box>
              </TutorialWrapper>
            ) : (
              stanceRow
            );
          })()}

        {!dying &&
          orderedArtefacts.map(({ artefact, index }) => (
            <AnimatedStanceRow
              key={`artefact-${index}`}
              techniques={(artefactRounds?.[index]?.techniques ?? artefact.techniques).filter(
                (tech) => tech.icon,
              )}
              used={artefactRounds?.[index]?.used.filter((tech) => tech.icon)}
              left={left}
              size={stanceSize}
              border="2px dashed #d0a85f"
              background={() => 'rgb(45,42,38)'}
              tooltip={(tech) => (
                <ArtefactTechniqueTooltip artefact={artefact} technique={tech} entity={entity} />
              )}
              ariaLabel="Artefact stance"
              mt="3px"
            />
          ))}

        {/* Auto-use consumable forecast, rendered as a row directly under the artefact
          stances on the player's side. Only the root player's readout owns this row;
          party members and the enemy don't get one. Suppressed when there is no
          per-round pill budget: inner-world lifeform entities (incursion / expand)
          are built with pillsPerRound: 0, and the player can also be configured
          with pillsPerRound: 0. In either case the row's round-index math would
          divide by zero and surface "Infinity" / "NaN" stack labels, and item use
          is already disabled via CombatActionBar's consumedPills >= pillsLimit
          short-circuit, so hiding the forecast row matches that behaviour.

          Whether the player has a loadout at all is the bar's own call: the
          forecast is empty while auto-use is switched off, and the row still
          has to render so the toggle can switch it back on. */}
        {left &&
          !isParty &&
          !dying &&
          entity.entityType !== 'Lifeform' &&
          (pillsPerRound ?? 0) > 0 && (
            <MemoAutoUseItemsBar
              autoUseItems={autoUseItems}
              entity={entity}
              consumedPills={consumedPills}
              pillsPerRound={pillsPerRound}
            />
          )}
      </Box>
    </Box>
  );
};

export const MemoCombatEntityReadout = React.memo(CombatEntityReadout);
