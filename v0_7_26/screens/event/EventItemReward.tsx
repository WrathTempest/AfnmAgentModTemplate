import { FlyingItem, type FlyingItemDesc } from './FlyingItem';
import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Favorite } from '@mui/icons-material';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { SpiritStoneTooltip } from '../../components/tooltip/SpiritStoneTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { getFullItem } from '../../util/getFullItem';
import { getNumericReward } from '../../util/getNumericReward';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import useEventData from './useEventData';
import { ItemShineGlow } from './ItemShineGlow';
import { SpiritStonePile } from './SpiritStonePile';
import { registerSpiritStonePile, PileTextureKind } from './spiritStoneRenderer';
import { rarityToColour } from '../../types/rarity';
import { locations } from '../../data/locations/locations';
import { characterMap } from '../../data/characters/characters';
import type { ItemDesc } from '../../types/item';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { t } from '../../util/translation';
import { isEventAtEnd } from './isEventAtEnd';

const ITEM_SIZE_PX = 100;
const GLOW_PAD_PX = 55;
const TARGET_X = 60;
const TARGET_BOTTOM_OFFSET = 60;
const MIN_FLY_MS = 220;
const MAX_EXTRA_MS = 320;

const PILE_TOP_PCT = 0.38;
const PILE_SHINE_SIZE = 240;
const PILE_STONE_SIZE = 70;
const PILE_RADIUS = 70;
const PILE_BURST_RADIUS = 240;
const PILE_FLY_MS = 850;
const MAX_PILE_STONES = 120;

const STONE_GLOW =
  'drop-shadow(0 0 6px rgba(255,220,110,0.9)) drop-shadow(0 0 14px rgba(255,220,110,0.7)) drop-shadow(0 0 26px rgba(80,170,255,0.6))';
const FAVOUR_GLOW =
  'drop-shadow(0 0 6px rgba(255,210,120,0.95)) drop-shadow(0 0 16px rgba(255,180,80,0.8)) drop-shadow(0 0 28px rgba(255,90,60,0.55))';
const QI_GLOW =
  'drop-shadow(0 0 8px rgba(255,210,90,0.9)) drop-shadow(0 0 18px rgba(255,170,50,0.7)) drop-shadow(0 0 32px rgba(255,140,30,0.45))';
const STONE_RARITY: [number, number, number] = [0.43, 0.72, 1.0];
const FAVOUR_RARITY: [number, number, number] = [1.0, 0.45, 0.25];
const QI_RARITY: [number, number, number] = [1.0, 0.75, 0.3];
const QI_STONE_SIZE = 60;
const QI_RADIUS = 80;

const AVATAR_SIZE_PX = 110;
const REPUTATION_GLOW = '0 0 12px 4px rgba(120,255,140,0.65), 0 0 28px 10px rgba(255,220,120,0.45)';
const APPROVAL_POSITIVE_GLOW =
  '0 0 12px 4px rgba(255,130,170,0.7), 0 0 28px 10px rgba(255,220,140,0.4)';
const APPROVAL_NEGATIVE_GLOW =
  '0 0 12px 4px rgba(160,160,170,0.65), 0 0 28px 10px rgba(80,80,90,0.4)';

interface RewardSet {
  key: number;
  items: ItemDesc[];
  isRemove: boolean;
  learnedRecipe?: string;
}

const CRUMBLE_MS = 900;

interface CrumblingItemDesc {
  id: string;
  itemDesc: ItemDesc;
  startX: number;
  startY: number;
  drift: number;
}

interface CrumblingItemProps {
  desc: CrumblingItemDesc;
  onDone: () => void;
}

