import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Avatar, Box, styled, Typography } from '@mui/material';
import { NodeProps, Handle, Position, useStore, type ReactFlowState } from 'reactflow';
import {
  Character,
  CharacterRelationship,
  CompressionAltarBuilding,
  GameLocation,
  LocationMapEvent,
  relationshipBorderColour,
  SoundEffectName,
  SoulShardDelveBuilding,
} from '../../types';
import { ReactNode, useCallback, useMemo } from 'react';
import { FallenStar } from '../../types/fallenStar';
import { createRelationshipCrosshatch } from '../../util/crosshatchPatterns';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { t, tr } from '../../util/translation';
import { buildingTypeIcon } from '../../data/locations/buildingTypeIcon';
import { buildingBorderColors } from '../location/buildingBorderColors';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getAltarRewardText } from '../compressionAltar/getAltarRewardText';
import { getLocationSize } from '../../util/getLocationSize';
import { mapSpriteOutline } from './mapSpriteOutline';
import { getMapSpriteImage, useSmallMapSprites } from './mapSpriteImages';
import { canUseMapIconThumbnail, getMapLocationIcon } from './mapLocationIcons';

export interface LocationNodeProps {
  location: GameLocation;
  isCurrent: boolean;
  center: ReactNode | undefined;
  mapEvent: LocationMapEvent | undefined;
  mapEvents?: LocationMapEvent[];
  characters: { character: Character; relationship: CharacterRelationship }[];
  notifyCharacters: string[];
  hasEvents: boolean;
  hasCullEnemies: boolean;
  herbFieldStatus?: { harvestableCount: number; daysRemaining: number };
  fallenStar?: { star: FallenStar; threatPercentage: number };
  state: 'current' | 'next' | 'far';
  showPrompt: boolean;
  promptDelay: string | undefined;
  onClick: () => void;
  onContextMenu?: (event: React.MouseEvent) => void;
  playSfx: (effect: SoundEffectName) => void;
  altarBuilding?: CompressionAltarBuilding;
  soulShardDelveBuilding?: SoulShardDelveBuilding;
}

const PulsingDot = styled(Box)(() => ({
  position: 'fixed',
  border: '4px solid gold',
  borderRadius: '50%',
  content: '""',
  pointerEvents: 'none',
  animation: 'expand 1.2s infinite ease-in-out',
  '@keyframes expand': {
    '0%': {
      transform: 'scale3d(3.5,3.5,1)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale3d(0.8,0.8,1)',
      opacity: 0,
    },
  },
}));

const MapMarkerFrame = styled('div')(() => ({
  position: 'absolute',
  zIndex: 2000,
  width: '100%',
  height: '100%',
  borderRadius: '50%',
  background: `
    radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 30%),
    radial-gradient(circle at 70% 70%, rgba(0, 0, 0, 0.1) 0%, transparent 30%)
  `,
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: '-5px',
    borderRadius: '50%',
    background: `
      conic-gradient(
        from 0deg,
        rgba(139, 115, 85, 0.6) 0deg,
        rgba(101, 67, 33, 0.8) 90deg,
        rgba(139, 115, 85, 0.6) 180deg,
        rgba(101, 67, 33, 0.8) 270deg,
        rgba(139, 115, 85, 0.6) 360deg
      )
    `,
    padding: '2px',
    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '-8px',
    borderRadius: '50%',
    border: '2px solid rgba(246, 218, 145, 0.82)',
    boxShadow: '0 3px 10px rgba(32, 20, 10, 0.55)',
    // Keep the cast shadow on a stable layer while React Flow translates the map.
    transform: 'translateZ(0)',
    backfaceVisibility: 'hidden',
  },
}));

interface AltarMapIconProps {
  location: GameLocation;
  altarBuilding: CompressionAltarBuilding;
}

