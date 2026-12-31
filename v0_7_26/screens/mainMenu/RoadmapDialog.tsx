import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { RoadmapNode, RoadmapStage, useRoadmap } from '../../data/roadmap/useRoadmap';
import { RoadmapVoting, useRoadmapVoting } from '../../data/roadmap/roadmapVoting';
import { t } from '../../util/translation';
import { GOLD, GOLD_DEEP, PARCHMENT, shadeColour } from './menuPalette';
import {
  BOTTOM_PAD,
  TOP_PAD,
  TrailPoint,
  ascentHeight,
  ascentWash,
  ridges,
  trailPaths,
  trailPoints,
} from './roadmapGeometry';

interface StageTone {
  /** Waypoint and trail colour. */
  mark: string;
  /** Entry name colour. */
  name: string;
  /** Body copy colour. */
  body: string;
  /** How much of the mountain's cold shows through. */
  opacity: number;
}

/** The brighter gold reserved for work under way, so it never reads as finished road. */
const CURRENT_GOLD = '#ffd98a';

/** Warm and lit where you have already walked, cold and thin where you have not. */
const STAGE_TONE: Record<RoadmapStage, StageTone> = {
  shipped: {
    mark: GOLD,
    name: PARCHMENT,
    body: 'rgba(233,220,196,0.74)',
    opacity: 1,
  },
  now: {
    mark: '#ffd98a',
    name: '#fff4dc',
    body: 'rgba(255,241,215,0.86)',
    opacity: 1,
  },
  ahead: {
    mark: '#9fb4c9',
    name: '#cfdae6',
    body: 'rgba(190,206,222,0.68)',
    opacity: 0.86,
  },
};

/** The marker sitting on the trail itself. Filled stone behind you, a hollow ring ahead. */
const Waypoint: React.FC<{
  node: RoadmapNode;
  point: TrailPoint;
  animate: boolean;
}> = ({ node, point, animate }) => {
  const tone = STAGE_TONE[node.stage];
  const size = node.stage === 'now' ? 30 : node.stage === 'shipped' ? 22 : 18;
  const progress = node.total > 0 ? node.done / node.total : 0;

  return (
    <Box
      sx={{ position: 'absolute', zIndex: 3, pointerEvents: 'none' }}
      style={{
        left: `${point.x}%`,
        top: point.y,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Bloom under every waypoint that is currently being worked on. */}
      {node.stage === 'now' && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            top: '50%',
            left: '50%',
            width: 76,
            height: 76,
            marginTop: '-38px',
            marginLeft: '-38px',
            '@keyframes waypointBloom': {
              '0%, 100%': { opacity: 0.35, transform: 'scale(0.86)' },
              '50%': { opacity: 0.8, transform: 'scale(1.12)' },
            },
          }}
          style={{
            opacity: animate ? undefined : 0.55,
            animation: animate ? 'waypointBloom 3.6s ease-in-out infinite' : undefined,
            background: `radial-gradient(circle, ${tone.mark} 0%, rgba(255,217,138,0) 68%)`,
          }}
        />
      )}

      {/* Progress arc, for an entry whose cards are only partly finished. */}
      {node.stage !== 'shipped' && node.done > 0 && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            top: '50%',
            left: '50%',
            maskImage: 'radial-gradient(circle, transparent 62%, #000 64%)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 62%, #000 64%)',
          }}
          style={{
            width: size + 14,
            height: size + 14,
            marginTop: `${-(size + 14) / 2}px`,
            marginLeft: `${-(size + 14) / 2}px`,
            background: `conic-gradient(from 180deg, ${GOLD} 0turn ${progress}turn, rgba(255,255,255,0.09) ${progress}turn 1turn)`,
          }}
        />
      )}

      <Box
        sx={{ position: 'relative', borderRadius: '50%' }}
        style={{
          width: size,
          height: size,
          background:
            node.stage === 'ahead'
              ? 'radial-gradient(circle at 34% 30%, rgba(255,255,255,0.84), rgba(20,28,38,1))'
              : `radial-gradient(circle at 34% 28%, #fffaf0 0%, ${shadeColour(tone.mark, 0.35)} 26%, ${tone.mark} 60%, ${shadeColour(tone.mark, -0.5)} 100%)`,
          border: `1px solid ${node.stage === 'ahead' ? tone.mark : shadeColour(tone.mark, -0.3)}`,
          boxShadow:
            node.stage === 'ahead' ? 'none' : `0 0 ${node.stage === 'now' ? 18 : 9}px ${tone.mark}`,
        }}
      />
    </Box>
  );
};