const CrumblingItem: React.FC<CrumblingItemProps> = ({ desc, onDone }) => {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const tm = setTimeout(() => doneRef.current(), CRUMBLE_MS + 60);
    return () => clearTimeout(tm);
  }, []);

  const item = getFullItem(desc.itemDesc);
  const half = ITEM_SIZE_PX / 2;

  const motes = React.useMemo(
    () =>
      Array.from({ length: 9 }).map(() => ({
        dx: (Math.random() - 0.5) * ITEM_SIZE_PX * 0.9,
        dy: ITEM_SIZE_PX * (0.3 + Math.random() * 0.7),
        size: 4 + Math.random() * 6,
        delay: Math.random() * 0.18,
      })),
    [],
  );

  // Per-item geometry (spawn position, crumble drift, per-mote scatter) varies
  // every time an item reward crumbles. It is fed through inline `style` and CSS
  // variables so the keyframes stay static; otherwise each crumble would mint
  // fresh, never-evicted emotion classes/keyframes that accumulate over a
  // reward-heavy session.
  type StyleWithVars = React.CSSProperties & Record<`--${string}`, string | number>;
  const driftStyle: StyleWithVars = { '--crumble-drift': `${desc.drift}px` };

  return (
    <Box
      style={{
        width: `${ITEM_SIZE_PX}px`,
        height: `${ITEM_SIZE_PX}px`,
        transform: `translate(${desc.startX - half}px, ${desc.startY - half}px)`,
      }}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 1199,
      }}
    >
      <Box
        component="img"
        src={item.icon}
        alt=""
        style={{
          animation: `crumbleFade ${CRUMBLE_MS}ms ease-in forwards`,
          ...driftStyle,
        }}
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          '@keyframes crumbleFade': {
            '0%': {
              opacity: 1,
              filter: 'brightness(1) blur(0px) saturate(1)',
              transform: 'translate(0, 0) scale(1)',
            },
            '35%': {
              opacity: 0.85,
              filter: 'brightness(0.75) blur(1px) saturate(0.7)',
              transform: 'translate(calc(var(--crumble-drift) * 0.3), 6px) scale(0.96)',
            },
            '100%': {
              opacity: 0,
              filter: 'brightness(0.35) blur(5px) saturate(0.3)',
              transform: 'translate(var(--crumble-drift), 40px) scale(0.72)',
            },
          },
        }}
      />
      {motes.map((m, i) => {
        const moteStyle: StyleWithVars = {
          width: `${m.size}px`,
          height: `${m.size}px`,
          marginLeft: `-${m.size / 2}px`,
          marginTop: `-${m.size / 2}px`,
          animationDelay: `${m.delay}s`,
          '--mote-dx': `${m.dx}px`,
          '--mote-dy': `${m.dy}px`,
        };
        return (
          <Box
            key={i}
            style={{
              animation: `dustMote ${CRUMBLE_MS}ms ease-in forwards`,
              ...moteStyle,
            }}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '55%',
              borderRadius: '50%',
              background: 'rgba(150, 130, 100, 0.85)',
              boxShadow: '0 0 4px rgba(110, 90, 70, 0.6)',
              opacity: 0,
              '@keyframes dustMote': {
                '0%': {
                  opacity: 0,
                  transform: 'translate(0, 0) scale(0.4)',
                },
                '20%': {
                  opacity: 0.9,
                  transform:
                    'translate(calc(var(--mote-dx) * 0.2), calc(var(--mote-dy) * 0.1)) scale(1)',
                },
                '100%': {
                  opacity: 0,
                  transform: 'translate(var(--mote-dx), var(--mote-dy)) scale(0.6)',
                },
              },
            }}
          />
        );
      })}
    </Box>
  );
};

interface PileSet {
  key: number;
  count: number;
  isRemove: boolean;
}

interface FlyingPileDesc {
  id: string;
  count: number;
  pileCenter: [number, number];
  target: [number, number];
  textureKind: PileTextureKind;
  glowFilter: string;
  rarityColor: [number, number, number];
  stoneSize: number;
  pileRadius: number;
  crumble: boolean;
}

interface FlyingPileProps {
  desc: FlyingPileDesc;
  onDone: () => void;
}

const FlyingPile: React.FC<FlyingPileProps> = ({ desc, onDone }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const dx = desc.target[0] - desc.pileCenter[0];
  const dy = desc.target[1] - desc.pileCenter[1];
  const distance = Math.hypot(dx, dy);
  // Match the maximum bezier offsets in the pile shader and leave room for the
  // pile spread and rotated stone images around both ends of the path.
  const marginX = Math.abs(dy) * 0.22 + desc.pileRadius + desc.stoneSize;
  const marginY = Math.abs(dx) * 0.22 + distance * 0.07 + desc.pileRadius + desc.stoneSize;
  const canvasLeft = Math.min(desc.pileCenter[0], desc.target[0]) - marginX;
  const canvasTop = Math.min(desc.pileCenter[1], desc.target[1]) - marginY;
  const canvasWidth = Math.abs(dx) + marginX * 2;
  const canvasHeight = Math.abs(dy) + marginY * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const reg = registerSpiritStonePile(canvas, {
      width: Math.round(canvasWidth * dpr),
      height: Math.round(canvasHeight * dpr),
      count: desc.count,
      flyT: 0,
      pileCenter: [(desc.pileCenter[0] - canvasLeft) * dpr, (desc.pileCenter[1] - canvasTop) * dpr],
      target: [(desc.target[0] - canvasLeft) * dpr, (desc.target[1] - canvasTop) * dpr],
      stoneSize: desc.stoneSize * dpr,
      pileRadius: desc.pileRadius * dpr,
      burstRadius: PILE_BURST_RADIUS * dpr,
      rarityColor: desc.rarityColor,
      textureKind: desc.textureKind,
      crumble: desc.crumble,
    });
    if (!reg) {
      doneRef.current();
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - t0) / PILE_FLY_MS, 1);
      reg.update({ flyT: t });
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        reg.dispose();
        doneRef.current();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      reg.dispose();
    };
  }, [desc]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: canvasTop,
        left: canvasLeft,
        width: canvasWidth,
        height: canvasHeight,
        pointerEvents: 'none',
        zIndex: 1198,
        filter: desc.glowFilter,
      }}
    />
  );
};

