import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  CROWD_CHATTER_GENERIC,
  CROWD_CHATTER_FIGHTER,
  CROWD_CHATTER_HYPE,
  CROWD_EMOTE_POOL,
  withChatterExtras,
  type CrowdEmote,
} from '../../data/tournament/tournamentCrowdChatter';
import { WALLA_HYPE_SFX, WALLA_SFX } from '../../data/audio/soundEffects';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useTournamentConfig } from './useTournament';
import { chatterXPct } from './chatterPlacement';
import { buildCrowd, makeRng, type Spectator } from './crowdLayout';
import { t } from '../../util/translation';
import { substituteTextVariables } from '../../util/substituteTextVariables';
import type { RootState } from '../../store';

/* ------------------------------------------------------------------------- *
 * The foreground crowd: the spectators you sit behind, looking over into the
 * pit. Screen-space (outside the camera transform), so it frames the bracket
 * as the camera pans. Built from the game's real generic character sprites,
 * rendered as pure-black silhouettes (brightness(0)) over a warm lit band,
 * each breathing on its own phase.
 *
 * Level 2 of the reaction system (the announcer is Level 1):
 *  - each clash (roarKey) makes a random SUBSET of spectators hop (never the
 *    whole crowd as one) and pops a few emotes;
 *  - each announcer call (announcerKey) sends a rippling wave of hype emotes
 *    outward, a broad wave of hops, and reactive hype chatter answering back.
 * ------------------------------------------------------------------------- */

/* ---- Tunables (edit by eye). Where the spectators stand and how big they are lives in
 *      crowdLayout.ts, which the chatter/emote anchors are built from. ---------------- */
const HOP_MAX = 16; // max height (px) an individual spectator hops
const CHATTER_MS = 3000; // idle-chatter tick
const CHATTER_MAX_PCT = 70; // keep chatter left of here so the far-right announcer never covers it
const CHATTER_RISE = -26; // px above the spectator's head where the bubble sits (lower = closer to them)
const CHATTER_GAP = 34; // min horizontal gap (%) between chatter bubbles so they never overlap
// Multiplier on the authored walla volume for the crowd answering the announcer. Idle gossip is
// background the player overhears; this is the stands shouting back, so it lifts out of the bed
// (the authored 0.3 lands around 0.75).
const HYPE_WALLA_SCALE = 2.5;
const MIN_EMOTE_GAP = 9; // min horizontal gap (%) between emotes so they never pile up
const LANTERN = '#ffbe5c';

/** Emote pool weighted for the announcer wave: loud reactions dominate. */
const HYPE_EMOTE_POOL: CrowdEmote[] = [
  'big',
  'big',
  'surprise',
  'surprise',
  'star',
  'star',
  'love',
  'music',
];

interface Emote {
  id: number;
  xPct: number;
  bottom: number;
  kind: CrowdEmote;
  delay: number; // s, so a wave can ripple outward
}
interface Chatter {
  id: number;
  xPct: number;
  bottom: number;
  text: string;
}

const CSS = `
@keyframes crowdBreath { 0%,100%{transform:scale(1)} 50%{transform:scale(1.02)} }
@keyframes crowdSpark { 0%{opacity:0;transform:translateY(4px)} 25%{opacity:1} 100%{opacity:0;transform:translateY(-40px)} }
@keyframes emotePop { 0%{opacity:0;transform:translateY(8px) scale(.4)} 20%{opacity:1;transform:translateY(0) scale(1.15)} 36%{transform:translateY(0) scale(1)} 78%{opacity:1;transform:translateY(-6px) scale(1)} 100%{opacity:0;transform:translateY(-22px) scale(.95)} }
@keyframes chatterFloat { 0%{opacity:0;transform:translate(-50%,8px) scale(.9)} 12%{opacity:1;transform:translate(-50%,0) scale(1)} 82%{opacity:1;transform:translate(-50%,-8px)} 100%{opacity:0;transform:translate(-50%,-24px)} }
`;

const EMOTE_STYLE: Record<CrowdEmote, { sym: string; color: string }> = {
  surprise: { sym: '!', color: '#e5484d' },
  big: { sym: '‼', color: '#e5484d' },
  question: { sym: '?', color: '#4c9fe0' },
  love: { sym: '♥', color: '#e05a8a' },
  star: { sym: '★', color: '#f4c445' },
  music: { sym: '♪', color: '#57b368' },
  sweat: { sym: '', color: '#6bb0e6' },
};

