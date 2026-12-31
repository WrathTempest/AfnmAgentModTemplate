import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { battleTutorialTargets } from '../../data/tutorial/sectBattleTutorial';
import { useId, useLayoutEffect, useRef, type RefObject } from 'react';
import { AssessmentOutlined, KeyboardReturn } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import type { BattleRange } from '../../types/battleArt';
import type { BattleUnit } from '../../types/battle';
import type { BattleSnapshot } from '../../types/battleSimulation';
import { realmToName, realmToTier } from '../../types/realm';
import { characterMap } from '../../data/characters/characters';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { resolveImagePack } from '../../util/resolveImagePack';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { buttonSelectedStyles } from '../../components/mui/buttonSelectedStyles';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { battleSlots, battleSchoolLabels } from '../../battle/content';
import { getBattleTargetRange } from '../../battle/targetting';
import {
  roleLabels,
  roleSymbols,
  roleIconOutline,
  schoolBackgrounds,
  schoolBadges,
} from '../../battle/renderer';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';
import { BattleArtIcon } from './BattleArtIcon';
import { BattleArtTooltip } from './BattleArtTooltip';
import { battleArtSlotColours, battleSlotLabels } from './battleArtFrames';
import creationMaterial from '../newGame/creationMaterial.svg';
import { PhaseBarFill } from '../combat/phaseBar';
import { BarrierBar } from '../combat/BarrierBar';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { BattleBuffBar } from './BattleBuffBar';
import { battleArtState, type InspectedBattleUnit } from './battleArtState';
import { getBattlePortraitImage } from './battlePortraitImages';
import { qiBarColours } from '../../battle/barStyle';
import energyOverlay from '../../assets/ui/energyOverlay.png';

const portraitSize = 32;
const portraitInset = 6;
const portraitPanelOverlap = 13.5;
const nameplateOverlap = 3.5;
const finisherEnergyTop = (nameplateOverlap / portraitSize) * 100;

function finisherEnergyPath(progress: number): string {
  if (progress <= 0) return '';
  const outer: [number, number][] = [];
  const inner: [number, number][] = [];
  const steps = Math.max(1, Math.ceil(progress * 48));
  for (let step = 0; step <= steps; step++) {
    const fraction = (step / steps) * progress;
    const angle = ((90 - 155 * fraction) * Math.PI) / 180;
    const outerRadius = 46.5 + 6 * fraction;
    outer.push([50 + Math.cos(angle) * outerRadius, 50 + Math.sin(angle) * outerRadius]);
    inner.push([50 + Math.cos(angle) * 45.5, 50 + Math.sin(angle) * 45.5]);
  }
  return (
    [...outer, ...inner.reverse()]
      .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(' ') + ' Z'
  );
}

const finisherEnergyTrack = finisherEnergyPath(1);

function BattlePanelCutoutFrame({ frame }: { frame: RefObject<HTMLDivElement | null> }) {
  const outer = useRef<SVGPathElement>(null);
  const inner = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const update = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      const outline = (inset: number) => {
        const radius = 12 + inset;
        const cut = Math.sqrt(radius * radius - inset * inset);
        const leftRadius = Math.max(0, 4 - inset);
        return [
          `M ${inset + leftRadius} ${inset}`,
          `H ${width - cut}`,
          `A ${radius} ${radius} 0 0 0 ${width - inset} ${cut}`,
          `V ${height - cut}`,
          `A ${radius} ${radius} 0 0 0 ${width - cut} ${height - inset}`,
          `H ${inset + leftRadius}`,
          `Q ${inset} ${height - inset} ${inset} ${height - inset - leftRadius}`,
          `V ${inset + leftRadius}`,
          `Q ${inset} ${inset} ${inset + leftRadius} ${inset} Z`,
        ].join(' ');
      };
      outer.current?.setAttribute('d', outline(0.5));
      inner.current?.setAttribute('d', outline(4.5));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [frame]);

  return (
    <div
      ref={frame}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: -1,
        right: -4,
        zIndex: -1,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 4,
          background: `var(--battle-hud-surface) url("${creationMaterial}")`,
          maskImage:
            'radial-gradient(circle at top right, transparent 11.5px, #000 12px), radial-gradient(circle at bottom right, transparent 11.5px, #000 12px)',
          maskComposite: 'intersect',
        }}
      />
      <svg
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <path ref={outer} fill="none" stroke="var(--battle-hud-border)" strokeWidth={1} />
        <path ref={inner} fill="none" stroke="#cead5e66" strokeWidth={1} />
      </svg>
    </div>
  );
}