type AvatarKind = 'reputation' | 'approval';

interface AvatarReward {
  key: number;
  kind: AvatarKind;
  image: string;
  label: string;
  amount: number;
  boxShadow: string;
}

interface FlyingAvatarDesc {
  id: string;
  image: string;
  amount: number;
  kind: AvatarKind;
  boxShadow: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  controlX: number;
  controlY: number;
  duration: number;
  rotation: number;
}

interface AvatarVisualProps {
  image: string;
  amount: number;
  kind: AvatarKind;
  boxShadow: string;
  size: number;
}

const AvatarVisual: React.FC<AvatarVisualProps> = ({ image, amount, kind, boxShadow, size }) => {
  const positive = amount >= 0;
  const badgeColor = positive ? '#3aa84a' : '#c84040';
  const sign = positive ? '+' : '';
  return (
    <Box
      sx={{ position: 'relative' }}
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          border: '3px solid rgba(255, 220, 140, 0.85)',
          background: '#1a1a20',
        }}
        style={{
          boxShadow: boxShadow,
        }}
      >
        <Box
          component="img"
          src={image}
          alt=""
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </Box>
      {kind === 'approval' && (
        <Favorite
          sx={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.7))',
          }}
          style={{
            color: positive ? '#ff4d6d' : '#888',
            fontSize: `${size * 0.3}px`,
          }}
        />
      )}
      <Box
        sx={{
          position: 'absolute',
          bottom: '-4px',
          right: '-4px',
          px: '6px',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          border: '2px solid rgba(0,0,0,0.5)',
          boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
        }}
        style={{
          minWidth: `${size * 0.34}px`,
          height: `${size * 0.3}px`,
          borderRadius: `${size * 0.18}px`,
          background: badgeColor,
          fontSize: `${size * 0.2}px`,
        }}
      >
        {sign}
        {amount}
      </Box>
    </Box>
  );
};

interface FlyingAvatarProps {
  desc: FlyingAvatarDesc;
  onDone: () => void;
}

const FlyingAvatar: React.FC<FlyingAvatarProps> = ({ desc, onDone }) => {
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const half = AVATAR_SIZE_PX / 2;

    const tick = (now: number) => {
      const t = Math.min((now - t0) / desc.duration, 1);
      const e = Math.pow(t, 1.9);
      const inv = 1 - e;
      const x = inv * inv * desc.startX + 2 * inv * e * desc.controlX + e * e * desc.targetX;
      const y = inv * inv * desc.startY + 2 * inv * e * desc.controlY + e * e * desc.targetY;
      const scale = 1 - e * 0.8;
      const opacity = t < 0.85 ? 1 : Math.max(0, 1 - (t - 0.85) / 0.15);
      const rot = e * desc.rotation;
      const el = ref.current;
      if (el) {
        el.style.transform = `translate(${x - half}px, ${y - half}px) scale(${scale}) rotate(${rot}deg)`;
        el.style.opacity = String(opacity);
      }
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        doneRef.current();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [desc]);

  const half = AVATAR_SIZE_PX / 2;
  return (
    <Box
      ref={ref}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
        zIndex: 1199,
      }}
      style={{
        width: `${AVATAR_SIZE_PX}px`,
        height: `${AVATAR_SIZE_PX}px`,
        transform: `translate(${desc.startX - half}px, ${desc.startY - half}px)`,
      }}
    >
      <AvatarVisual
        image={desc.image}
        amount={desc.amount}
        kind={desc.kind}
        boxShadow={desc.boxShadow}
        size={AVATAR_SIZE_PX}
      />
    </Box>
  );
};

