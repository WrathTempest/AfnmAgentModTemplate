import { Box } from '@mui/material';
import { isEqual } from 'lodash';
import React, { ReactNode, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { characterEntryMotion } from './useCombatEntry';
import {
  Buff,
  CompanionCombatImage,
  HealthOrbCombatImage,
  TransformationCombatImage,
  TransformationImageConfig,
} from '../../types/buff';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import ExtraHealthOrbs from './ExtraHealthOrbs';
import { CombatEntity, AutoUseItem } from '../../types/entity';
import { Technique } from '../../types/technique';
import { MemoArtefactComponent } from './ArtefactComponent';
import { MemoAvatarComponent } from './AvatarComponent';
import { BuffCompanion } from './BuffCompanion';
import BuffGuardian from './BuffGuardian';
import { BuffShield } from './BuffShield';
import { getBuffCombatImage } from '../../util/buffCombatImage';
import { GuardianCombatImage } from '../../types/buff';
import { MemoBuffImages } from './BuffImages';
import { RenderBounds } from './RenderBounds';
import { registerCombatBounds } from './combatBoundsRegistry';
import { ArtefactRoundState, EntityRoundState } from '../../types/combat';
import { IsDebugContext } from '../../components/contexts/isDebug/IsDebugContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { InfoRounded } from '@mui/icons-material';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { calculateCombatEntityHash } from '../../util/combatEntityHash';
import BuffArcPlacer from './BuffArcPlacer';
import BuffHaloPlacer from './BuffHaloPlacer';
import BuffGroundPlacer from './BuffGroundPlacer';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { GHOSTLY_EFFECTS } from './ghostlyEffect';
import { retainCombatBuffs } from './retainCombatBuffs';

interface CombatEntityComponentProps {
  incomingOverlays?: Buff[];
  left: boolean;
  entity: CombatEntity;
  opponent: React.MutableRefObject<CombatEntity>;
  boundsRef: React.MutableRefObject<RenderBounds>;
  roundTechniques: Technique[] | undefined;
  usedTechniques: Technique[] | undefined;
  artefactRoundState: ArtefactRoundState[] | undefined;
  partyRoundState?: EntityRoundState[];
  enemyBounds: React.MutableRefObject<RenderBounds>;
  backgroundImage: string;
  phaseCount?: number; // Total number of phases for multi-phase enemies
  currentPhase?: number; // Current phase index
  dead: boolean;
  autoUseItems?: AutoUseItem[];
  consumedPills?: number;
  pillsPerRound?: number;
  roundNum?: number;
  compactSpacing?: boolean; // Reduce spacing for party members
  // Uniform scale applied to the whole sprite area (avatar + dependent visuals).
  // Used to shrink the player when facing an oversized enemy so the enemy can be
  // capped at 1.5 while preserving the size ratio. Only ever < 1 (shrinking).
  visualScale?: number;
  // User-controlled zoom multiplier (1 = no change). Composed multiplicatively with
  // visualScale so the player can zoom in/out beyond the data-driven big-creature
  // shrink. Like visualScale it is applied to the whole sprite area so the
  // character, companions, guardians, ground and arc all scale together.
  combatZoom?: number;
  // Index of this entity's entry slot in the global combat-entry stagger
  // (used to randomise the order in which characters slide in).
  entryIndex?: number;
  // Total number of character slots the entry sequence is scheduling. When
  // omitted, the entity animates as if it were the only one.
  totalEntrySlots?: number;
  // Per-party-member entry indices. Each party member takes its own slot from
  // this array, so the parent's own `entryIndex` and the party's indices are
  // all distinct values within the same `totalEntrySlots` universe.
  partyEntryIndices?: number[];
}

const CombatEntityComponent: React.FC<CombatEntityComponentProps> = (props) => {
  const entityRef = useRef<CombatEntity>(props.entity);
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const { hideUI } = useContext(UIVisibilityContext);
  const keyState = useContext(KeyStateContext);
  const vfxOff = useContext(VfxContext).quality === 'off';
  useLayoutEffect(() => { entityRef.current = props.entity; }, [props.entity]);
  const getSourceBounds = () => props.boundsRef.current.technique;
  const getTargetBounds = () => props.enemyBounds.current.technique;

  const isMobileLayout = useMobileLayout();

  const hpRef = useRef<HTMLElement | undefined>(undefined);
  const spriteRef = useRef<HTMLElement | undefined>(undefined);
  const buffRef = useRef<HTMLElement | undefined>(undefined);

  const [retainedBuffs, setRetainedBuffs] = useState(() => ({
    source: props.entity.buffs,
    items: retainCombatBuffs([], props.entity.buffs),
  }));
  if (retainedBuffs.source !== props.entity.buffs) {
    // Adjust before committing children. An effect committed the old buff tree
    // first, then rendered and committed every affected avatar a second time.
    setRetainedBuffs({
      source: props.entity.buffs,
      items: retainCombatBuffs(retainedBuffs.items, props.entity.buffs),
    });
  }
  const buffs = useMemo(
    () =>
      retainedBuffs.items.map((buff) => ({
        ...buff,
        combatImage: getBuffCombatImage(buff, retainedBuffs.items),
      })),
    [retainedBuffs.items],
  );

  // Messages and attacks read live anchor bounds on demand. The registry shares
  // each anchor's measurement within a frame without polling the combat DOM
  // while no consumer needs it.
  useEffect(
    () =>
      registerCombatBounds({
        bounds: props.boundsRef,
        technique: spriteRef,
        hp: hpRef,
        buff: buffRef,
      }),
    [props.boundsRef],
  );

  // Only compute the full variables dict when it is actually consumed (the
  // health-orb buffs below). It used to run getVariablesFromEntity ->
  // computeBuffStackAggregations on every entity on every render even though the
  // vast majority of entities have no health-orb buff.
  const healthOrbBuffs = buffs.filter(
    (e) => e.combatImage?.position === 'healthOrb' && e.stacks > 0,
  );
  const variables = healthOrbBuffs.length > 0 ? getVariablesFromEntity(props.entity) : undefined;

  const getCompanionBuffs = () => {
    const output: ReactNode[] = [];

    if (vfxOff) {
      return output;
    }

    let size = 1;
    let x = 15;

    buffs
      .filter((e) => e.stacks > 0 && e.combatImage?.position === 'companion')
      .forEach((e, i) => {
        output.push(
          <Box
            id={'companion' + i}
            style={{
              transform: `scale(${size})`,
              zIndex: 10 - i,
              top: `${-100 - (i * 75 - i * i * 5)}px`,
            }}
            sx={{
              position: "absolute",
              left: `${-100 + x}px`
            }}>
            <BuffCompanion
              key={e.name}
              combatImage={e.combatImage as CompanionCombatImage}
              enemyBounds={props.enemyBounds}
              needsFlip={!props.left}
              index={i}
              stacks={e.stacks}
              buffName={e.name}
              backgroundImage={props.backgroundImage}
            />
          </Box>,
        );

        size = size * 0.75;
        x = x * 1.05 + 50;
      });

    return output;
  };

  const getGuardianBuffs = () => {
    if (vfxOff) return [];

    const guardianBuffs = buffs.filter(
      (e) => e.stacks > 0 && getBuffCombatImage(e)?.position === 'guardian',
    );

    if (guardianBuffs.length === 0) return [];

    // Group instances that share a name so they render as a single image with one
    // HP bar per real instance, rather than one image per instance.
    const groupsByName = new Map<string, Buff[]>();
    for (const buff of guardianBuffs) {
      const group = groupsByName.get(buff.name);
      if (group) {
        group.push(buff);
      } else {
        groupsByName.set(buff.name, [buff]);
      }
    }
    const guardianGroups = Array.from(groupsByName.values());

    const output: ReactNode[] = [];
    const count = guardianGroups.length;
    const xDirection = props.left ? 1 : -1;
    const guardianScale = 0.35;
    const arcSpanDeg = 100;

    // Parent base ellipse: a=15vw, b=2.25vw, center at (15vw, 26.25vw)
    const parentA = 15; // vw horizontal semi-axis
    const guardianA = parentA * guardianScale;

    // Horizontal radius: bases touch at θ=0
    const totalA = parentA + guardianA; // 20.25vw

    // Vertical radius: artificially scaled up for a visible arc.
    // The real base ellipse is extremely flat (b=2.25vw), so we use
    // totalA * 0.3 to create a perspective-correct looking arc.
    const visualArcB = totalA * 0.3; // ~6vw

    // Guardian's visual base center offset from its CSS position,
    // with transformOrigin: center bottom on a 30vw box at the given scale.
    const baseCenterOffsetX = 15; // vw (center of container)
    const baseCenterOffsetY = 30 - 3.75 * guardianScale; // vw

    // Parent base center in overlay coordinates
    const parentCenterX = 15; // vw
    const parentCenterY = 26.25; // vw

    guardianGroups.slice(0, 25).forEach((group, i) => {
      const representative = group[0];
      // Spread guardians in an arc on the opponent-facing side of the parent base
      const angleDeg = count > 1 ? -arcSpanDeg / 2 + i * (arcSpanDeg / (count - 1)) : 0;
      const angleRad = angleDeg * (Math.PI / 180);

      // Guardian visual base center: elliptical arc
      const baseCenterX = parentCenterX + totalA * Math.cos(angleRad) * xDirection;
      const baseCenterY = parentCenterY - visualArcB * Math.sin(angleRad);

      // CSS position from visual base center
      const leftVw = baseCenterX - baseCenterOffsetX;
      const topVw = baseCenterY - baseCenterOffsetY;

      output.push(
        <Box
          key={representative.name}
          style={{
            transform: `scale(${guardianScale})`,
            zIndex: 5 - i,
            top: `${topVw}vw`,
            left: `${leftVw}vw`,
          }}
          sx={{
            position: "absolute",
            transformOrigin: 'center bottom'
          }}>
          <BuffGuardian
            combatImage={representative.combatImage as GuardianCombatImage}
            enemyBounds={props.enemyBounds}
            needsFlip={!props.left}
            index={i}
            stacks={group.reduce((sum, b) => sum + b.stacks, 0)}
            instances={group
              .filter((b) => (b.guardianMaxHp ?? 0) > 0)
              .map((b) => ({
                hp: b.guardianHp ?? 0,
                maxHp: b.guardianMaxHp ?? 0,
              }))}
            buffName={representative.name}
            backgroundImage={props.backgroundImage}
          />
        </Box>,
      );
    });

    return output;
  };

  const idleImage = useMemo(
    () => ({
      image: props.entity.image,
      scale: props.entity.renderScale,
      imageOffset: props.entity.imageOffset,
      flipX: props.entity.imageFlipX,
    }),
    [props.entity.image, props.entity.renderScale, props.entity.imageOffset, props.entity.imageFlipX],
  );

  // Extract the active transformation from the current displayed buff list.
  const transformationBuff = buffs.findLast(
    (buff) => buff.stacks > 0 && buff.combatImage?.position === 'transformation',
  );

  // Last active baseStand buff replaces the dark shadow disc the avatar stands on
  // with a custom image (same priority rule as transformation).
  const baseStandImage = useMemo(() => {
    const buff = buffs.findLast((b) => b.stacks > 0 && b.combatImage?.position === 'baseStand');
    const ci = buff?.combatImage;
    if (ci && ci.position === 'baseStand') {
      return { image: ci.image, opacity: ci.opacity };
    }
    return undefined;
  }, [buffs]);

  // Find the last active transformation buff and compute the transformed images
  // Track the actual input, allowing the compiler to cache the rest of the entity tree.
  const transformedImages = useMemo(() => {
    if (!transformationBuff) {
      return null;
    }

    const combatImage = transformationBuff.combatImage as TransformationCombatImage;
    const stacks = transformationBuff.stacks;

    // Helper to convert TransformationImageConfig to the avatar image format
    const toAvatarImage = (
      config: TransformationImageConfig,
    ): {
      image: string;
      scale: number;
      imageOffset?: { x: number; y: number };
    } => ({
      image: config.image,
      scale: config.scale ?? 1,
      imageOffset: config.imageOffset,
    });

    // Get base images from the transformation
    let baseIdle = combatImage.idle;
    let baseSupport = combatImage.support;
    let baseDefensive = combatImage.defensive;
    let baseUtility = combatImage.utility;
    let baseAggressive = combatImage.aggressive;
    let baseOffensive = combatImage.offensive;
    let baseHit = combatImage.hit;

    // Apply stack-based overrides
    if (combatImage.imageOverrides) {
      const override = combatImage.imageOverrides.findLast((o) => o.stacks <= stacks);
      if (override) {
        if (override.idle) baseIdle = override.idle;
        if (override.support) baseSupport = override.support;
        if (override.defensive) baseDefensive = override.defensive;
        if (override.utility) baseUtility = override.utility;
        if (override.aggressive) baseAggressive = override.aggressive;
        if (override.offensive) baseOffensive = override.offensive;
        if (override.hit) baseHit = override.hit;
      }
    }

    // Priority order for finding closest image: support(0), defensive(1), utility(2), aggressive(3), offensive(4)
    const priorityImages = [baseSupport, baseDefensive, baseUtility, baseAggressive, baseOffensive];

    // Helper to find closest defined image by priority distance
    const findClosestImage = (
      targetIndex: number,
    ): {
      image: string;
      scale: number;
      imageOffset?: { x: number; y: number };
    } => {
      // Check if target is defined
      if (priorityImages[targetIndex]) {
        return toAvatarImage(priorityImages[targetIndex]!);
      }

      // Find closest defined image by distance
      let minDistance = Infinity;
      let closest: TransformationImageConfig | undefined;

      for (let i = 0; i < priorityImages.length; i++) {
        if (priorityImages[i]) {
          const distance = Math.abs(i - targetIndex);
          if (distance < minDistance) {
            minDistance = distance;
            closest = priorityImages[i];
          }
        }
      }

      // Fall back to idle if no stance images defined
      return toAvatarImage(closest ?? baseIdle);
    };

    const idleResult = toAvatarImage(baseIdle);

    return {
      idle: idleResult,
      support: findClosestImage(0),
      defensive: findClosestImage(1),
      utility: findClosestImage(2),
      aggressive: findClosestImage(3),
      offensive: findClosestImage(4),
      hit: baseHit ? toAvatarImage(baseHit) : idleResult,
    };
  }, [buffs]);

  // Entry animation: slide in horizontally from the screen edge. The slot key
  // is the entry index, which is stable for the life of the combat and lets
  // the random seed stay deterministic per slot (see useCombatEntry).
  // Declared before the early return so React's hook order is preserved when
  // the background image arrives after the first render.
  const entryMotion = useMemo(
    () =>
      characterEntryMotion({
        fromLeft: props.left,
        slotKey: `entity-${props.left ? 'left' : 'right'}-${props.entryIndex ?? 0}`,
        totalSlots: props.totalEntrySlots ?? 1,
      }),
    [props.left, props.entryIndex, props.totalEntrySlots],
  );

  if (!props.backgroundImage) {
    return null;
  }

  // Compose the data-driven big-creature shrink with the user-controlled zoom so the
  // player can scale the combat entities (e.g. zoom out for busy fights) on top of
  // whatever shrink an oversized enemy forced. The readout bars (buff/hp/stance) are
  // NOT scaled so they stay readable; instead they slide down to sit above the smaller
  // character whenever the effective scale is below the character's natural size.
  const effectiveScale = (props.visualScale ?? 1) * (props.combatZoom ?? 1);
  // The character must actually be scaled whenever the effective scale is not 1, in
  // either direction. Previously this only branched on `isShrunk`, which left the
  // zoom-in half of the slider (100%+) visually inert: the player could crank it up
  // but the character never grew. The bar-shifting logic below still keys off
  // `isShrunk` because only a shrink can push the character's head below the bar.
  const isShrunk = effectiveScale < 1;
  const isScaled = effectiveScale !== 1;
  const avatarHeightExpr = isMobileLayout ? 'min(36vh, 45vw)' : '27vw';
  // How far the character's head drops when the avatar is scaled down (bottom-anchored).
  // Characters that stay large (renderScale * effectiveScale >= 1, e.g. a capped enemy)
  // keep their head above the bar, so the bar does not move for them. The 0.5 factor
  // keeps the bar from sliding too far for small sprites that don't fill their box.
  const headDropFactor = Math.max(0, 1 - props.entity.renderScale * effectiveScale);
  const followShift =
    isShrunk && headDropFactor > 0
      ? `calc(${0.5 * headDropFactor} * ${avatarHeightExpr})`
      : undefined;
  const scaledVisualStyle: React.CSSProperties | undefined = isScaled
    ? {
        transform: `scale(${effectiveScale})`,
        transformOrigin: 'bottom center',
        pointerEvents: 'none',
        filter: props.entity.isBeastPuppet
          ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
          : undefined,
      }
    : {
        pointerEvents: 'none',
        filter: props.entity.isBeastPuppet
          ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
          : undefined,
      };
  const overheadTransform = isScaled
    ? `${followShift ? `translateY(${followShift}) ` : ''}scale(${effectiveScale})`
    : undefined;

  // Apply the avatar's spectral cast to its orbiting buff visuals too.
  const ghostly = props.entity.ghostly ?? (props.entity.isPartyMember ? 'blue' : undefined);
  const ghostEffect = ghostly && !vfxOff ? GHOSTLY_EFFECTS[ghostly] : undefined;
  const ghostlyBuffSx = ghostEffect
    ? { filter: ghostEffect.filter, opacity: ghostEffect.opacity }
    : undefined;

  // Ground/arc/halo buff visuals. Each placer's icons are absolutely positioned to
  // fill the sprite area, so for a party member they can be wrapped in one coincident
  // full-size box to receive the shared ghostly cast without shifting their layout.
  const groundArcHaloBuffs = vfxOff ? null : (
    <>
      <BuffGroundPlacer
        buffs={buffs.filter((e) => e.combatImage?.position === 'ground')}
        enemyBounds={props.enemyBounds}
        left={props.left}
      />
      <BuffArcPlacer
        buffs={buffs.filter((e) => e.combatImage?.position === 'arc')}
        enemyBounds={props.enemyBounds}
        left={props.left}
      />
      <BuffHaloPlacer
        buffs={buffs.filter((e) => e.combatImage?.position === 'halo')}
        enemyBounds={props.enemyBounds}
        left={props.left}
      />
    </>
  );

  return (
    <motion.div
      id="combatEntity"
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        willChange: 'transform, opacity',
        marginLeft: isMobileLayout ? 0 : 40,
        marginRight: isMobileLayout ? 0 : 40,
      }}
      initial={entryMotion.initial}
      animate={entryMotion.animate}
      transition={entryMotion.transition}
    >
      {!vfxOff && (
        <Box
          sx={{}}
          style={{
            transform: overheadTransform ? overheadTransform : undefined,
            transformOrigin: overheadTransform ? 'bottom center' : undefined,
          }}
        >
          <MemoBuffImages buffs={buffs} enemyBounds={props.enemyBounds} left={props.left} />
        </Box>
      )}
      <Box
        style={{
          ...(followShift ? { transform: `translateY(${followShift})` } : {}),
          marginBottom: props.compactSpacing ? '-160px' : undefined,
        }}
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 10
        }}>
        {/* No overhead bars: every entity's HP, buffs and stance are hoisted to the
            corner readout (root combatants and party members alike). These zero-size
            anchors keep floating damage/buff numbers pinned just above the head. */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: "96px"
          }}>
          <Box
            ref={buffRef}
            sx={{ position: 'absolute', top: 0, left: '50%', width: 0, height: 0 }}
          />
          <Box
            ref={hpRef}
            sx={{ position: 'absolute', bottom: 0, left: '50%', width: 0, height: 0 }}
          />
        </Box>
      </Box>
      <Box sx={{
        position: "relative"
      }}>
        {/* Character + its dependent combat visuals. Scaled as one unit so the
            character, companions, guardians, ground and arc all shrink together. */}
        <Box
          style={scaledVisualStyle}
          sx={{
            position: "relative",
            width: "100%"
          }}>
          <Box
            sx={{
              position: "absolute",
              top: "0",
              left: "0",
              width: "100%",
              height: "100%"
            }}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                height: "100%",
                transform: 'scale(1)',
                ...ghostlyBuffSx
              }}>
              {getCompanionBuffs()}
            </Box>
          </Box>

          <ExtraHealthOrbs
            orbs={
              variables
                ? healthOrbBuffs.map((e) => {
                    const ci = e.combatImage as HealthOrbCombatImage;
                    const max = evalExpNoFloor(ci.max, variables);
                    const segments = ci.segments.map((s) => ({
                      value: evalExpNoFloor(s.amount, variables),
                      colour: s.colour,
                      label: s.label,
                    }));
                    const vars: Record<string, number> = {};
                    if (ci.variables) {
                      for (const name in ci.variables) {
                        vars[name] = evalExpNoFloor(ci.variables[name], variables);
                      }
                    }
                    return {
                      key: e.uniqueId ?? e.name,
                      max,
                      segments,
                      colour: ci.colour ?? '#8B0000',
                      tooltip: ci.tooltip,
                      vars,
                    };
                  })
                : []
            }
            left={props.left}
          />

          <MemoAvatarComponent
            stanceTechniques={
              props.entity.entityType === 'Player' || props.entity.isCharacter
                ? props.entity.stance.techniques
                : undefined
            }
            key={`${props.left}:${props.dead}`}
            phase={props.currentPhase}
            source={getSourceBounds}
            target={getTargetBounds}
            idleImage={transformedImages?.idle ?? idleImage}
            supportImage={transformedImages?.support ?? props.entity.supportImage ?? idleImage}
            defensiveImage={
              transformedImages?.defensive ?? props.entity.defensiveImage ?? idleImage
            }
            utilityImage={transformedImages?.utility ?? props.entity.utilityImage ?? idleImage}
            aggressiveImage={
              transformedImages?.aggressive ?? props.entity.aggressiveImage ?? idleImage
            }
            offensiveImage={
              transformedImages?.offensive ?? props.entity.offensiveImage ?? idleImage
            }
            hitImage={transformedImages?.hit ?? props.entity.hitImage ?? idleImage}
            disableBreathing={props.entity.disableBreathing}
            dead={props.dead}
            spriteRef={spriteRef}
            left={props.left}
            spawnRoar={props.entity.spawnRoar}
            overlayBuffs={[
              ...buffs.filter((e) => e.combatImage?.position === 'overlay' && !e.combatImage.onOpponent),
              ...(props.dead ? [] : (props.incomingOverlays ?? [])),
            ]}
            foregroundBuffs={buffs.filter((e) => e.combatImage?.position === 'foreground')}
            backgroundBuffs={buffs.filter((e) => e.combatImage?.position === 'background')}
            avatarEffectBuffs={buffs.filter((e) => e.combatImage?.position === 'avatarEffect')}
            dropletCount={props.entity.stats.qiDroplets ?? 0}
            formationBuffs={buffs.filter((e) => e.combatImage?.position === 'formation')}
            alternateAnimationBase={
              props.entity.isPartyMember
                ? [
                    props.left ? 'player' : 'enemy',
                    'party',
                    String(props.entity.partyMemberIndex ?? 0),
                  ]
                : undefined
            }
            backgroundImage={props.backgroundImage}
            baseStandImage={baseStandImage}
            visualScale={effectiveScale}
            ghostly={ghostly}
            isAdditional={props.entity.isPartyMember}
          />
          <Box
            id="buffs"
            sx={{
              position: "absolute",
              top: "0",
              left: "0",
              width: "100%",
              height: "100%",
              overflow: 'visible',
              pointerEvents: 'none'
            }}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                height: "100%",
                transform: 'scale(1)',
                overflow: 'visible',
                ...ghostlyBuffSx
              }}>
              {getGuardianBuffs()}
              {!vfxOff && buffs.map((buff, index) => {
                const image = getBuffCombatImage(buff);
                return image?.position === 'shield' ? (
                  <BuffShield key={buff.uniqueId ?? `${buff.name}:${index}`} image={image} stacks={buff.stacks} left={props.left} />
                ) : null;
              })}
            </Box>
          </Box>
          {ghostlyBuffSx ? (
            <Box
              style={{
                ...ghostlyBuffSx,
              }}
              sx={{
                position: "absolute",
                top: "0",
                left: "0",
                width: "100%",
                height: "100%",
                pointerEvents: 'none'
              }}>
              {groundArcHaloBuffs}
            </Box>
          ) : (
            groundArcHaloBuffs
          )}
        </Box>
        {/* Party members (lifeforms) are kept out of the scaled group so their readout
            bars stay full-size; each scales itself via the visualScale prop instead. */}
        {/* Render party members before artefacts */}
        {!props.entity.isPartyMember &&
          props.entity.party?.map((partyMember, i) => {
            const totalSlots = (props.entity.party?.length ?? 0) + props.entity.artefacts.length;
            return (
              <PartyMemberComponent
                key={`party-${i}`}
                visualScale={effectiveScale}
                partyMember={partyMember}
                index={i}
                totalSlots={totalSlots}
                left={props.left}
                enemyBounds={props.enemyBounds}
                backgroundImage={props.backgroundImage}
                roundState={props.partyRoundState ? props.partyRoundState[i] : undefined}
                opponent={props.opponent}
                entryIndex={props.partyEntryIndices?.[i] ?? 0}
                totalEntrySlots={props.totalEntrySlots}
              />
            );
          })}
        {props.entity.artefacts.map((e, i) => {
          const partyMemberCount = props.entity.party?.length ?? 0;
          const totalSlots = partyMemberCount + props.entity.artefacts.length;
          return (
            <MemoArtefactComponent
              key={i}
              artefact={e}
              entity={entityRef}
              i={i}
              numArtefacts={props.entity.artefacts.length}
              partyMemberOffset={partyMemberCount}
              totalSlots={totalSlots}
              roundState={props.artefactRoundState ? props.artefactRoundState[i] : undefined}
              enemyBounds={props.enemyBounds}
              left={props.left}
              visualScale={effectiveScale}
            />
          );
        })}
        {(isDebug || isDebugOverride) && !keyState.keyDown.Alt && !hideUI && (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 2
                  }}>
                  {Object.entries(getVariablesFromEntity(props.entity).asRecord())
                    .sort((a, b) => a[0].localeCompare(b[0]))
                    .map(([key, value]) => (
                      <Box key={key} sx={{
                        display: "flex"
                      }}>
                        <b>{key}:</b> <Box>{value}</Box>
                      </Box>
                    ))}
                </Box>
              </GameTooltipBox>
            )}
          >
            <InfoRounded
              sx={{ position: 'absolute', bottom: '0', right: '0', color: 'gold', zIndex: 100 }}
              onClick={() => console.log(getVariablesFromEntity(props.entity).asRecord())}
            />
          </GameTooltip>
        )}
      </Box>
    </motion.div>
  );
};