const AltarMapIcon: React.FC<AltarMapIconProps> = ({ location, altarBuilding }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const beatenAltars = breakthrough.coreFormation?.beatenAltars ?? [];
  const isThisAltarBeaten = beatenAltars.includes(location.name);

  const rewardLine = getAltarRewardText(altarBuilding.breakthroughReward);

  // A beaten altar is spent for good, so it no longer offers anything. Hide its
  // map marker entirely; the player must seek out a fresh altar.
  if (isThisAltarBeaten) {
    return null;
  }

  return (
    <Box
      sx={{
        zIndex: 1001,
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t('Compression Altar', {}, 'building')}
            </Typography>
            <TooltipLine>
              {parseTooltipLine(
                t('The altar has: <name>{buff}</name>', {
                  buff: altarBuilding.buff.displayName ?? altarBuilding.buff.name,
                }),
              )}
            </TooltipLine>
            <TooltipLine>
              {parseTooltipLine(
                t('The altar grants: <name>{buff}</name>', {
                  buff: rewardLine,
                }),
              )}
            </TooltipLine>
            <BuffTooltip
              buff={{
                ...altarBuilding.buff,
                stacks: (breakthrough.coreFormation?.compressions ?? 0) + 1,
              }}
              additionalTooltip={tr(
                'This is a buff carried by the <name>Unformed Core</name> when you compress your core at this altar',
              )}
              entity={getPlayerCombatEntity()}
            />
          </GameTooltipBox>
        )}
      >
        <Avatar
          src={buildingTypeIcon.altar}
          sx={{
            background: 'rgb(30,30,30)',
            border: `2px solid ${buildingBorderColors.altar}`,
            p: '5px',
            boxSizing: 'border-box',
            '& img': { objectFit: 'contain' },
            width: 40,
            height: 40,
          }}
        />
      </GameTooltip>
    </Box>
  );
};

interface SoulShardMapIconProps {
  soulShardDelveBuilding: SoulShardDelveBuilding;
}

/** Small top-right badge shown on locations whose soul shard delve the player has
 *  already entered once. Rendered in the same anchor point as the compression
 *  altar icon so the player can spot known shard sites from the world map. */
const SoulShardMapIcon: React.FC<SoulShardMapIconProps> = ({ soulShardDelveBuilding }) => {
  const progression = useSelector(
    (state: RootState) => state.soulShardDelve.progression?.[soulShardDelveBuilding.delveKey],
  );

  // Only show once the player has started at least one delve in this location
  // (the `hasEnteredRun` flag flips on run start in `soulShardDelveSlice.startRun`).
  if (!progression?.hasEnteredRun) {
    return null;
  }

  const icon = buildingTypeIcon.soulShardDelve;

  const tooltipContent = (
    <GameTooltipBox>
      <Typography
        sx={{
          fontSize: '200%',
          fontWeight: 600,
        }}
      >
        {t('Soul Shard', {}, 'building')}
      </Typography>
      <TooltipLine>{t('A soul shard delve has been discovered at this location.')}</TooltipLine>
    </GameTooltipBox>
  );

  return (
    <Box
      sx={{
        zIndex: 1001,
      }}
    >
      <GameTooltip provider={() => tooltipContent}>
        <Avatar
          src={icon}
          sx={{
            background: 'rgb(30,30,30)',
            border: `2px solid ${buildingBorderColors.soulShardDelve}`,
            p: '5px',
            boxSizing: 'border-box',
            '& img': { objectFit: 'contain' },
            width: 40,
            height: 40,
          }}
        />
      </GameTooltip>
    </Box>
  );
};

interface CharacterClusterOffset {
  depth: number;
  x: number;
  y: number;
}