/** Star and count. Gold and filled once the player backs it, a hollow outline until then. */
const VoteControl: React.FC<{ node: RoadmapNode; voting: RoadmapVoting }> = ({ node, voting }) => {
  const voted = voting.hasVoted(node.entry.id);
  // Shown as soon as anything backs it, which now includes the snapshot in the build and
  // the one cached from the last visit, so the number is there on the first frame instead
  // of appearing a moment later. Withheld only when nothing is known at all, where a zero
  // would be a figure we invented rather than one we read.
  const count = voting.known ? (voting.counts[node.entry.id] ?? 0) : undefined;

  return (
    <Box
      component="button"
      onClick={() => voting.toggle(node.entry.id)}
      aria-pressed={voted}
      aria-label={t('Back this')}
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        mt: '8px',
        px: 0,
        py: 0,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'fancyFont',
        fontSize: '100%',
        lineHeight: 1,
        transition: 'transform 120ms ease, filter 120ms ease',
        '&:hover': { transform: 'scale(1.08)', filter: 'brightness(1.25)' },
        '&:active': { transform: 'scale(0.96)' },
      }}
      style={{
        color: voted ? GOLD : 'rgba(190,206,222,0.7)',
        textShadow: voted ? `0 0 10px ${GOLD}` : 'none',
      }}
    >
      <Box component="span" aria-hidden style={{ fontSize: '128%' }}>
        {voted ? '★' : '☆'}
      </Box>
      {count !== undefined && <Box component="span">{count}</Box>}
    </Box>
  );
};

/** The signpost beside a waypoint. Text hangs off a hairline leader, with no box around it. */
const EntryCard: React.FC<{
  node: RoadmapNode;
  point: TrailPoint;
  voting: RoadmapVoting;
}> = ({ node, point, voting }) => {
  const tone = STAGE_TONE[node.stage];
  const onLeft = point.side === 'left';
  // Every stage says what it is in words, not only in colour. Shipped names its release,
  // and work under way says so plainly, gaining a count once any of it is actually done.
  const meta =
    node.stage === 'shipped' && node.shippedIn
      ? t('Version {version}', { version: node.shippedIn })
      : node.stage === 'now'
        ? node.done > 0
          ? t('Being built, {done} of {total} done', {
              done: node.done,
              total: node.total,
            })
          : t('Being built now')
        : undefined;

  return (
    <Box
      sx={{
        position: 'absolute',
        zIndex: 3,
        maxWidth: '33%',
        transition: 'opacity 160ms ease',
        '&:hover': { opacity: 1 },
        opacity: 'var(--afnm-cascade-roadmapdialog-7-0)',
      }}
      style={cssVariableStyle({
        top: point.y,
        transform: 'translateY(-50%)',
        '--afnm-cascade-roadmapdialog-7-0': tone.opacity,
        ...(onLeft
          ? {
              right: `${100 - point.x}%`,
              paddingRight: '30px',
              textAlign: 'right',
            }
          : { left: `${point.x}%`, paddingLeft: '30px', textAlign: 'left' }),
      })}
    >
      {/* Hairline leader from the waypoint out to the text. */}
      <Box
        aria-hidden
        sx={{ position: 'absolute', top: '50%', height: '1px', width: '22px' }}
        style={{
          [onLeft ? 'right' : 'left']: '4px',
          background: `linear-gradient(to ${onLeft ? 'left' : 'right'}, ${tone.mark}, transparent)`,
        }}
      />

      <Typography
        style={{
          color: tone.name,
          textShadow:
            node.stage === 'now'
              ? `0 0 18px rgba(255,217,138,0.5), 0 2px 4px rgba(0,0,0,0.6)`
              : '0 2px 4px rgba(0,0,0,0.6)',
        }}
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '150%',
          lineHeight: 1.15,
          position: 'relative',
        }}
      >
        {t(node.entry.name)}
      </Typography>

      <Typography
        style={{
          color: tone.body,
          textShadow: '0 1px 3px rgba(0,0,0,0.7)',
        }}
        sx={{
          fontSize: '100%',
          lineHeight: 1.45,
          position: 'relative',
          mt: '6px',
        }}
      >
        {t(node.entry.description)}
      </Typography>

      {meta && (
        <Typography
          style={{
            color: tone.mark,
          }}
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '100%',
            position: 'relative',
            mt: '6px',
            letterSpacing: '0.18em',
            opacity: 0.8,
          }}
        >
          {meta}
        </Typography>
      )}

      {node.votable && <VoteControl node={node} voting={voting} />}
    </Box>
  );
};