const EmoteGlyph: React.FC<{ kind: CrowdEmote }> = ({ kind }) => {
  if (kind === 'sweat') {
    return (
      <div
        style={{
          width: 24,
          height: 24,
          background: '#6bb0e6',
          borderRadius: '50% 0 50% 50%',
          transform: 'rotate(45deg)',
          boxShadow: '0 2px 4px rgba(0,0,0,.45), inset -3px -3px 4px rgba(255,255,255,.4)',
        }}
      />
    );
  }
  const s = EMOTE_STYLE[kind];
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          minWidth: 38,
          height: 42,
          padding: '0 9px',
          borderRadius: 11,
          background: '#fbf1d4',
          border: '2px solid rgba(120,86,40,.9)',
          boxShadow: '0 3px 6px rgba(0,0,0,.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'fancyFont',
          fontWeight: 800,
          fontSize: 30,
          lineHeight: 1,
          color: s.color,
        }}
      >
        {s.sym}
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -6,
          width: 12,
          height: 12,
          transform: 'translateX(-50%) rotate(45deg)',
          background: '#fbf1d4',
          borderRight: '2px solid rgba(120,86,40,.9)',
          borderBottom: '2px solid rgba(120,86,40,.9)',
        }}
      />
    </div>
  );
};

const CrowdRow: React.FC<{
  people: Spectator[];
  hopRefs: React.RefObject<(HTMLDivElement | null)[]>;
  offset?: number;
}> = ({ people, hopRefs }) => (
  <>
    {people.map((s, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${s.leftPct}%`,
          bottom: `${s.bottom}px`,
          height: `${s.h}px`,
          transform: 'translateX(-50%)',
        }}
      >
        {/* hop wrapper: driven per-spectator via the Web Animations API, so reactions are
            individual and staggered, never a single synchronised pulse */}
        <div
          ref={(el) => {
            hopRefs.current[i] = el;
          }}
          style={{ height: '100%' }}
        >
          <div
            style={{
              height: '100%',
              transformOrigin: 'bottom center',
              animation: `crowdBreath ${s.breath.dur}s ease-in-out ${s.breath.delay}s infinite`,
            }}
          >
            <img
              src={s.src}
              alt=""
              style={{
                height: '100%',
                width: 'auto',
                display: 'block',
                opacity: s.opacity,
                transform: s.flip ? 'scaleX(-1)' : undefined,
                filter: 'brightness(0) drop-shadow(0 -1px 2px rgba(160,120,60,0.35))',
              }}
            />
          </div>
        </div>
      </div>
    ))}
  </>
);

interface TournamentCrowdProps {
  /** Sustained crowd energy, 0..1. Idle baseline when low, hot during a round. */
  intensity?: number;
  /** Monotone counter; each increase is a clash landing (per-hit twitch reaction). */
  roarKey?: number;
  /** Monotone counter; each increase is a new announcer call (big wave reaction). */
  announcerKey?: number;
  /** Live fighter display names, so idle chatter can name real competitors. */
  fighterNames?: string[];
  /** Whether idle chatter plays. */
  enableChatter?: boolean;
  /** Overrides the idle-chatter source (combat feeds state-aware lines here). Returns the
   *  next line, or null to stay quiet this tick. When absent, the built-in fighter/generic
   *  pools are used (the bracket). */
  getIdleChatter?: () => string | null;
  /** Replaces the shared pool the stands shout back with when the announcer makes a call.
   *  The bracket swaps in the bench pool while a crafting round is live, so a crowd
   *  watching cauldrons shouts about cauldrons. The occasion's own extras still append. */
  hypeLines?: string[];
  /** An x-range (percent) to keep clear of spectators, so the crowd flanks a UI element in
   *  the middle (e.g. the combat action bar). Glow, chatter and emotes avoid it too. */
  gap?: { from: number; to: number };
  /** Pixels to lift the whole crowd up the screen, heads and their bubbles with them. */
  offset?: number;
  /** Stacking order for the speech bubbles alone. The crowd itself always sits behind the
   *  screen it frames, but a bubble rises off a spectator's head into whatever UI stands
   *  in front of them, so a screen with panels up there (the crafting action bar) hands in
   *  a layer that clears them. Bubbles never take a click, so nothing is lost underneath. */
  chatterZIndex?: number;
  hasAnnouncer?: boolean;
}

export const TournamentCrowd: React.FC<TournamentCrowdProps> = ({
  intensity = 0.18,
  roarKey = 0,
  announcerKey = 0,
  fighterNames = [],
  enableChatter = true,
  getIdleChatter,
  hypeLines,
  gap,
  offset,
  chatterZIndex,
  hasAnnouncer = true,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const flags = useSelector((state: RootState) => state.gameData.flags);
  // Spectators everywhere except the cleared gap, so the crowd flanks a central UI element.
  const gapFrom = gap?.from;
  const gapTo = gap?.to;
  const crowd = useMemo(() => {
    const all = buildCrowd(offset);

    return gapFrom !== undefined && gapTo !== undefined
      ? all.filter((s) => s.leftPct < gapFrom || s.leftPct > gapTo)
      : all;
  }, [gapFrom, gapTo, offset]);
  const playSfx = usePlaySfx();
  // Read off the live tournament rather than taken as a prop, so the bracket and the combat
  // screen (which both mount this crowd) pick up the occasion's own lines without either of
  // them having to remember to pass them down.
  const extraChatter = useTournamentConfig()?.crowdChatter;
  const genericPool = useMemo(
    () =>
      withChatterExtras(CROWD_CHATTER_GENERIC, extraChatter?.generic, extraChatter?.replaceShared),
    [extraChatter],
  );
  const fighterPool = useMemo(
    () =>
      withChatterExtras(CROWD_CHATTER_FIGHTER, extraChatter?.fighter, extraChatter?.replaceShared),
    [extraChatter],
  );
  const hypePool = useMemo(
    () =>
      withChatterExtras(
        hypeLines ?? CROWD_CHATTER_HYPE,
        extraChatter?.hype,
        extraChatter?.replaceShared,
      ),
    [extraChatter, hypeLines],
  );
  const hopRefs = useRef<(HTMLDivElement | null)[]>([]);
  const crowdEls = useMemo(() => <CrowdRow people={crowd} hopRefs={hopRefs} />, [crowd]);

  const prevRoar = useRef(roarKey);
  const prevAnnouncer = useRef(announcerKey);
  const [roarId, setRoarId] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [emotes, setEmotes] = useState<Emote[]>([]);
  const [chatter, setChatter] = useState<Chatter[]>([]);
  const idRef = useRef(0);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;
  const namesRef = useRef(fighterNames);
  namesRef.current = fighterNames;
  const idleRef = useRef(getIdleChatter);
  idleRef.current = getIdleChatter;
  // Held in a ref like the other inputs the chatter interval reads, so swapping tournaments
  // does not tear down and restart the tick.
  const poolsRef = useRef({ generic: genericPool, fighter: fighterPool });
  poolsRef.current = { generic: genericPool, fighter: fighterPool };
  const emotesRef = useRef(emotes);
  emotesRef.current = emotes;
  const chatterRef = useRef(chatter);
  chatterRef.current = chatter;

  // Where a bubble may reach: short of the announcer when there is one, the screen edge when
  // there is not. The gap the crowd flanks is held beside it, so a bubble can be kept out of
  // both without the tick that places one having to be rebuilt when either changes.
  const chatterMaxPct = hasAnnouncer ? CHATTER_MAX_PCT : 100;
  const gapRef = useRef(gap);
  gapRef.current = gap;

  // Pop a spaced set of emotes. With waveCenter set, they ripple outward from that point.
  const spawnEmotes = useCallback(
    (count: number, opts: { hype?: boolean; waveCenter?: number } = {}) => {
      const placed = emotesRef.current.map((e) => e.xPct);
      const burst: Emote[] = [];
      let attempts = 0;
      let maxDelay = 0;
      while (burst.length < count && attempts < 60) {
        attempts++;
        const sp = crowd[Math.floor(Math.random() * crowd.length)];
        const x = Math.max(4, Math.min(96, sp.leftPct + (Math.random() - 0.5) * 3));
        if (!placed.every((px) => Math.abs(px - x) >= MIN_EMOTE_GAP)) continue;
        placed.push(x);
        const delay =
          opts.waveCenter !== undefined
            ? (Math.abs(x - opts.waveCenter) / 100) * 0.6
            : Math.random() * 0.12;
        if (delay > maxDelay) maxDelay = delay;
        const pool = opts.hype ? HYPE_EMOTE_POOL : CROWD_EMOTE_POOL;
        burst.push({
          id: ++idRef.current,
          xPct: x,
          bottom: sp.head + 6,
          kind: pool[Math.floor(Math.random() * pool.length)],
          delay,
        });
      }
      if (burst.length === 0) return;
      setEmotes((prev) => [...prev, ...burst].slice(-26));
      const ids = new Set(burst.map((e) => e.id));
      setTimeout(
        () => setEmotes((prev) => prev.filter((e) => !ids.has(e.id))),
        1600 + maxDelay * 1000,
      );
    },
    [crowd],
  );

  // Hop a random subset of individual spectators, each with its own height/delay/duration.
  const triggerHops = useCallback(
    (fraction: number) => {
      crowd.forEach((_, i) => {
        if (Math.random() > fraction) return;
        const el = hopRefs.current[i];
        if (!el) return;
        el.animate(
          [
            { transform: 'translateY(0)' },
            { transform: `translateY(${-6 - Math.random() * (HOP_MAX - 6)}px)`, offset: 0.4 },
            { transform: 'translateY(0)' },
          ],
          {
            duration: 360 + Math.random() * 260,
            delay: Math.random() * 300,
            easing: 'cubic-bezier(.3,.85,.3,1)',
          },
        );
      });
    },
    [crowd],
  );

  // Place a chatter bubble at a spot clear of the announcer and of any bubble already up.
  // `hype` marks a bubble answering an announcer call rather than idle gossip: it draws from
  // the reactive voices and carries over the caster instead of sitting under them.
  const pushChatter = useCallback(
    (text: string, hype = false) => {
      const active = chatterRef.current;
      if (active.length >= 2) return;
      const pool = crowd.flatMap((sp) => {
        // A spectator standing where a bubble cannot fit is skipped rather than shifted, so a
        // bubble is always spoken from the crowd it is drawn over.
        const xPct = chatterXPct(sp.leftPct, gapRef.current, chatterMaxPct);
        if (xPct === undefined) return [];
        if (!active.every((c) => Math.abs(c.xPct - xPct) >= CHATTER_GAP)) return [];
        return [{ sp, xPct }];
      });
      if (pool.length === 0) return;
      const spot = pool[Math.floor(Math.random() * pool.length)];
      const item: Chatter = {
        id: ++idRef.current,
        xPct: spot.xPct,
        bottom: spot.sp.head + CHATTER_RISE,
        text,
      };
      // Sounded here rather than at the tick that asked for a bubble, so the returns above
      // (no room, nowhere clear to put it) stay silent instead of speaking with nothing shown.
      const voices = hype ? WALLA_HYPE_SFX : WALLA_SFX;
      playSfx(
        voices[Math.floor(Math.random() * voices.length)],
        undefined,
        hype ? HYPE_WALLA_SCALE : 1,
      );
      setChatter((prev) => [...prev.slice(-1), item]);
      setTimeout(() => setChatter((prev) => prev.filter((c) => c.id !== item.id)), 4300);
    },
    [crowd, playSfx],
  );

  // A clash landed: a subset twitches, a few emotes pop, the light flares.
  useEffect(() => {
    if (roarKey <= prevRoar.current) {
      prevRoar.current = roarKey;
      return;
    }
    prevRoar.current = roarKey;
    setRoarId((n) => n + 1);
    setPulse(1);
    spawnEmotes(3 + Math.floor(Math.random() * 3));
    triggerHops(0.4);
    const t = setTimeout(() => setPulse(0), 160);
    return () => clearTimeout(t);
  }, [roarKey, spawnEmotes, triggerHops]);

  // The announcer made a call: a wave of hype emotes ripples out from a random point, a
  // broad wave of hops, and the crowd answers back with a reactive hype bubble or two.
  useEffect(() => {
    if (announcerKey <= prevAnnouncer.current) {
      prevAnnouncer.current = announcerKey;
      return;
    }
    prevAnnouncer.current = announcerKey;
    setRoarId((n) => n + 1);
    setPulse(1);
    spawnEmotes(6 + Math.floor(Math.random() * 4), {
      hype: true,
      waveCenter: 20 + Math.random() * 60,
    });
    triggerHops(0.7);
    pushChatter(hypePool[Math.floor(Math.random() * hypePool.length)], true);
    if (Math.random() < 0.5) {
      pushChatter(hypePool[Math.floor(Math.random() * hypePool.length)], true);
    }
    const t = setTimeout(() => setPulse(0), 240);
    return () => clearTimeout(t);
  }, [announcerKey, spawnEmotes, triggerHops, pushChatter]);

  // Idle chatter: between the action, a spectator says something; some name a live fighter.
  useEffect(() => {
    if (!enableChatter) return;
    const id = setInterval(() => {
      if (intensityRef.current >= 0.35) return; // busy: the announcer has the floor
      if (Math.random() < 0.25) return; // sometimes just stay quiet
      let text: string | null = null;
      if (idleRef.current) text = idleRef.current();
      // A provider that returns null (e.g. the bracket in its early rounds) defers to the
      // general fighter/gossip pools.
      if (text === null) {
        const names = namesRef.current;
        const { generic, fighter } = poolsRef.current;
        if (names.length > 0 && Math.random() < 0.55) {
          const tmpl = fighter[Math.floor(Math.random() * fighter.length)];
          const fighterName = names[Math.floor(Math.random() * names.length)];
          text = t(tmpl, { fighter: fighterName });
        } else {
          text = generic[Math.floor(Math.random() * generic.length)];
        }
      }
      if (text) pushChatter(text);
    }, CHATTER_MS);
    return () => clearInterval(id);
  }, [enableChatter, pushChatter]);

  const ci = Math.max(0, Math.min(1, intensity));
  const glow = 0.28 + (ci + pulse * 0.5) * 0.45;
  // Mask the lit band out of the gap so it does not tint the UI sitting there.
  const gapMask =
    gapFrom !== undefined && gapTo !== undefined
      ? `linear-gradient(to right, #000 ${gapFrom - 6}%, transparent ${gapFrom}%, transparent ${gapTo}%, #000 ${gapTo + 6}%)`
      : undefined;

  const sparks = useMemo(() => {
    const rng = makeRng(roarId * 2654435 + 1);
    return Array.from({ length: 12 }, () => ({
      x: rng() * 100,
      r: 1.6 + rng() * 2.4,
      dur: 0.6 + rng() * 0.5,
      delay: rng() * 0.16,
    }));
  }, [roarId]);

  return (
    // No z-index: paint order follows DOM position, so this sits above the bracket floor
    // (mounted after it) yet behind the combat fighters (mounted before them).
    <div
      id="tournamentCrowd"
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}
    >
      <style>{CSS}</style>

      {/* Lit band behind the heads so the black silhouettes read: darkens the very bottom
          to ground the bodies, warm light where the heads are. Brightens on a roar. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 240,
          background: `linear-gradient(to top, rgba(18,11,4,0.6) 0%, rgba(174,122,56,${glow}) 30%, rgba(0,0,0,0) 72%)`,
          transition: 'background 420ms ease-out',
          maskImage: gapMask,
          WebkitMaskImage: gapMask,
        }}
      />

      {/* the spectators (individual hops handled per-element, not as one block) */}
      <div style={{ position: 'absolute', inset: 0 }}>{crowdEls}</div>

      {/* roar embers rising from the near crowd */}
      <div key={`sp-${roarId}`} style={{ position: 'absolute', inset: 0 }}>
        {roarId > 0 &&
          sparks.map((s, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${s.x}%`,
                bottom: '11%',
                width: s.r * 2,
                height: s.r * 2,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${LANTERN} 0%, rgba(255,190,92,0) 70%)`,
                animation: `crowdSpark ${s.dur}s ease-out ${s.delay}s both`,
              }}
            />
          ))}
      </div>

      {/* RPG emote glyphs over the crowd */}
      {emotes.map((e) => (
        <div
          key={e.id}
          style={{
            position: 'absolute',
            left: `${e.xPct}%`,
            bottom: `${e.bottom}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <div style={{ animation: `emotePop 1.4s ease-out ${e.delay}s both` }}>
            <EmoteGlyph kind={e.kind} />
          </div>
        </div>
      ))}

      {/* idle + reactive chatter bubbles. Their own layer, so a screen can lift the
          bubbles over its UI without the silhouettes coming with them. */}
      <div style={{ position: 'absolute', inset: 0, zIndex: chatterZIndex }}>
        {chatter.map((c) => (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              left: `${c.xPct}%`,
              bottom: `${c.bottom}px`,
              // An absolutely positioned box is shrink to fit, so one placed near the right edge
              // has almost no room to lay out in and collapses to a column one word wide. Sizing
              // it to its own content instead means the space to the right stops mattering.
              width: 'max-content',
              maxWidth: 230,
              animation: 'chatterFloat 4300ms ease-out both',
            }}
          >
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  background: '#f7edd0',
                  border: '1px solid rgba(120,86,40,.7)',
                  borderRadius: 10,
                  padding: '6px 10px',
                  boxShadow: '0 3px 8px rgba(0,0,0,.45)',
                }}
              >
                <span style={{ lineHeight: 1.25, color: '#3a2a12' }}>
                  {substituteTextVariables(t(c.text), player, flags)}
                </span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: -6,
                  width: 11,
                  height: 11,
                  transform: 'translateX(-50%) rotate(45deg)',
                  background: '#f7edd0',
                  borderRight: '1px solid rgba(120,86,40,.7)',
                  borderBottom: '1px solid rgba(120,86,40,.7)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