// Cheap render-equality hash for an entity: the cached combat hash (covers stats,
// buffs, artefacts) folded with each party member's hash. calculateCombatEntityHash
// deliberately omits entity.party (party members do not affect the entity's own
// stats), so party members are aggregated here; without that, a party member's
// changes would never re-render the parent. Far cheaper than a deep isEqual walk of
// a 60+ buff entity, and usually O(1) because the hash is cached on the entity.
function entityRenderHash(entity: CombatEntity): string {
  let hash = calculateCombatEntityHash(entity) + '|' + (entity.ghostly ?? '');
  if (entity.party) {
    for (const member of entity.party) {
      hash += '|' + calculateCombatEntityHash(member) + '|' + (member.ghostly ?? '');
    }
  }
  return hash;
}

function CombatEntityComponentComparer(
  prevState: CombatEntityComponentProps,
  nextState: CombatEntityComponentProps,
): boolean {
  if (!isEqual(prevState.incomingOverlays, nextState.incomingOverlays)) return false;
  if (entityRenderHash(prevState.entity) !== entityRenderHash(nextState.entity)) {
    return false;
  }

  if (!isEqual(prevState.roundTechniques, nextState.roundTechniques)) {
    return false;
  }

  if (!isEqual(prevState.usedTechniques, nextState.usedTechniques)) {
    return false;
  }

  if (!isEqual(prevState.artefactRoundState, nextState.artefactRoundState)) {
    return false;
  }

  if (!isEqual(prevState.partyRoundState, nextState.partyRoundState)) {
    return false;
  }

  if (prevState.phaseCount !== nextState.phaseCount) {
    return false;
  }

  if (prevState.currentPhase !== nextState.currentPhase) {
    return false;
  }

  if (prevState.dead !== nextState.dead) {
    return false;
  }

  if (prevState.left !== nextState.left) {
    return false;
  }

  if (prevState.backgroundImage !== nextState.backgroundImage) {
    return false;
  }

  if (!isEqual(prevState.autoUseItems, nextState.autoUseItems)) {
    return false;
  }

  if (prevState.consumedPills !== nextState.consumedPills) {
    return false;
  }

  if (prevState.pillsPerRound !== nextState.pillsPerRound) {
    return false;
  }

  if (prevState.roundNum !== nextState.roundNum) {
    return false;
  }

  if (prevState.visualScale !== nextState.visualScale) {
    return false;
  }

  if (prevState.combatZoom !== nextState.combatZoom) {
    return false;
  }

  if (prevState.entryIndex !== nextState.entryIndex) {
    return false;
  }

  if (prevState.totalEntrySlots !== nextState.totalEntrySlots) {
    return false;
  }

  return true;
}
export const MemoCombatEntityComponent = React.memo(
  CombatEntityComponent,
  CombatEntityComponentComparer,
);