/** Slow bands of cloud crossing the upper slopes. Purely atmosphere, so it is the first
 *  thing dropped as the quality setting comes down. Pinned to the summit by a fixed
 *  offset, so they stay banked around the future rather than spreading thinner and
 *  thinner down the mountain as the shipped list grows. */
const MistDrift: React.FC = () => (
  <>
    {[0, 1, 2].map((i) => (
      <Box
        key={i}
        aria-hidden
        sx={{
          position: 'absolute',
          left: 0,
          width: '160%',
          borderRadius: '50%',
          pointerEvents: 'none',
          animation: 'mistDrift linear infinite',
          '@keyframes mistDrift': {
            '0%': { transform: 'translateX(-38%)' },
            '100%': { transform: 'translateX(22%)' },
          },
        }}
        style={{
          top: TOP_PAD * 0.15 + i * 220,
          height: 90 + i * 34,
          background: `radial-gradient(ellipse at center, rgba(196,214,232,${0.13 - i * 0.03}) 0%, rgba(196,214,232,0) 70%)`,
          filter: 'blur(18px)',
          animationDuration: `${58 + i * 23}s`,
          animationDelay: `${i * -14}s`,
        }}
      />
    ))}
  </>
);

export const RoadmapDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const voting = useRoadmapVoting();
  const { nodes, currentIndex, shippedIndex, walkedIndex } = useRoadmap(voting.orderCounts);

  const vfxQuality = useContext(VfxContext).quality;
  const animateTrail = vfxQuality !== 'off' && vfxQuality !== 'low';
  const scrollRef = useRef<HTMLDivElement | null>(null);
  /** Sits at the waypoint the view should open on, so the browser can scroll it into view. */
  const focusRef = useRef<HTMLDivElement | null>(null);
  /** Width the scrollbar takes, so the caption can stop short of it instead of covering it. */
  const [gutter, setGutter] = useState(0);

  const height = ascentHeight(nodes.length);
  const points = useMemo(() => trailPoints(nodes.length), [nodes.length]);
  const paths = useMemo(
    () => trailPaths(points, shippedIndex, walkedIndex),
    [points, shippedIndex, walkedIndex],
  );
  const ranges = useMemo(() => ridges(height), [height]);

  // The scrollbar sits inside the scrolling box but outside its client area, so the
  // difference between the two widths is exactly how far the caption must stop short.
  // Measured rather than assumed: it depends on the platform and the zoom level.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setGutter(el.offsetWidth - el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Open centred on the latest shipped entry, where the "you are here" marker sits, so
  // the player can travel either way from where the present is.
  //
  // The dialog animates in, so this races its layout, and an early write is silently lost:
  // assigning scrollTop before the content has grown taller than its container clamps to
  // zero, which is why the screen kept opening at the top. Checking for a non-zero height
  // is not enough either, since the container can be full height while the content inside
  // it is not yet. So the only reliable signal is the scroll position itself: keep trying
  // until it actually holds, and give up after a second rather than spin forever.
  useEffect(() => {
    const focus = points[currentIndex];
    if (!focus) return;

    let frame = 0;
    let frames = 0;
    let stopped = false;

    // The player taking over always wins. Without this the loop below would drag the view
    // back for its first few frames while they were already scrolling.
    const release = () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('pointerdown', release);

    const centre = () => {
      if (stopped) return;
      // scrollIntoView rather than writing scrollTop by hand, because which element
      // actually scrolls here is not ours to assume: the container is a flex child inside
      // the dialog, so whether it or an ancestor ends up with the overflow depends on the
      // height chain above it. Setting scrollTop on the wrong element is silently a no-op.
      // The browser resolves the real scroller and the arithmetic itself.
      focusRef.current?.scrollIntoView({ block: 'center', inline: 'nearest' });
      // Re-asserted for about two thirds of a second rather than done once, since the
      // dialog's opening transition resizes the panel underneath any early attempt.
      if (frames++ < 40) frame = requestAnimationFrame(centre);
    };
    centre();

    return () => {
      release();
      window.removeEventListener('wheel', release);
      window.removeEventListener('pointerdown', release);
    };
  }, [points, currentIndex]);

  return (
    <GameDialog
      id="main-menu-roadmap"
      onClose={onClose}
      showBackdrop
      width="lg"
      height="86vh"
      removePad
      title={t('Roadmap')}
    >
      {/* `overflow: hidden` is what bounds the scrolling child below: without it that child
          grows to the full height of the mountain, nothing scrolls inside the panel, and the
          caption's `top: 0` ends up far above the visible area. `position: relative` anchors
          the caption to the panel rather than to the scrolling content. */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          ref={scrollRef}
          sx={{
            position: 'relative',
            flexGrow: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            // Keeps the layers inside the mountain to itself. Without this its waypoints
            // and cards sit at z-index 3 in the panel's own stacking order, so the caption
            // would have to outrank them, and would then also outrank the close button.
            isolation: 'isolate',
            // The wash lives on the content box below, not here: a background on a
            // scrolling container is fixed to its frame and would not follow the climb.
            background: '#1a1b19',
          }}
        >
          {/* minHeight keeps the wash and the ranges covering the whole panel on a short
              climb, rather than stopping partway down and leaving a dead band beneath. */}
          <Box
            sx={{ position: 'relative', width: '100%', minHeight: '100%' }}
            style={{
              height,
              background: ascentWash(),
            }}
          >
            {/* Ink-wash ranges. Horizontal stretch is invisible on rock, so these are free
                to fill whatever width the dialog ends up at. */}
            <Box
              component="svg"
              aria-hidden
              viewBox={`0 0 100 ${height}`}
              preserveAspectRatio="none"
              sx={{ position: 'absolute', inset: 0, zIndex: 0 }}
              style={{
                width: '100%',
                height,
              }}
            >
              <defs>
                {ranges.map((range, i) => (
                  <linearGradient key={i} id={`roadmapRidge${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={range.from} />
                    <stop offset="100%" stopColor={range.to} />
                  </linearGradient>
                ))}
              </defs>
              {ranges.map((range, i) => (
                <path key={i} d={range.d} fill={`url(#roadmapRidge${i})`} opacity={range.opacity} />
              ))}
            </Box>

            {/* The trail, in three states: finished road behind, road still being cut
                through the work under way, and the faint intended line above. */}
            <Box
              component="svg"
              aria-hidden
              viewBox={`0 0 100 ${height}`}
              preserveAspectRatio="none"
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
              }}
              style={{
                width: '100%',
                height,
              }}
            >
              <defs>
                <linearGradient id="roadmapAheadFade" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#9fb4c9" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#9fb4c9" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={paths.walked}
                fill="none"
                stroke={GOLD_DEEP}
                strokeWidth={7}
                strokeOpacity={0.28}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={paths.walked}
                fill="none"
                stroke={GOLD}
                strokeWidth={2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />

              {/* Under way: brighter than the finished road and broken into long dashes,
                  so it reads as a road part cut rather than one already travelled. */}
              <path
                d={paths.current}
                fill="none"
                stroke={CURRENT_GOLD}
                strokeWidth={8}
                strokeOpacity={0.22}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <Box
                component="path"
                sx={{
                  '@keyframes roadmapCut': { to: { strokeDashoffset: -22 } },
                }}

                fill="none"
                stroke={CURRENT_GOLD}
                strokeWidth={2.5}
                strokeDasharray="13 9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{
                  animation: animateTrail ? 'roadmapCut 1.4s linear infinite' : undefined,
                  d: paths.current,
                }}
              />
              <path
                d={paths.ahead}
                fill="none"
                stroke="url(#roadmapAheadFade)"
                strokeWidth={2}
                strokeDasharray="2 11"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </Box>

            {/* Mist over the upper slopes, thickening toward the top of the climb. */}
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 2,
              }}
              style={{
                height: TOP_PAD + Math.min(nodes.length, 3) * 150,
                background:
                  'linear-gradient(to bottom, rgba(20,29,40,0.88) 0%, rgba(20,29,40,0.42) 45%, rgba(20,29,40,0) 100%)',
              }}
            />
            {vfxQuality !== 'off' && vfxQuality !== 'low' && (
              <Box
                aria-hidden
                sx={{ position: 'absolute', inset: 0, zIndex: 2, overflow: 'hidden' }}
              >
                <MistDrift />
              </Box>
            )}

            {/* Where the climb began. */}
            <Box
              sx={{
                position: 'absolute',
                zIndex: 3,
                left: '50%',
                textAlign: 'center',
              }}
              style={{
                top: height - BOTTOM_PAD * 0.42,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Box
                aria-hidden
                sx={{
                  width: '9px',
                  height: '9px',
                  margin: '0 auto 10px',
                }}
              />
              <Typography
                style={{
                  color: GOLD,
                }}
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '100%',
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  opacity: 0.72,
                }}
              >
                {t('Where the climb began')}
              </Typography>
            </Box>

            {/* Target for the opening scroll. A bare marker at the waypoint rather than the
                card itself, so it stays put no matter how the cards are laid out. */}
            {points[currentIndex] && (
              <Box
                ref={focusRef}
                aria-hidden
                sx={{
                  position: 'absolute',
                  left: 0,
                  width: '1px',
                  height: '1px',
                }}
                style={{
                  top: points[currentIndex].y,
                }}
              />
            )}

            {nodes.map((node, i) => (
              <React.Fragment key={node.entry.id}>
                {/* Card first, waypoint second. They share a stacking level, so document
                    order decides which paints on top, and the marker should always sit
                    over the hairline leader running out to its card rather than under it. */}
                <EntryCard node={node} point={points[i]} voting={voting} />
                <Waypoint
                  node={node}
                  point={points[i]}
                  animate={vfxQuality !== 'off' && vfxQuality !== 'low'}
                />
                {/* Once only, on the latest shipped entry. The player is standing on the
                    most recent release, so the marker sits there rather than on a `now`
                    entry that is still being built. A banner per node would read as a
                    mistake either way. */}
                {i === currentIndex && (
                  <Typography
                    // Anchored to whichever side the card is not on, level with the marker.
                    // Centred on the waypoint it would reach back across the card and land
                    // on top of the description.
                    style={{
                      top: points[i].y,
                      transform: 'translateY(-50%)',
                      ...(points[i].side === 'left'
                        ? { left: `${points[i].x}%`, paddingLeft: '30px' }
                        : {
                            right: `${100 - points[i].x}%`,
                            paddingRight: '30px',
                          }),
                    }}
                    sx={{
                      fontFamily: 'fancyFont',
                      fontSize: '100%',
                      position: 'absolute',
                      zIndex: 3,
                      whiteSpace: 'nowrap',
                      letterSpacing: '0.26em',
                      textTransform: 'uppercase',
                      color: '#ffd98a',
                      textShadow: '0 0 14px rgba(255,217,138,0.6), 0 2px 4px rgba(0,0,0,0.7)',
                    }}
                  >
                    {t('You are here')}
                  </Typography>
                )}
              </React.Fragment>
            ))}

            {/* The trail runs out into unbroken cloud. */}
            <Typography
              // Below the caption's fade, so the two never sit on top of each other.
              style={{ top: TOP_PAD * 0.62, transform: 'translate(-50%, -50%)' }}
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '100%',
                position: 'absolute',
                zIndex: 3,
                left: '50%',
                whiteSpace: 'nowrap',
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: '#b9cbdd',
                opacity: 0.6,
              }}
            >
              {t('More to come')}
            </Typography>
          </Box>
        </Box>

        {/* What the screen is, laid over the summit rather than in a bar above it, so the
            mountain runs to the top edge of the panel and the climb dissolves behind the
            words. Click-through, or it would eat scroll wheels aimed at the trail. */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            // No z-index. It comes after the scrolling box in the markup, and that box
            // isolates its own layers, so it already paints above the mountain and below
            // the close button.
            pointerEvents: 'none',
            // Wide enough to keep the text clear of the close button in the corner.
            px: 8,
            pt: 2,
            pb: 6,
            textAlign: 'center',
            // Opens on the same colour the summit wash starts with, so the band is
            // indistinguishable from the mountain behind it rather than a panel laid on
            // top. Any inset here would show a strip of mountain around the edge and read
            // as a border, which is exactly what it looked like.
            background:
              'linear-gradient(to bottom, rgba(14,21,33,0.97) 0%, rgba(14,21,33,0.88) 40%, rgba(14,21,33,0.55) 72%, rgba(14,21,33,0) 100%)',
          }}
          // Stops short of the scrollbar, so the track stays visible and grabbable.
          style={{
            right: `${gutter}px`,
          }}
        >
          <Typography
            sx={{
              fontSize: '100%',
              lineHeight: 1.5,
              color: '#cddae7',
              maxWidth: '780px',
              mx: 'auto',
            }}
          >
            {t('What has been built, what is being built, and what may come after.')}
          </Typography>
          <Typography
            style={{
              color: GOLD,
            }}
            sx={{
              fontSize: '100%',
              lineHeight: 1.5,
              opacity: 0.85,
              maxWidth: '780px',
              mx: 'auto',
              mt: '4px',
            }}
          >
            {t(
              'All of it can change. Entries above the present are ordered by how many players have backed them, so the order shows community interest. What gets built next is decided separately.',
            )}
          </Typography>
        </Box>
      </Box>
    </GameDialog>
  );
};