function computeAvatarReward(
  stepKey: number,
  latest:
    | {
        reputation?: { name: string; amount: number };
        approval?: { character: string; amount: number };
      }
    | undefined,
): AvatarReward | null {
  if (latest?.reputation) {
    const loc = locations.find((l) => l.reputationName === latest.reputation!.name);
    if (loc) {
      return {
        key: stepKey,
        kind: 'reputation',
        image: loc.icon,
        label: latest.reputation.name,
        amount: latest.reputation.amount,
        boxShadow: REPUTATION_GLOW,
      };
    }
  }
  if (latest?.approval) {
    const char = characterMap[latest.approval.character];
    if (char) {
      return {
        key: stepKey,
        kind: 'approval',
        image: char.portrait,
        label: char.name,
        amount: latest.approval.amount,
        boxShadow: latest.approval.amount >= 0 ? APPROVAL_POSITIVE_GLOW : APPROVAL_NEGATIVE_GLOW,
      };
    }
  }
  return null;
}

const EventItemReward: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { eventData, player, currentStep } = useEventData();
  const textHistory = eventData.textHistory;
  const stepKey = textHistory.length;
  const latest = textHistory[textHistory.length - 1];
  // A `choice` step does not push a textHistory entry, so by itself it would
  // leave the previously-shown rewards parked at top:38%, exactly where the
  // top choice button sits. Bumping the change-detection key by 0.5 for
  // choice steps triggers the fly-away animation, and the new `next` is
  // suppressed so the stale `latest` (the prior addMultipleItem entry) is
  // not re-shown. The 0.5 offset keeps effective keys unique across the
  // stepKey/isChoiceStep combination (stepKey=N+isChoiceStep=false and
  // stepKey=N+isChoiceStep=true must not collide).
  const isChoiceStep = currentStep?.kind === 'choice';
  // When the event is fully consumed, the player sees a final reward text
  // and presses Return to close the screen. With no follow-up step there is
  // no key change to drive the fly-away animation, so the last reward pile
  // would just sit at the centre of the screen until the user closes the
  // event. Schedule a one-shot bump to `autoFlyNonce` a moment after atEnd
  // becomes true; the bump forces the same key-change path used by choice
  // steps (animate the prev ref, suppress the next so displayed is cleared)
  // and gives the player a moment to read the reward amount before it
  // rushes off to the bottom-left inventory anchor.
  const atEnd = isEventAtEnd(eventData.eventStepStack ?? [], eventData.indexStack ?? []);
  const [autoFlyNonce, setAutoFlyNonce] = useState(0);
  const isAutoFlying = autoFlyNonce > 0;
  // The 0.25 offset is distinct from the 0.5 choice-step bump so a stepKey
  // can never collide between `textStep + autoFly`, `choice + autoFly`,
  // `textStep + noFly`, and `choice + noFly`.
  const effectiveStepKey = stepKey + (isChoiceStep ? 0.5 : 0) + (isAutoFlying ? 0.25 : 0);

  const [displayed, setDisplayed] = useState<RewardSet | null>(null);
  const [flying, setFlying] = useState<FlyingItemDesc[]>([]);
  const [crumbling, setCrumbling] = useState<CrumblingItemDesc[]>([]);
  const [displayedPile, setDisplayedPile] = useState<PileSet | null>(null);
  const [displayedFavourPile, setDisplayedFavourPile] = useState<PileSet | null>(null);
  const [displayedQiPile, setDisplayedQiPile] = useState<PileSet | null>(null);
  const [flyingPiles, setFlyingPiles] = useState<FlyingPileDesc[]>([]);
  const [displayedAvatar, setDisplayedAvatar] = useState<AvatarReward | null>(null);
  const [flyingAvatars, setFlyingAvatars] = useState<FlyingAvatarDesc[]>([]);
  const displayedRef = useRef<RewardSet | null>(null);
  const displayedPileRef = useRef<PileSet | null>(null);
  const displayedFavourPileRef = useRef<PileSet | null>(null);
  const displayedQiPileRef = useRef<PileSet | null>(null);
  const displayedAvatarRef = useRef<AvatarReward | null>(null);
  const itemRefsRef = useRef<Map<number, HTMLElement>>(new Map());
  const pileWrapperRef = useRef<HTMLElement | null>(null);
  const favourWrapperRef = useRef<HTMLElement | null>(null);
  const qiWrapperRef = useRef<HTMLElement | null>(null);
  const avatarWrapperRef = useRef<HTMLElement | null>(null);
  const flyCounterRef = useRef(0);

  useEffect(() => {
    if (!atEnd) return;
    if (autoFlyNonce > 0) return;
    // We check `latest` (the last textHistory entry) rather than the refs
    // because this effect runs BEFORE the main animation effect on the
    // same render pass, so the refs are still null at this point. `latest`
    // is captured directly from props/state and is the same source the
    // main effect uses to decide whether to populate displayedX.
    const hasLatest =
      latest !== undefined &&
      ((latest.items?.length ?? 0) > 0 ||
        latest.money !== undefined ||
        latest.favour !== undefined ||
        latest.qi !== undefined ||
        latest.reputation !== undefined ||
        latest.approval !== undefined);
    if (!hasLatest) return;
    const timer = setTimeout(() => {
      setAutoFlyNonce((n) => n + 1);
    }, 1500);
    return () => clearTimeout(timer);
  }, [atEnd, autoFlyNonce, latest]);

  const computePileCount = (money: number): number => {
    const expected = getNumericReward(500, player.realm, player.realmProgress);
    if (expected <= 0) return 1;
    const raw = Math.ceil(money / (expected * 0.2));
    return Math.max(1, Math.min(MAX_PILE_STONES, raw));
  };

  useEffect(() => {
    const prev = displayedRef.current;
    if (prev?.key === effectiveStepKey) return;

    if (prev) {
      const targetX = TARGET_X;
      const targetY = window.innerHeight - TARGET_BOTTOM_OFFSET;

      interface Capture {
        idx: number;
        startX: number;
        startY: number;
        dist: number;
      }
      const captures: Capture[] = [];
      for (let i = 0; i < prev.items.length; i++) {
        const el = itemRefsRef.current.get(i);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const startX = rect.left + rect.width / 2;
        const startY = rect.top + rect.height / 2;
        const dx = targetX - startX;
        const dy = targetY - startY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        captures.push({ idx: i, startX, startY, dist });
      }

      if (prev.isRemove) {
        const newCrumbling: CrumblingItemDesc[] = captures.map((c) => {
          flyCounterRef.current += 1;
          return {
            id: `crumble-${prev.key}-${c.idx}-${flyCounterRef.current}`,
            itemDesc: prev.items[c.idx],
            startX: c.startX,
            startY: c.startY,
            drift: (Math.random() - 0.5) * 20,
          };
        });
        if (newCrumbling.length > 0) {
          setCrumbling((f) => [...f, ...newCrumbling]);
        }
      } else {
        const minDist = captures.length ? Math.min(...captures.map((c) => c.dist)) : 0;
        const maxDist = captures.length ? Math.max(...captures.map((c) => c.dist)) : 1;
        const range = maxDist - minDist || 1;

        const newFlying: FlyingItemDesc[] = captures.map((c) => {
          const dx = targetX - c.startX;
          const dy = targetY - c.startY;
          const dist = c.dist;

          const r1 = Math.random();
          const r2 = Math.random();
          const side = c.idx % 2 === 0 ? 1 : -1;

          const perpX = -dy / dist;
          const perpY = dx / dist;
          const amplitude = (0.08 + r1 * 0.18) * dist * side;
          const midX = (c.startX + targetX) / 2;
          const midY = (c.startY + targetY) / 2;
          const controlX = midX + perpX * amplitude;
          const controlY = midY + perpY * amplitude - dist * (0.02 + r2 * 0.06);

          const normalized = (dist - minDist) / range;
          const duration = MIN_FLY_MS + normalized * MAX_EXTRA_MS + r1 * 80;
          const rotation = side * (20 + r2 * 50);

          flyCounterRef.current += 1;
          return {
            id: `fly-${prev.key}-${c.idx}-${flyCounterRef.current}`,
            itemDesc: prev.items[c.idx],
            startX: c.startX,
            startY: c.startY,
            targetX,
            targetY,
            controlX,
            controlY,
            duration,
            rotation,
          };
        });

        if (newFlying.length > 0) {
          setFlying((f) => [...f, ...newFlying]);
        }
      }
      itemRefsRef.current.clear();
    }

    const next: RewardSet | null =
      !isChoiceStep && !isAutoFlying && latest?.items?.length
        ? {
            key: effectiveStepKey,
            items: latest.items,
            isRemove: latest.isRemove ?? false,
            learnedRecipe: latest.recipe,
          }
        : null;
    displayedRef.current = next;
    setDisplayed(next);

    const prevPile = displayedPileRef.current;
    if (prevPile && prevPile.key !== effectiveStepKey) {
      const wrapper = pileWrapperRef.current;
      let centerX = window.innerWidth / 2;
      let centerY = window.innerHeight * PILE_TOP_PCT;
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
      }
      flyCounterRef.current += 1;
      setFlyingPiles((f) => [
        ...f,
        {
          id: `pile-${prevPile.key}-${flyCounterRef.current}`,
          count: prevPile.count,
          pileCenter: [centerX, centerY],
          target: [TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET],
          textureKind: 'spiritStone',
          glowFilter: STONE_GLOW,
          rarityColor: STONE_RARITY,
          stoneSize: PILE_STONE_SIZE,
          pileRadius: PILE_RADIUS,
          crumble: prevPile.isRemove,
        },
      ]);
    }

    const nextPile: PileSet | null =
      !isChoiceStep && !isAutoFlying && latest?.money
        ? {
            key: effectiveStepKey,
            count: computePileCount(Math.abs(latest.money)),
            isRemove: latest.money < 0,
          }
        : null;
    displayedPileRef.current = nextPile;
    setDisplayedPile(nextPile);

    // Sect favour pile (mirrors spirit stone pile)
    const prevFavour = displayedFavourPileRef.current;
    if (prevFavour && prevFavour.key !== effectiveStepKey) {
      const wrapper = favourWrapperRef.current;
      let centerX = window.innerWidth / 2;
      let centerY = window.innerHeight * PILE_TOP_PCT;
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
      }
      flyCounterRef.current += 1;
      setFlyingPiles((f) => [
        ...f,
        {
          id: `favour-${prevFavour.key}-${flyCounterRef.current}`,
          count: prevFavour.count,
          pileCenter: [centerX, centerY],
          target: [TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET],
          textureKind: 'sectFavour',
          glowFilter: FAVOUR_GLOW,
          rarityColor: FAVOUR_RARITY,
          stoneSize: PILE_STONE_SIZE,
          pileRadius: PILE_RADIUS,
          crumble: prevFavour.isRemove,
        },
      ]);
    }

    const nextFavour: PileSet | null =
      !isChoiceStep && !isAutoFlying && latest?.favour
        ? {
            key: effectiveStepKey,
            count: computePileCount(Math.abs(latest.favour)),
            isRemove: latest.favour < 0,
          }
        : null;
    displayedFavourPileRef.current = nextFavour;
    setDisplayedFavourPile(nextFavour);

    // Qi pile (mirrors spirit stones with qiOrb texture)
    const prevQi = displayedQiPileRef.current;
    if (prevQi && prevQi.key !== effectiveStepKey) {
      const wrapper = qiWrapperRef.current;
      let centerX = window.innerWidth / 2;
      let centerY = window.innerHeight * PILE_TOP_PCT;
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
      }
      flyCounterRef.current += 1;
      setFlyingPiles((f) => [
        ...f,
        {
          id: `qi-${prevQi.key}-${flyCounterRef.current}`,
          count: prevQi.count,
          pileCenter: [centerX, centerY],
          target: [TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET],
          textureKind: 'qiOrb',
          glowFilter: QI_GLOW,
          rarityColor: QI_RARITY,
          stoneSize: QI_STONE_SIZE,
          pileRadius: QI_RADIUS,
          crumble: prevQi.isRemove,
        },
      ]);
    }

    const nextQi: PileSet | null =
      !isChoiceStep && !isAutoFlying && latest?.qi
        ? {
            key: effectiveStepKey,
            count: computePileCount(Math.abs(latest.qi)),
            isRemove: latest.qi < 0,
          }
        : null;
    displayedQiPileRef.current = nextQi;
    setDisplayedQiPile(nextQi);

    // Avatar reward (reputation + character approval)
    const prevAvatar = displayedAvatarRef.current;
    if (prevAvatar && prevAvatar.key !== effectiveStepKey) {
      const wrapper = avatarWrapperRef.current;
      let centerX = window.innerWidth / 2;
      let centerY = window.innerHeight * PILE_TOP_PCT;
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
      }
      const targetX = TARGET_X;
      const targetY = window.innerHeight - TARGET_BOTTOM_OFFSET;
      const dx = targetX - centerX;
      const dy = targetY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const r1 = Math.random();
      const r2 = Math.random();
      const side = r1 < 0.5 ? 1 : -1;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const amplitude = (0.08 + r1 * 0.18) * dist * side;
      const controlX = (centerX + targetX) / 2 + perpX * amplitude;
      const controlY = (centerY + targetY) / 2 + perpY * amplitude - dist * (0.02 + r2 * 0.06);

      flyCounterRef.current += 1;
      setFlyingAvatars((f) => [
        ...f,
        {
          id: `avatar-${prevAvatar.key}-${flyCounterRef.current}`,
          image: prevAvatar.image,
          amount: prevAvatar.amount,
          kind: prevAvatar.kind,
          boxShadow: prevAvatar.boxShadow,
          startX: centerX,
          startY: centerY,
          targetX,
          targetY,
          controlX,
          controlY,
          duration: MIN_FLY_MS + MAX_EXTRA_MS * 0.5 + r1 * 80,
          rotation: side * (20 + r2 * 50),
        },
      ]);
    }

    const nextAvatar =
      !isChoiceStep && !isAutoFlying ? computeAvatarReward(effectiveStepKey, latest) : null;
    displayedAvatarRef.current = nextAvatar;
    setDisplayedAvatar(nextAvatar);
  }, [effectiveStepKey, latest, isChoiceStep, isAutoFlying]);

  // Share entity builds across payout renders and other screens (issue #11200).
  // The getters also observe non-Redux dependency changes between renders.
  const combatEntity = getPlayerCombatEntity();
  const craftingEntity = getPlayerCraftingEntity();

  const renderDisplayedItems = (items: ItemDesc[]) =>
    items.map((desc, i) => {
      const item = getFullItem(desc);
      const setRef = (el: HTMLElement | null) => {
        if (el) itemRefsRef.current.set(i, el);
        else itemRefsRef.current.delete(i);
      };
      return (
        <Box
          key={i}
          ref={setRef}
          sx={{
            display: 'inline-block',
            position: 'relative',
          }}
          style={{
            width: `${ITEM_SIZE_PX}px`,
            height: `${ITEM_SIZE_PX}px`,
          }}
        >
          <ItemShineGlow
            itemSize={ITEM_SIZE_PX}
            padding={GLOW_PAD_PX}
            rarityColor={rarityToColour[item.rarity]}
          />
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={item}
                equipped={undefined}
                entity={combatEntity}
                craftingEntity={craftingEntity}
                player={player}
              />
            )}
          >
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <ItemComponent item={item} equipped={false} size={`${ITEM_SIZE_PX}px`} hideKnown={displayed?.learnedRecipe === item.name} />
            </Box>
          </GameTooltip>
        </Box>
      );
    });

  return (
    <>
      {displayed && (
        <Box
          sx={{
            position: 'fixed',
            top: '38%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Box
            key={displayed.key}
            sx={{
              position: 'relative',
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              justifyContent: 'center',
              maxWidth: '70vw',
              pointerEvents: 'all',
              animation: 'rewardPopIn 0.45s ease-out',
              '@keyframes rewardPopIn': {
                '0%': { opacity: 0, transform: 'scale(0.5)' },
                '70%': { transform: 'scale(1.1)' },
                '100%': { opacity: 1, transform: 'scale(1)' },
              },
            }}
          >
            {renderDisplayedItems(displayed.items)}
          </Box>
        </Box>
      )}
      {flying.map((desc) => (
        <FlyingItem
          key={desc.id}
          desc={desc}
          onDone={() => setFlying((prev) => prev.filter((d) => d.id !== desc.id))}
        />
      ))}
      {crumbling.map((desc) => (
        <CrumblingItem
          key={desc.id}
          desc={desc}
          onDone={() => setCrumbling((prev) => prev.filter((d) => d.id !== desc.id))}
        />
      ))}
      {displayedPile && (
        <>
          <SpiritStonePile
            key={`pile-static-${displayedPile.key}`}
            count={displayedPile.count}
            flyT={0}
            pileCenter={[window.innerWidth / 2, window.innerHeight * PILE_TOP_PCT]}
            target={[TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET]}
            stoneSize={PILE_STONE_SIZE}
            pileRadius={PILE_RADIUS}
            burstRadius={PILE_BURST_RADIUS}
            textureKind="spiritStone"
            rarityColor={STONE_RARITY}
            glowFilter={STONE_GLOW}
          />
          <Box
            sx={{
              position: 'fixed',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1200,
              pointerEvents: 'none',
            }}
            style={{
              top: `${PILE_TOP_PCT * 100}%`,
            }}
          >
            <GameTooltip provider={() => <SpiritStoneTooltip />}>
              <Box
                ref={(el: HTMLElement | null) => {
                  pileWrapperRef.current = el;
                }}
                sx={{
                  pointerEvents: 'all',
                }}
                style={{
                  width: `${PILE_SHINE_SIZE}px`,
                  height: `${PILE_SHINE_SIZE}px`,
                }}
              />
            </GameTooltip>
          </Box>
        </>
      )}
      {displayedFavourPile && (
        <>
          <SpiritStonePile
            key={`favour-static-${displayedFavourPile.key}`}
            count={displayedFavourPile.count}
            flyT={0}
            pileCenter={[window.innerWidth / 2, window.innerHeight * PILE_TOP_PCT]}
            target={[TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET]}
            stoneSize={PILE_STONE_SIZE}
            pileRadius={PILE_RADIUS}
            burstRadius={PILE_BURST_RADIUS}
            textureKind="sectFavour"
            rarityColor={FAVOUR_RARITY}
            glowFilter={FAVOUR_GLOW}
          />
          <Box
            sx={{
              position: 'fixed',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1200,
              pointerEvents: 'none',
            }}
            style={{
              top: `${PILE_TOP_PCT * 100}%`,
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: "200%",
                      fontWeight: 700
                    }}>
                    {t('Sect Favour')}
                  </Typography>
                  <TooltipLine>
                    {t(
                      "Your approval with the Nine Mountain Sect. Used as a way to control distribution of the sect's resources to only those who serve its interests.",
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                ref={(el: HTMLElement | null) => {
                  favourWrapperRef.current = el;
                }}
                sx={{
                  pointerEvents: 'all',
                }}
                style={{
                  width: `${PILE_SHINE_SIZE}px`,
                  height: `${PILE_SHINE_SIZE}px`,
                }}
              />
            </GameTooltip>
          </Box>
        </>
      )}
      {displayedQiPile && (
        <>
          <SpiritStonePile
            key={`qi-static-${displayedQiPile.key}`}
            count={displayedQiPile.count}
            flyT={0}
            pileCenter={[window.innerWidth / 2, window.innerHeight * PILE_TOP_PCT]}
            target={[TARGET_X, window.innerHeight - TARGET_BOTTOM_OFFSET]}
            stoneSize={QI_STONE_SIZE}
            pileRadius={QI_RADIUS}
            burstRadius={PILE_BURST_RADIUS}
            textureKind="qiOrb"
            rarityColor={QI_RARITY}
            glowFilter={QI_GLOW}
          />
          <Box
            sx={{
              position: 'fixed',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1200,
              pointerEvents: 'none',
            }}
            style={{
              top: `${PILE_TOP_PCT * 100}%`,
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: "200%",
                      fontWeight: 700
                    }}>
                    {t('Qi', undefined, 'qi')}
                  </Typography>
                  <TooltipLine>
                    {t('Raw spiritual energy absorbed into your cultivation reserves.')}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                ref={(el: HTMLElement | null) => {
                  qiWrapperRef.current = el;
                }}
                sx={{
                  pointerEvents: 'all',
                }}
                style={{
                  width: `${PILE_SHINE_SIZE}px`,
                  height: `${PILE_SHINE_SIZE}px`,
                }}
              />
            </GameTooltip>
          </Box>
        </>
      )}
      {flyingPiles.map((desc) => (
        <FlyingPile
          key={desc.id}
          desc={desc}
          onDone={() => setFlyingPiles((prev) => prev.filter((d) => d.id !== desc.id))}
        />
      ))}
      {displayedAvatar && (
        <Box
          sx={{
            position: 'fixed',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1200,
            pointerEvents: 'none',
          }}
          style={{
            top: `${PILE_TOP_PCT * 100}%`,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: "180%",
                    fontWeight: 700
                  }}>
                  {t(displayedAvatar.label)}
                </Typography>
                <TooltipLine>
                  {displayedAvatar.kind === 'reputation'
                    ? t('Reputation change.')
                    : t('Approval change.')}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              ref={(el: HTMLElement | null) => {
                avatarWrapperRef.current = el;
              }}
              key={displayedAvatar.key}
              sx={{
                pointerEvents: 'all',
                animation: 'avatarPopIn 0.45s ease-out',
                '@keyframes avatarPopIn': {
                  '0%': { opacity: 0, transform: 'scale(0.5)' },
                  '70%': { transform: 'scale(1.1)' },
                  '100%': { opacity: 1, transform: 'scale(1)' },
                },
              }}
              style={{
                width: `${AVATAR_SIZE_PX}px`,
                height: `${AVATAR_SIZE_PX}px`,
              }}
            >
              <AvatarVisual
                image={displayedAvatar.image}
                amount={displayedAvatar.amount}
                kind={displayedAvatar.kind}
                boxShadow={displayedAvatar.boxShadow}
                size={AVATAR_SIZE_PX}
              />
            </Box>
          </GameTooltip>
        </Box>
      )}
      {flyingAvatars.map((desc) => (
        <FlyingAvatar
          key={desc.id}
          desc={desc}
          onDone={() => setFlyingAvatars((prev) => prev.filter((d) => d.id !== desc.id))}
        />
      ))}
    </>
  );
};

export default EventItemReward;