interface PartyMemberComponentProps {
  partyMember: CombatEntity;
  index: number;
  totalSlots: number;
  left: boolean;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  backgroundImage: string;
  roundState: EntityRoundState | undefined;
  opponent: React.MutableRefObject<CombatEntity>;
  visualScale?: number;
  entryIndex?: number;
  totalEntrySlots?: number;
}

export function PartyMemberComponent(props: PartyMemberComponentProps): React.ReactElement {
  const partyMemberBounds = React.useRef<RenderBounds>({
    hp: undefined,
    buff: undefined,
    technique: undefined,
  });

  const isDead = props.partyMember.stats.hp <= 0;

  return (
    <Box
      style={{
        opacity: isDead ? 0 : 1,
        pointerEvents: isDead ? 'none' : 'auto',
        left: props.left
          ? `calc(-3vw + ${props.index}.5*${30 / props.totalSlots}vw + ${props.index % 3}*1.5vw)`
          : undefined,
        right: props.left
          ? undefined
          : `calc(-3vw + ${props.index}.5*${30 / props.totalSlots}vw + ${props.index % 3}*1.5vw)`,
      }}
      sx={{
        position: "absolute",
        bottom: `calc(-3vw)`,
        transformOrigin: 'bottom center',
        transition: 'opacity 1s ease-out'
      }}>
      <MemoCombatEntityComponent
        left={props.left}
        entity={props.partyMember}
        dead={isDead}
        opponent={props.opponent}
        boundsRef={partyMemberBounds}
        roundTechniques={props.roundState?.techniques}
        usedTechniques={props.roundState?.used}
        artefactRoundState={undefined}
        partyRoundState={undefined}
        enemyBounds={props.enemyBounds}
        backgroundImage={props.backgroundImage}
        compactSpacing={true}
        visualScale={props.visualScale}
        entryIndex={props.entryIndex}
        totalEntrySlots={props.totalEntrySlots}
      />
    </Box>
  );
}
