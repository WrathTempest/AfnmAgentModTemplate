import { Box } from '@mui/material';
import React, { useContext } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { PlayerEntity } from '../../types/entity';
import { getFullItem } from '../../util/getFullItem';
import { useActivePlayerPosePack } from '../hooks/useActivePlayerPosePack';
import { AvatarCanvas } from './AvatarCanvas';

interface PlayerImageComponentProps {
  player: PlayerEntity;
  size?: string;
  disableEquipmentRender?: boolean;
  disableBreathing?: boolean;
  /** Use the supersampled avatar renderer for large portraits. */
  supersampled?: boolean;
  /** Extra zoom for small portrait slots that need to focus on the player's head. */
  portraitZoom?: number;
  /** Downward adjustment for small portrait slots. */
  portraitOffsetY?: number;
  className?: string;
  top?: string;
  left?: string;
  /**
   * Extra local variables exposed to pose-variant conditions. Pass live
   * combat/crafting variables here when the caller has them so a variant can
   * react to e.g. `hp`, `pool`, or any active buff name. Merged with game
   * flags by `useActivePlayerPosePack`; locals win on collision.
   */
  localVariables?: Record<string, number>;
}

export const PlayerImageComponent: React.FC<PlayerImageComponentProps> = ({
  player,
  size = '200px',
  disableEquipmentRender = false,
  disableBreathing = false,
  supersampled = false,
  portraitZoom,
  portraitOffsetY = 0,
  className,
  top,
  left,
  localVariables,
}) => {
  const vfxContext = useContext(VfxContext);
  const posePack = useActivePlayerPosePack(player, localVariables);

  // Don't render equipment in accessibility mode or when explicitly disabled
  const shouldRenderEquipment = !vfxContext.accessibilityMode && !disableEquipmentRender;

  // Get equipped artifacts (filter out undefined)
  const equippedArtifacts = shouldRenderEquipment
    ? player.artefacts.filter(Boolean).map((desc) => getFullItem(desc))
    : [];

  // Get equipped talismans (filter out undefined)
  const equippedTalismans = shouldRenderEquipment
    ? player.talismans.filter(Boolean).map((desc) => getFullItem(desc))
    : [];

  // Honour any active pose variant (e.g. wounded) for the base portrait.
  const baseImage = posePack.idle;
  const imageOffset = posePack.idleOffset;
  const shiftX = `calc(${imageOffset?.x ?? 0} * var(--pose-offset-unit, 1px))`;
  const shiftY = `calc(${imageOffset?.y ?? 0} * var(--pose-offset-unit, 1px) + ${portraitOffsetY}px)`;
  const imageFit = player.customImages || player.customImagePath ? 'contain' : 'cover';
  const imageStyle: React.CSSProperties = {
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: imageFit,
    transformOrigin: portraitZoom ? 'center 18%' : 'center center',
    transform: `translate(${shiftX}, ${shiftY}) scale(${portraitZoom ? Math.max(posePack.idleScale, 1) * portraitZoom : posePack.idleScale}) scaleX(${posePack.flipX ? -1 : 1})`,
  };

  // Animation for breathing
  const breathingAnimation = !disableBreathing
    ? 'playerBreathing 4s infinite ease-in-out'
    : undefined;

  // Create floating artifacts behind the player
  const createFloatingArtifacts = () => {
    return equippedArtifacts.map((artifact, index) => {
      // Position artifacts behind player's shoulders - left, right, left pattern
      const isLeft = index % 2 === 0;
      const shoulderOffset = Math.floor(index / 2) * 15; // Stagger additional artifacts

      const x = isLeft ? 35 + shoulderOffset : 65 - shoulderOffset; // Left/right shoulders
      const y = 45 + index * 3; // Slightly staggered down behind back

      return (
        <Box
          key={`artifact-${artifact.name}-${index}`}
          style={{
            animation: `artifactFloat ${4 + index * 0.5}s infinite ease-in-out`,
            animationDelay: `${index * 0.3}s`,
            left: `${x}%`,
            top: `${y}%`,
          }}
          sx={{
            position: "absolute",
            width: '40%',
            height: '40%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

            '@keyframes artifactFloat': {
              '0%': {
                transform: 'translate(-50%, -50%) translateY(0px) rotate(0deg)',
              },
              '50%': {
                transform: 'translate(-50%, -50%) translateY(-4px) rotate(1deg)',
              },
              '100%': {
                transform: 'translate(-50%, -50%) translateY(0px) rotate(0deg)',
              },
            }
          }}>
          <Box
            component="img"
            src={artifact.icon}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />
        </Box>
      );
    });
  };

  // Create belt-worn talismans around the player's waist
  const createBeltTalismans = () => {
    return equippedTalismans.map((talisman, index) => {
      // Position talismans in a belt around the player's middle
      const totalTalismans = equippedTalismans.length;
      const angleStep = Math.min(25, 150 / Math.max(1, totalTalismans - 1)); // Max 25 degrees apart
      const startAngle = -(angleStep * (totalTalismans - 1)) / 2; // Center the belt
      const angle = startAngle + index * angleStep;

      const radians = (angle * Math.PI) / 180;
      const distance = 0.3; // Distance from center (closer to player)
      const x = 52 + distance * 75 * Math.sin(radians);

      return (
        <Box
          key={`talisman-${talisman.name}-${index}`}
          style={{
            left: `${x}%`,
          }}
          sx={{
            position: "absolute",
            top: "39%",
            width: '8%',
            height: '8%',
            transform: 'translateX(-50%)',

            // In front of player image
            zIndex: 3
          }}>
          <Box
            component="img"
            src={talisman.icon}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />
        </Box>
      );
    });
  };

  return (
    <Box
      className={className}
      style={{
        width: size,
        height: size,
        top: `calc(${top ?? '0px'} + ${size} * 0.05)`,
        left: left,
      }}
      sx={{
        position: "relative",
        overflow: 'hidden',
        borderRadius: '50%',
        imageRendering: 'smooth',

        '@keyframes playerBreathing': {
          '0%': {
            transform: 'scale(1)',
          },
          '25%': {
            transform: 'scale(1.01)',
          },
          '30%': {
            transform: 'scale(1.01)',
          },
          '60%': {
            transform: 'scale(1)',
          },
          '100%': {
            transform: 'scale(1)',
          },
        }
      }}>
      {/* Floating artifacts behind player */}
      {shouldRenderEquipment && createFloatingArtifacts()}
      {/* Player and equipment container that breathes together */}
      <Box
        style={{
          animation: breathingAnimation,
        }}
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%"
        }}>
        {/* Main player image */}
        {supersampled ? (
          <AvatarCanvas
            currentImage={baseImage}
            allImages={[baseImage]}
            fadeDurationMs={0}
            canvasStyle={{ ...imageStyle, borderRadius: 0 }}
          />
        ) : (
          <Box
            aria-hidden="true"
            component="img"
            style={imageStyle}
            src={baseImage}
            sx={{
              position: "absolute",
              imageRendering: 'smooth'
            }} />
        )}

        {/* Belt talismans in front of player */}
        {shouldRenderEquipment && createBeltTalismans()}
      </Box>
    </Box>
  );
};

export default PlayerImageComponent;