function BattleHealthBar({
  unit,
  portrait,
  panel,
}: {
  unit: BattleUnit;
  portrait: RefObject<HTMLDivElement | null>;
  panel: RefObject<HTMLDivElement | null>;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const shapeId = useId();
  const clipId = useId();
  useLayoutEffect(() => {
    const element = bar.current;
    const icon = portrait.current;
    const frame = panel.current;
    if (!element || !icon || !frame) return;
    const update = () => {
      const bounds = element.getBoundingClientRect();
      const iconBounds = icon.getBoundingClientRect();
      const frameBounds = frame.getBoundingClientRect();
      const cornerX = frameBounds.right - bounds.left;
      const cornerY = frameBounds.bottom - bounds.top;
      // Keep eight pixels clear of the panel's inner cutout outline.
      const cutoutRadius = 12 + 4.5 + 8;
      const left: [number, number][] = [];
      const right: [number, number][] = [];
      const steps = Math.max(1, Math.ceil(bounds.height));
      for (let step = 0; step <= steps; step++) {
        const y = 0.5 + (step / steps) * Math.max(0, bounds.height - 1);
        const iconY = ((bounds.top + y - iconBounds.top) / iconBounds.height) * 100;
        let lower = 0;
        let upper = 1;
        // Follow the tapered finisher track rather than approximating it with a circle.
        for (let iteration = 0; iteration < 24; iteration++) {
          const fraction = (lower + upper) / 2;
          const angle = ((90 - 155 * fraction) * Math.PI) / 180;
          const trackY = 50 + Math.sin(angle) * (46.5 + 6 * fraction);
          if (trackY > iconY) lower = fraction;
          else upper = fraction;
        }
        const fraction = (lower + upper) / 2;
        const angle = ((90 - 155 * fraction) * Math.PI) / 180;
        const trackX = 50 + Math.cos(angle) * (46.5 + 6 * fraction);
        left.push([iconBounds.left + (trackX / 100) * iconBounds.width - bounds.left + 8, y]);
        const distance = Math.max(0, cornerY - y);
        right.push([
          Math.min(
            bounds.width - 0.5,
            cornerX - Math.sqrt(Math.max(0, cutoutRadius ** 2 - distance ** 2)),
          ),
          y,
        ]);
      }
      outline.current?.setAttribute(
        'd',
        [...left, ...right.reverse()]
          .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
          .join(' ') + ' Z',
      );
      element.style.setProperty('--health-bar-start', `${Math.min(...left.map(([x]) => x))}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(icon);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [portrait, panel]);
  const hpText =
    unit.barrier > 0
      ? t('{hp} (<cyan>+{barrier}</cyan>) / {maxhp}', {
          hp: formatNumber(unit.hp),
          barrier: formatNumber(unit.barrier),
          maxhp: formatNumber(unit.maxhp),
        })
      : t('{hp} / {maxhp}', {
          hp: formatNumber(unit.hp),
          maxhp: formatNumber(unit.maxhp),
        });
  return (
    <Box
      ref={bar}
      style={{
        marginLeft: '-15cqw',
        marginRight: 'calc(-2cqw + 8.5px)',
        height: 'clamp(18px, 3cqw, 20px)',
        fontSize: '80%',
        fontVariantNumeric: 'tabular-nums',
      }}
      role="meter"
      aria-label={t('Health', undefined, 'stat')}
      aria-valuemin={0}
      aria-valuemax={Math.max(1, unit.maxhp)}
      aria-valuenow={unit.hp}
      aria-valuetext={t('{hp} (+{barrier}) / {maxhp}', {
        hp: formatNumber(unit.hp),
        barrier: formatNumber(unit.barrier),
        maxhp: formatNumber(unit.maxhp),
      })}
      sx={{
        position: 'relative',
      }}
    >
      <Box style={{ position: 'absolute', inset: 0, clipPath: `url(#${clipId})` }}>
        <Box
          style={{
            position: 'absolute',
            inset: 0,
            left: 'var(--health-bar-start, 0px)',
          }}
        >
          <PhaseBarFill
            fillPct={unit.maxhp > 0 ? (unit.hp / unit.maxhp) * 100 : 0}
            hue={0}
            left
            showAfterimage
          />
          <BarrierBar ratio={unit.maxbarrier > 0 ? unit.barrier / unit.maxbarrier : 0} left />
        </Box>
      </Box>
      <svg
        aria-hidden="true"
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <path id={shapeId} ref={outline} />
          <clipPath id={clipId}>
            <use href={`#${shapeId}`} />
          </clipPath>
        </defs>
        <use href={`#${shapeId}`} fill="none" stroke="var(--battle-hud-border)" strokeWidth={1} />
      </svg>
      <Typography
        component="span"
        sx={{
          position: 'absolute',
          inset: 0,
          left: 'var(--health-bar-start, 0px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: 'inherit',
          lineHeight: 1,
          fontWeight: 600,
          textShadow: '0 1px 2px #000, 0 0 3px #000',
        }}
      >
        <span>{parseTooltipLine(hpText)}</span>
      </Typography>
    </Box>
  );
}

export function SelectedBattleUnit({
  unit,
  name,
  counts,
  statsOpen,
  onStats,
  onRangePreview,
  onReturnToReserves,
  time = 0,
  inBattle = false,
  snapshot,
}: {
  unit: InspectedBattleUnit;
  name: string;
  counts?: { deployed: number; available: number };
  statsOpen: boolean;
  onStats: () => void;
  onRangePreview?: (rosterUnitId: string | undefined, range?: BattleRange) => void;
  onReturnToReserves?: () => void;
  time?: number;
  inBattle?: boolean;
  snapshot?: BattleSnapshot;
}) {
  const dock = useRef<HTMLDivElement>(null);
  const portraitFrame = useRef<HTMLDivElement>(null);
  const panelFrame = useRef<HTMLDivElement>(null);
  const qiClipId = useId();
  const qiFillClipId = useId();
  const qiTrackClipId = useId();
  const qiGradientId = useId();
  const qiTextureId = useId();
  const { flags } = useGameFlags();
  const defeated = unit.defeated || unit.hp <= 0;
  const character = characterMap[unit.definition.name];
  const portrait = character ? getCharacterVisuals(character, flags).portrait : undefined;
  const frameAsCharacter = !portrait && (!!character || unit.rosterUnitId !== undefined);
  const fullArt = resolveImagePack(unit.definition.image, {
    ...unit.variables,
    hp: unit.hp,
    maxhp: unit.maxhp,
    barrier: unit.barrier,
  }).idle;
  const qiPercent =
    unit.maxFinisherQi > 0
      ? Math.min(100, Math.max(0, (unit.finisherQi / unit.maxFinisherQi) * 100))
      : 0;
  const qiFillTop = 96.5 - ((96.5 - finisherEnergyTop) * qiPercent) / 100;
  const qiLabel = t('Finisher Qi: {current} / {max}', {
    current: formatNumber(unit.finisherQi),
    max: formatNumber(unit.maxFinisherQi),
  });
  return (
    <div
      style={{
        gridColumn: '1 / -1',
        gridRow: '1',
        width: 'min(100%, 600px)',
        justifySelf: 'center',
        alignSelf: 'end',
        minWidth: '0',
        containerType: 'inline-size',
        pointerEvents: 'auto',
      }}
      ref={dock}
    >
      <Box
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          gap: '0',
          width: '100%',
          padding: '0',
          color: 'var(--battle-hud-text)',
          filter: 'drop-shadow(0 4px 8px #0009)',
        }}
        component="section"
        aria-label={t('Selected unit')}
        sx={(theme) => ({
          '--battle-hud-surface': theme.palette.background.default,
          '--battle-hud-paper': theme.palette.background.paper,
          '--battle-hud-border': '#cead5e',
          '--battle-hud-text': theme.palette.text.primary,
          '--battle-hud-muted': theme.palette.text.secondary,
        })}
      >
        <div
          ref={portraitFrame}
          style={{
            position: 'relative',
            zIndex: '1',
            flex: `0 0 ${portraitSize}cqw`,
            width: `${portraitSize}cqw`,
            height: `${portraitSize}cqw`,
            marginBottom: `-${(portraitSize * portraitInset) / 100}cqw`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: `${portraitInset}%`,
              overflow: 'hidden',
              border: '3px solid var(--battle-hud-border)',
              borderRadius: '50%',
              background:
                'radial-gradient( circle at 50% 30%, var(--battle-hud-paper), var(--battle-hud-surface) 75% )',
              boxShadow: '0 0 0 2px #251d10, 0 0 0 4px #ac8d46, inset 0 0 12px #000b',
            }}
          >
            <img
              style={{
                display: 'block',
                // Match PlayerComponent's 400px image in a 200px portrait, including its 5% image offset.
                position: frameAsCharacter ? 'absolute' : undefined,
                top: frameAsCharacter ? '-2.5%' : undefined,
                left: frameAsCharacter ? '-50%' : undefined,
                width: frameAsCharacter ? '200%' : '100%',
                height: frameAsCharacter ? '200%' : '100%',
                objectFit: portrait || frameAsCharacter ? 'cover' : 'contain',
                objectPosition: frameAsCharacter ? 'center' : 'center bottom',
                transform: portrait || frameAsCharacter ? undefined : 'scale(1.15)',
                transformOrigin: 'center bottom',
                filter: defeated ? 'grayscale(1)' : undefined,
              }}
              src={portrait || getBattlePortraitImage(fullArt)}
              alt={t(unit.definition.displayName ?? unit.definition.name)}
              decoding="async"
              draggable={false}
            />
            {defeated && (
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  background: '#0006',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="45%"
                  role="img"
                  aria-label={t('Defeated')}
                  style={{
                    color: '#eee',
                    opacity: 0.5,
                    filter: 'drop-shadow(0 2px 3px #000)',
                  }}
                >
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M12 2a9 9 0 0 0-9 9v3a3 3 0 0 0 3 3h1v4h3v-3h1v3h2v-3h1v3h3v-4h1a3 3 0 0 0 3-3v-3a9 9 0 0 0-9-9ZM6 11a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Zm7 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Zm-1 2-2 3h4l-2-3Z"
                  />
                </svg>
              </span>
            )}
          </div>
          <GameTooltip
            placement="avoid"
            placementAnchor={dock}
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{qiLabel}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <svg
              style={{
                position: 'absolute',
                inset: '0',
                overflow: 'visible',
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
              viewBox="0 0 100 100"
              role="meter"
              aria-label={t('Finisher Qi')}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, unit.maxFinisherQi)}
              aria-valuenow={unit.finisherQi}
              aria-valuetext={qiLabel}
              data-ready={unit.maxFinisherQi > 0 && qiPercent === 100}
            >
              <defs>
                <clipPath id={qiClipId}>
                  <rect x={0} y={finisherEnergyTop} width={104} height={100 - finisherEnergyTop} />
                </clipPath>
                <clipPath id={qiTrackClipId}>
                  <path d={finisherEnergyTrack} />
                </clipPath>
                <clipPath id={qiFillClipId}>
                  <rect
                    x={0}
                    y={qiFillTop}
                    width={104}
                    height={qiPercent > 0 ? 100 - qiFillTop : 0}
                    style={{
                      transition: 'y 300ms ease-out, height 300ms ease-out',
                    }}
                  />
                </clipPath>
                <linearGradient
                  id={qiGradientId}
                  x1={0}
                  y1={100}
                  x2={0}
                  y2={finisherEnergyTop}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset={0} stopColor={qiBarColours.dark} />
                  <stop offset={0.3} stopColor={qiBarColours.mid} />
                  <stop offset={0.45} stopColor={qiBarColours.bright} />
                  <stop offset={1} stopColor={qiBarColours.mid} />
                </linearGradient>
                <pattern id={qiTextureId} patternUnits="userSpaceOnUse" width={300} height={300}>
                  <image
                    href={energyOverlay}
                    width={300}
                    height={300}
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <animateTransform
                    attributeName="patternTransform"
                    type="translate"
                    from="0 0"
                    to="-300 0"
                    dur="50s"
                    repeatCount="indefinite"
                  />
                </pattern>
              </defs>
              <g clipPath={`url(#${qiClipId})`}>
                <path
                  style={{
                    fill: '#392911',
                    stroke: 'var(--battle-hud-border)',
                    strokeWidth: 0.5,
                    pointerEvents: 'fill',
                  }}
                  d={finisherEnergyTrack}
                />
                <g clipPath={`url(#${qiTrackClipId})`}>
                  <g clipPath={`url(#${qiFillClipId})`}>
                    <path
                      d={finisherEnergyTrack}
                      fill={`url(#${qiGradientId})`}
                      stroke={qiBarColours.border}
                      strokeWidth={0.5}
                      style={{ pointerEvents: 'fill' }}
                    />
                    <rect
                      width={104}
                      height={100}
                      fill={`url(#${qiTextureId})`}
                      opacity={0.3}
                      style={{ mixBlendMode: 'overlay' }}
                    />
                    <rect
                      y={qiFillTop}
                      width={104}
                      height={0.5}
                      fill={qiBarColours.border}
                      style={{ transition: 'y 300ms ease-out' }}
                    />
                  </g>
                </g>
              </g>
            </svg>
          </GameTooltip>
          <GameTooltip
            placement="avoid"
            placementAnchor={dock}
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {t(battleSchoolLabels[unit.school])} · {t(roleLabels[unit.role])}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <span
              style={{
                position: 'absolute',
                top: '87%',
                left: '50%',
                transform: 'translate(-50%, -50%) scale(1.3)',
                width: '6cqw',
                height: '6cqw',
                borderRadius: '50%',
                padding: '0.7cqw',
                background: schoolBackgrounds[unit.school],
              }}
            >
              <img
                src={roleSymbols[unit.role]}
                style={{
                  width: '100%',
                  height: '100%',
                  filter: roleIconOutline,
                }}
                alt={t(roleLabels[unit.role])}
              />
              <img
                style={{
                  position: 'absolute',
                  inset: '-1.3cqw',
                  width: '8.6cqw',
                  height: '8.6cqw',
                }}
                src={schoolBadges[unit.school]}
                alt={t(battleSchoolLabels[unit.school])}
              />
            </span>
          </GameTooltip>
          <GameIconButton
            style={{
              position: 'absolute',
              top: '87%',
              left: '3cqw',
              transform: 'translateY(-50%)',
              width: '5.6cqw',
              height: '5.6cqw',
              padding: '0.8cqw',
            }}
            tooltip={t('Detailed unit stats')}
            sx={{
              borderColor: 'var(--battle-hud-border)',
              '&::after': { borderColor: '#cead5e66' },
              '&:hover': { borderColor: '#e3c680' },
              '&[aria-expanded="true"], &[aria-expanded="true"]:hover': {
                background: buttonSelectedStyles.background,
              },
            }}
            aria-label={t('Detailed unit stats')}
            aria-expanded={statsOpen}
            aria-controls={statsOpen ? 'battle-unit-stats' : undefined}
            onClick={onStats}
          >
            <AssessmentOutlined style={{ width: '100%', height: '100%' }} />
          </GameIconButton>
          {onReturnToReserves && (
            <GameIconButton
              style={{
                position: 'absolute',
                top: '87%',
                right: '3cqw',
                transform: 'translateY(-50%)',
                width: '5.6cqw',
                height: '5.6cqw',
                padding: '0.8cqw',
              }}
              tooltip={t('Return to reserves')}
              sx={{
                borderColor: 'var(--battle-hud-border)',
                '&::after': { borderColor: '#cead5e66' },
                '&:hover': { borderColor: '#e3c680' },
              }}
              aria-label={t('Return to reserves')}
              onClick={onReturnToReserves}
            >
              <KeyboardReturn style={{ width: '100%', height: '100%' }} />
            </GameIconButton>
          )}
        </div>
        <div
          style={{
            position: 'relative',
            flex: '1',
            minWidth: '0',
            display: 'flex',
            flexDirection: 'column',
            gap: '1cqw',
            marginLeft: `-${portraitPanelOverlap}cqw`,
            padding: '1.5cqw 2cqw 1.5cqw 15cqw',
            border: '1px solid transparent',
          }}
        >
          <BattlePanelCutoutFrame frame={panelFrame} />
          <GameTooltip
            placement="avoid"
            placementAnchor={dock}
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{name}</TooltipLine>
                <TooltipLine>{t(realmToName[unit.definition.realm])}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <div
              style={{
                position: 'absolute',
                zIndex: '2',
                top: '-1cqw',
                transform: 'translateY(-50%)',
                left: `${2 - portraitSize + portraitPanelOverlap}cqw`,
                width: `${portraitSize - 4}cqw`,
                height: '9.5cqw',
                boxSizing: 'border-box',
                padding: '0.5cqw 3.5cqw',
                paddingRight: 'calc(3.5cqw + 5px)',
                fontSize: '128%',
                border: '3px solid var(--battle-hud-border)',
                borderRadius: '25px',
                background: 'var(--battle-hud-paper)',
                boxShadow: '0 0 0 2px #251d10, 0 0 0 4px #ac8d46, inset 0 0 12px #000b',
              }}
            >
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <ResponsiveTypography
                  component="h2"
                  multiline
                  fontSize="100%"
                  sx={{
                    margin: 0,
                    color: 'var(--battle-hud-text)',
                    fontFamily: 'fancyFont',
                    fontWeight: 600,
                    lineHeight: 1.1,
                    textAlign: 'center',
                  }}
                >
                  {name}
                </ResponsiveTypography>
              </div>
              <span
                aria-label={t(realmToName[unit.definition.realm])}
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '-3cqw',
                  transform: 'translateY(-50%)',
                  width: '6cqw',
                  height: '6cqw',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '3px solid var(--battle-hud-border)',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 40% 30%, #44351c, #1a1714 75%)',
                  color: '#f0d494',
                  fontSize: '93.75%',
                  fontWeight: 600,
                  lineHeight: 1,
                  boxShadow:
                    '0 0 0 2px #251d10, 0 0 0 4px #ac8d46, 0 0 8px #ffd70055, inset 0 0 4px #ffe4a044',
                  textShadow: '0 1px 2px #000',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    transform: 'translate(-1px, 1px)',
                  }}
                >
                  {realmToTier[unit.definition.realm]}
                </span>
              </span>
            </div>
          </GameTooltip>
          {counts && (
            <span
              style={{
                position: 'absolute',
                bottom: 'calc(100% + 0.5cqw)',
                right: '0',
                flexShrink: '0',
                fontSize: '68%',
                color: 'var(--battle-hud-muted)',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {t('{deployed} deployed · {available} available', counts)}
            </span>
          )}
          <TutorialWrapper
            elementId={
              unit.rosterUnitId === 'player'
                ? battleTutorialTargets.playerArts
                : battleTutorialTargets.discipleArts
            }
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                gap: '1.25cqw',
              }}
            >
              {battleSlots.map((slot) => {
                const art = unit.definition.arts[slot];
                const state = art && inBattle ? battleArtState(art, unit, time) : undefined;
                const unavailable = state && (state.spent || state.charging || state.defeated);
                const stateLabel = state?.casting
                  ? t('Preparing: {time}s', {
                      time: state.castRemaining.toFixed(1),
                    })
                  : state?.spent
                    ? t('Used this battle')
                    : state && state.cooldownRemaining > 0
                      ? t('{time}s cooldown', {
                          time: state.cooldownRemaining.toFixed(1),
                        })
                      : state?.charging
                        ? t('Charging Finisher Qi')
                        : undefined;
                return (
                  <div
                    key={slot}
                    data-art-slot={slot}
                    style={{
                      display: 'grid',
                      gridTemplateRows: '11.8cqw auto',
                      justifyItems: 'center',
                      alignItems: 'start',
                      gap: '0.7cqw',
                      minWidth: '0',
                      color: battleArtSlotColours[slot],
                      filter: defeated ? 'grayscale(1)' : undefined,
                    }}
                  >
                    <GameTooltip
                      disabled={!art}
                      placement="avoid"
                      placementAnchor={dock}
                      provider={() =>
                        art ? (
                          <BattleArtTooltip art={art} unit={unit} />
                        ) : (
                          <GameTooltipBox>
                            <TooltipLine>{t('No art equipped')}</TooltipLine>
                          </GameTooltipBox>
                        )
                      }
                    >
                      <Box
                        component="span"
                        role="img"
                        aria-disabled={!art || undefined}
                        tabIndex={art ? 0 : undefined}
                        style={{ position: 'relative', aspectRatio: '1' }}
                        onMouseEnter={() =>
                          art &&
                          onRangePreview?.(unit.rosterUnitId, getBattleTargetRange(art.targetting))
                        }
                        onMouseLeave={() => onRangePreview?.(undefined)}
                        onFocus={() =>
                          art &&
                          onRangePreview?.(unit.rosterUnitId, getBattleTargetRange(art.targetting))
                        }
                        onBlur={() => onRangePreview?.(undefined)}
                        data-casting={state?.casting || undefined}
                        data-unavailable={unavailable || undefined}
                        sx={{
                          display: 'inline-flex',
                          width: '11.8cqw',
                          height: '11.8cqw',
                          flexShrink: 0,
                          cursor: 'default',
                          '&:focus-visible': {
                            outline: '1px solid #eed48c',
                            outlineOffset: 2,
                          },
                        }}
                        aria-label={[
                          t(battleSlotLabels[slot]),
                          art ? t(art.displayName ?? art.name) : t('No art equipped'),
                          stateLabel,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      >
                        <BattleArtIcon
                          type={slot}
                          icon={art?.icon}
                          school={art?.school}
                          size="100%"
                          casting={state?.casting}
                          unavailable={!art || unavailable}
                        />
                        {state && !state.casting && state.cooldownRemaining > 0 && !state.spent && (
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              inset: '5px',
                              display: 'grid',
                              placeItems: 'center',
                              color: 'white',
                              fontFamily: 'inherit',
                              fontSize: '100%',
                              fontWeight: '700',
                              textShadow: '0 1px 3px #000, 0 0 4px #000',
                              pointerEvents: 'none',
                              background: `conic-gradient(#000b ${state.cooldownProgress * 360}deg, transparent 0deg)`,
                            }}
                          >
                            <span>
                              {state.cooldownRemaining < 10
                                ? state.cooldownRemaining.toFixed(1)
                                : Math.ceil(state.cooldownRemaining)}
                            </span>
                          </span>
                        )}
                        {state?.casting && (
                          <>
                            <svg
                              style={{
                                position: 'absolute',
                                inset: '0',
                                width: '100%',
                                height: '100%',
                                fill: 'none',
                                strokeWidth: '6',
                                pointerEvents: 'none',
                              }}
                              viewBox="0 0 100 100"
                              aria-hidden="true"
                            >
                              <path
                                style={{ stroke: '#281e10dd' }}
                                d="M 50 3 H 97 V 97 H 3 V 3 H 50"
                              />
                              <path
                                style={{
                                  stroke: '#ffe69a',
                                  filter: 'drop-shadow(0 0 2px #ffd54a)',
                                }}
                                d="M 50 3 H 97 V 97 H 3 V 3 H 50"
                                pathLength={100}
                                strokeDasharray={`${state.castProgress * 100} 100`}
                              />
                            </svg>
                            <span
                              style={{
                                position: 'absolute',
                                bottom: '6px',
                                left: '5px',
                                right: '5px',
                                color: '#fff1cb',
                                background: '#161009bb',
                                fontSize: '66.67%',
                                lineHeight: '1.5',
                                textAlign: 'center',
                                pointerEvents: 'none',
                              }}
                              aria-hidden="true"
                            >
                              {t('{time}s', { time: state.castRemaining.toFixed(1) })}
                            </span>
                          </>
                        )}
                        {state?.spent && (
                          <span
                            style={{
                              position: 'absolute',
                              inset: '5px',
                              display: 'grid',
                              placeItems: 'center',
                              color: 'white',
                              fontFamily: 'inherit',
                              fontSize: '66.67%',
                              fontWeight: '700',
                              textShadow: '0 1px 3px #000, 0 0 4px #000',
                              pointerEvents: 'none',
                            }}
                            aria-hidden="true"
                          >
                            {t('Used')}
                          </span>
                        )}
                      </Box>
                    </GameTooltip>
                    <span
                      style={{
                        display: 'block',
                        width: '100%',
                        fontSize: '76%',
                        lineHeight: '1.4',
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t(battleSlotLabels[slot])}
                    </span>
                  </div>
                );
              })}
            </div>
          </TutorialWrapper>
          <div style={{ display: 'grid', gap: '3px' }}>
            <BattleBuffBar unit={unit} snapshot={snapshot} time={time} />
            <BattleHealthBar unit={unit} portrait={portraitFrame} panel={panelFrame} />
          </div>
        </div>
      </Box>
    </div>
  );
}