function stringHash(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function seededUnit(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createCharacterScatter(
  count: number,
  locationName: string,
  locationSize: number,
): CharacterClusterOffset[] {
  if (count === 0) return [];

  const offsets: CharacterClusterOffset[] = [];
  const seed = stringHash(locationName);
  const locationRadius = locationSize / 2;
  const baseHalfWidth = 37.5;
  const baseHalfHeight = 18;
  const baseClearance = 5;
  const desiredArcSpacing = 82;
  const firstAngle = Math.PI + 0.06;
  const lastAngle = (Math.PI * 5) / 3 - 0.06;
  const capacityRadius = locationRadius + (baseHalfWidth + baseHalfHeight) / 2 + baseClearance;
  const arcSpan = lastAngle - firstAngle;
  const arcCapacity = Math.max(2, Math.floor((arcSpan * capacityRadius) / desiredArcSpacing) + 1);
  const arcCount = Math.min(Math.max(3, arcCapacity), count);

  const addOffset = (angle: number, extraRadius: number): void => {
    const baseRadius = Math.sqrt(
      (baseHalfWidth * Math.cos(angle)) ** 2 + (baseHalfHeight * Math.sin(angle)) ** 2,
    );
    const radius = locationRadius + baseRadius + baseClearance + extraRadius;
    const y = Math.sin(angle) * radius;

    offsets.push({
      x: locationRadius + Math.cos(angle) * radius,
      y,
      depth: Math.round(y),
    });
  };

  for (let slot = 0; slot < arcCount; slot += 1) {
    const arcSpacing =
      arcCount === 3
        ? Math.min(0.7, Math.max(0.45, desiredArcSpacing / capacityRadius))
        : Math.min(0.56, desiredArcSpacing / capacityRadius);
    const groupArcSpan = Math.min(arcSpan, arcSpacing * Math.max(0, arcCount - 1));
    // Every row starts at the lower-left anchor, keeping its first character
    // just above the location label before the row climbs across the arc.
    const groupStart = firstAngle;
    const arcPosition = arcCount === 1 ? 0 : slot / (arcCount - 1);
    const arcBow = Math.sin(Math.PI * arcPosition) * 20;
    addOffset(groupStart + arcPosition * groupArcSpan, arcBow);
  }

  const overlapsExistingBase = (x: number, y: number): boolean =>
    offsets.some((offset) => {
      const horizontalDistance = (x - offset.x) / (baseHalfWidth * 2 + 7);
      const verticalDistance = (y - offset.y) / (baseHalfHeight * 2 + 7);
      return horizontalDistance ** 2 + verticalDistance ** 2 < 1;
    });

  while (offsets.length < count) {
    const index = offsets.length;
    let chosenAngle = (firstAngle + lastAngle) / 2;
    let chosenExtraRadius = 0;
    let chosenScore = Number.POSITIVE_INFINITY;
    const overflowIndex = index - arcCount;
    const overflowRowCapacity = Math.max(
      2,
      Math.floor((arcSpan * (capacityRadius + 40)) / desiredArcSpacing) + 1,
    );
    const overflowRow = Math.floor(overflowIndex / overflowRowCapacity);
    const overflowSlot = overflowIndex % overflowRowCapacity;
    const overflowPosition =
      overflowRowCapacity === 1 ? 0 : overflowSlot / (overflowRowCapacity - 1);
    const targetAngle = firstAngle + overflowPosition * arcSpan;
    const targetExtraRadius = 28 + overflowRow * 40;

    for (
      let expansion = 0;
      expansion < 8 && chosenScore === Number.POSITIVE_INFINITY;
      expansion += 1
    ) {
      const maximumExtraRadius = 52 + expansion * 40;

      for (let attempt = 0; attempt < 160; attempt += 1) {
        const candidateSeed = seed + index * 1009 + expansion * 257 + attempt * 37;
        const angle = firstAngle + seededUnit(candidateSeed) * arcSpan;
        const extraRadius = 18 + seededUnit(candidateSeed + 11) * maximumExtraRadius;
        const baseRadius = Math.sqrt(
          (baseHalfWidth * Math.cos(angle)) ** 2 + (baseHalfHeight * Math.sin(angle)) ** 2,
        );
        const radius = locationRadius + baseRadius + baseClearance + extraRadius;
        const x = locationRadius + Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        if (overlapsExistingBase(x, y)) continue;

        const angleDistance = Math.abs(angle - targetAngle);
        const score =
          angleDistance * 180 +
          Math.abs(extraRadius - targetExtraRadius) +
          seededUnit(candidateSeed + 23) * 14;
        if (score < chosenScore) {
          chosenAngle = angle;
          chosenExtraRadius = extraRadius;
          chosenScore = score;
        }
      }
    }

    addOffset(chosenAngle, chosenExtraRadius);
  }

  return offsets;
}

export function LocationNode({ data }: NodeProps<LocationNodeProps>) {
  const { flags } = useGameFlags();

  const size = getLocationSize(data.location);
  const smallSprites = useSmallMapSprites();
  const fallenStarThumbnail = useStore((state) =>
    canUseMapIconThumbnail(80, state.transform[2], window.devicePixelRatio),
  );
  // Subscribe to the resolution boundary, not every fractional zoom update.
  const thumbnail = useStore(
    useCallback(
      (state: Pick<ReactFlowState, 'transform'>) =>
        canUseMapIconThumbnail(
          Math.max(size, data.mapEvent ? 200 : 0),
          state.transform[2],
          window.devicePixelRatio,
        ),
      [size, data.mapEvent],
    ),
  );
  const calculatePosition = (angle: number): { left: string; top: string } => {
    const radians = angle * (Math.PI / 180);

    const x = size * Math.cos(radians) * 0.5 + size * 0.5;
    const y = size * Math.sin(radians) * 0.5 + size * 0.5;

    return {
      left: x + 'px',
      top: y + 'px',
    };
  };

  const characterScatter = useMemo(
    () => createCharacterScatter(data.characters.length, data.location.name, size),
    [data.characters.length, data.location.name, size],
  );

  const mapEvents = data.mapEvents ?? (data.mapEvent ? [data.mapEvent] : []);
  const groupedEvents = mapEvents.length > 1;
  const eventSpriteSize = groupedEvents ? 117 : 200;
  const eventFrameHeight = groupedEvents ? 138 : 200;
  const eventBaseWidth = groupedEvents ? 75 : 120;
  const eventBaseHeight = groupedEvents ? 36 : 48;
  const eventBaseCenterFromBottom = 3 + eventBaseHeight / 2;
  let eventAngle = Math.PI / 12;
  const eventPositions = mapEvents.map((event, index) => {
    const scale = event.mapIconScale ?? 1;
    const radius = size / 2 + (eventBaseWidth * scale) / 2 + 8;
    if (index > 0) {
      const previousScale = mapEvents[index - 1].mapIconScale ?? 1;
      const previousRadius = size / 2 + (eventBaseWidth * previousScale) / 2 + 8;
      const spacing = (82 * (previousScale + scale)) / 2 + 4;
      eventAngle -= spacing / ((previousRadius + radius) / 2);
    }
    const y = Math.sin(eventAngle) * radius;
    return {
      x: size / 2 + Math.cos(eventAngle) * radius,
      y: size / 2 + y,
      depth: Math.round(y),
    };
  });

  return (
    <TutorialWrapper elementId={data.location.name}>
      <Box
        data-controller-context-label={data.onContextMenu ? t('Travel') : undefined}
        role="button"
        tabIndex={0}
        onClick={data.onClick}
        onContextMenu={(event) => {
          if (data.onContextMenu) {
            event.preventDefault();
            data.onContextMenu(event);
          }
        }}
        className="nodrag"
        onMouseEnter={() => {
          data.playSfx('Hover');
        }}
        style={cssVariableStyle({
          '--afnm-finish-locationnode-14-0':
            data.state === 'current' ? 'shimmer 3s infinite' : 'none',
          '--afnm-locationnode-14-0':
            data.state === 'current'
              ? '4px solid rgba(62, 38, 16, 0.95)'
              : '3px solid rgba(246, 222, 158, 0.9)',
          '--afnm-locationnode-14-1':
            data.state === 'current'
              ? 'inset 0 2px 8px rgba(0,0,0,0.32), 0 5px 14px rgba(28,17,8,0.72), 0 0 22px rgba(246,200,79,0.55)'
              : 'inset 0 2px 5px rgba(0,0,0,0.24), 0 4px 11px rgba(28,17,8,0.62)',
          border:
            data.state === 'current'
              ? '6px solid #f3c84f'
              : data.state === 'next'
                ? '5px solid #694622'
                : '4px solid #51371f',
        })}
        sx={{
          position: 'relative',
          backfaceVisibility: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          outline: 'var(--afnm-locationnode-14-0)',
          outlineOffset: '1px',

          background: `
          radial-gradient(circle at 30% 30%, rgba(255, 250, 229, 0.3) 0%, transparent 40%),
          radial-gradient(circle, rgba(247, 237, 210, 0.98) 0%, rgba(222, 202, 165, 0.96) 45%, rgba(184, 157, 116, 0.94) 100%)
        `,

          borderRadius: '50%',
          boxShadow: 'var(--afnm-locationnode-14-1)',

          '&::before': {
            content: '""',
            position: 'absolute',
            inset: '-2px',
            borderRadius: '50%',
            background:
              'linear-gradient(45deg, transparent, rgba(255, 248, 220, 0.3), transparent)',
            animation: 'var(--afnm-finish-locationnode-14-0)',
          },

          '@keyframes shimmer': {
            '0%, 100%': {
              transform: 'rotate(0deg)',
            },
            '50%': {
              transform: 'rotate(180deg)',
            },
          },

          '&:hover': {
            borderColor: '#f3c84f',
            transform: 'translateY(-2px)',
            boxShadow:
              'inset 0 2px 8px rgba(0,0,0,0.3), 0 7px 18px rgba(28,17,8,0.75), 0 0 25px rgba(246,200,79,0.5)',
            '& .location-character-marker': {
              transform: 'translate(-50%, -115px)',
            },
          },

          '&:focus-visible': {
            outline: '4px solid #fff0a8',
            outlineOffset: '4px',
          },
        }}
      >
        {data.showPrompt && (
          <PulsingDot
            sx={{
              position: 'absolute',
              zIndex: 2400,
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
            }}
            style={{
              animationDelay: data.promptDelay,
            }}
          />
        )}
        {data.fallenStar && (
          <>
            <Box
              component="img"
              src={getMapLocationIcon(data.fallenStar.star.image, fallenStarThumbnail)}
              decoding="async"
              sx={{
                position: 'absolute',
                top: '-60px',
                left: '50%',
                width: '80px',
                height: '80px',
                filter: 'drop-shadow(0px 0px 8px red)',
                transform: 'translateX(-50%)',
                zIndex: 2400,
                animation: 'starPulse 2s infinite',

                '@keyframes starPulse': {
                  '0%': {
                    filter: 'drop-shadow(0px 0px 8px rgba(255, 0, 0, 0))',
                  },
                  '20%': {
                    filter: 'drop-shadow(0px 0px 12px rgba(255, 0, 0, 0.5))',
                  },
                  '80%': {
                    filter: 'drop-shadow(0px 0px 16px rgba(255, 0, 0, 0.5))',
                  },
                  '100%': {
                    filter: 'drop-shadow(0px 0px 20px rgba(255, 0, 0, 0))',
                  },
                },
              }}
            />
            <Typography
              sx={{
                fontSize: '120%',
                fontWeight: 600,
                color: '#ff9175',
                position: 'absolute',
                top: '-20px',
                left: '50%',

                textShadow:
                  '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',

                transform: 'translateX(-50%)',
                zIndex: 2400,
              }}
            >
              {t('{percent}%', { percent: data.fallenStar.threatPercentage })}
            </Typography>
          </>
        )}
        {data.hasCullEnemies && (
          <Box
            sx={{
              position: 'absolute',
              zIndex: 2200,
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '4px solid red',
              opacity: 0.8,
            }}
          />
        )}
        <Handle type="source" position={Position.Top} />
        <Handle type="target" position={Position.Top} />
        <MapMarkerFrame />
        <div className="location-marker-content">
          <div
            className="location-marker-icon-frame"
            style={{
              height: size + 'px',
              width: size + 'px',
            }}
          >
            <img
              aria-hidden="true"
              alt=""
              className="location-marker-icon"
              src={getMapLocationIcon(data.location.icon, thumbnail)}
              decoding="async"
            />
          </div>
          {data.herbFieldStatus && (
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                top: -12,
                right: -28,
                zIndex: 2400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                px: '7px',
                py: '3px',
                borderRadius: '999px',
                border: '1px solid #3b260b',
                backgroundColor: 'rgba(36, 22, 8, 0.96)',
                boxShadow: '0 2px 5px rgba(0, 0, 0, 0.8)',
                color: '#ffd54f',
                fontSize: '130%',
                fontWeight: 700,
                lineHeight: 1,
                textShadow: '1px 1px 2px #000',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              <span>{Math.floor(data.herbFieldStatus.harvestableCount)}✓</span>
              {data.herbFieldStatus.daysRemaining > 0 && (
                <span style={{ color: '#f4e8c8' }}>
                  {Math.floor(data.herbFieldStatus.daysRemaining)}⌛
                </span>
              )}
            </Box>
          )}
          <div className="location-marker-overlay">
            <div className="location-marker-spacer" />
            {data.hasEvents && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'absolute',
                  left: 0,
                  bottom: '44px',
                  width: '100%',
                }}
              >
                <Typography
                  aria-hidden="true"
                  sx={{
                    color: 'red',
                    fontWeight: 600,
                    fontSize: '500%',
                    whiteSpace: 'nowrap',
                    lineHeight: '50px',
                    zIndex: 1000,

                    textShadow:
                      '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
                  }}
                >
                  {t('!')}
                </Typography>
              </Box>
            )}
            {data.center ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'absolute',
                  left: 0,
                  bottom: '28px',
                  width: '100%',
                }}
              >
                {data.center}
              </Box>
            ) : null}
          </div>
        </div>
        <div className="location-marker-label">
          <p id="locationName">{t(data.location.displayName ?? data.location.name)}</p>
        </div>
        {data.altarBuilding && (
          <Box
            style={{
              ...calculatePosition(-45),
            }}
            sx={{
              position: 'absolute',
              zIndex: 2200,
              transform: 'translate3d(-50%, -50%, 0)',
            }}
          >
            <AltarMapIcon location={data.location} altarBuilding={data.altarBuilding} />
          </Box>
        )}
        {data.soulShardDelveBuilding && (
          <Box
            style={{
              ...calculatePosition(-45),
            }}
            sx={{
              position: 'absolute',
              zIndex: 2200,
              transform: 'translate3d(-50%, -50%, 0)',
            }}
          >
            <SoulShardMapIcon soulShardDelveBuilding={data.soulShardDelveBuilding} />
          </Box>
        )}
        {mapEvents.map((mapEvent, index) => (
          <Box
            key={mapEvent.name}
            aria-hidden="true"
            style={{
              top: groupedEvents
                ? eventPositions[index].y - eventFrameHeight + eventBaseCenterFromBottom
                : undefined,
              bottom: groupedEvents ? undefined : size * 0.25,
              left: groupedEvents
                ? eventPositions[index].x - eventSpriteSize / 2
                : size + 15,
              zIndex: 2200 + (groupedEvents ? eventPositions[index].depth : 0),
              transform: `scale(${mapEvent.mapIconScale ?? 1})`,
              transformOrigin: `${groupedEvents ? eventSpriteSize / 2 : eventBaseWidth / 2}px ${eventFrameHeight - eventBaseCenterFromBottom}px`,
            }}
            sx={{
              width: eventSpriteSize,
              height: eventFrameHeight,
              position: 'absolute',
              zIndex: 2200,
              pointerEvents: 'none',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: eventBaseWidth,
                height: eventBaseHeight,
                left: groupedEvents ? '50%' : 0,
                transform: groupedEvents ? 'translate3d(-50%, 0, 0)' : 'translateZ(0)',
                backfaceVisibility: 'hidden',
                bottom: '3px',
                overflow: 'hidden',
                borderRadius: '50%',
                backgroundColor: 'red',

                backgroundImage: `
                radial-gradient(
                  ellipse at 45% 35%,
                  rgba(255, 244, 204, 0.18) 0%,
                  transparent 62%
                ),
                linear-gradient(
                  180deg,
                  rgba(38, 27, 18, 0.48) 0%,
                  rgba(19, 13, 9, 0.66) 100%
                )
              `,

                border: '4px solid #d4af37',
                outline: '3px solid red',
                outlineOffset: '-7px',

                boxShadow: `inset 0 2px 4px rgba(0, 0, 0, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                0 0 7px rgba(212, 175, 55, 0.55),
                0 5px 6px rgba(0, 0, 0, 0.5)`,
              }}
            />
            <Box
              aria-hidden="true"
              component="img"
              src={getMapLocationIcon(mapEvent.image, thumbnail)}
              decoding="async"
              style={{
                filter: mapSpriteOutline,
                transform: groupedEvents ? 'translateZ(0)' : 'translate3d(-15%, 0, 0)',
                backfaceVisibility: 'hidden',
              }}
              sx={{
                width: eventSpriteSize,
                height: eventSpriteSize,
                position: 'absolute',
                left: 0,
                bottom: groupedEvents ? 18 : 20,
                objectFit: 'contain',
                objectPosition: 'center bottom',
                zIndex: 1,
              }}
            />
          </Box>
        ))}
        {data.characters.map((e, i) => {
          const clusterOffset = characterScatter[i];
          const colour = relationshipBorderColour[e.relationship];
          return (
            <div
              aria-hidden="true"
              className="location-character-marker"
              key={e.character.name}
              style={{
                zIndex: 1600 + clusterOffset.depth,
                left: `${clusterOffset.x - 5}px`,
                top: `${size * 0.5 + clusterOffset.y}px`,
              }}
            >
              {data.notifyCharacters.includes(e.character.name) && (
                <div className="location-character-notification">
                  <p>{t('!')}</p>
                </div>
              )}
              <div className="location-character-sprite-frame">
                <div
                  className="character location-character-base"
                  style={cssVariableStyle({
                    '--afnm-locationnode-46-0': createRelationshipCrosshatch(colour),
                    backgroundColor: colour,
                    outline: `3px solid ${colour}`,
                  })}
                />
                <img
                  alt=""
                  className="location-character-sprite"
                  src={getMapSpriteImage(
                    getCharacterVisuals(e.character, flags).image,
                    smallSprites,
                  )}
                  decoding="async"
                  style={{ filter: mapSpriteOutline }}
                />
              </div>
            </div>
          );
        })}
      </Box>
    </TutorialWrapper>
  );
}
