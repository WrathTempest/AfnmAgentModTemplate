import React, { useMemo } from 'react';
import { LocationHerbFieldState } from '../../types/reduxState';
import { DeviceItem } from '../../types/item';
import { energyColors } from './constants';
import { getFullItem } from '../../util/getFullItem';
import { getCropByRef } from '../../util/getCropByRef';

interface DependencyLinesProps {
  herbField: LocationHerbFieldState;
  tileSize: number;
  gap: number;
  gridBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  hoveredTile: { x: number; y: number } | null;
}

export const DependencyLines: React.FC<DependencyLinesProps> = ({
  herbField,
  tileSize,
  gap,
  gridBounds,
  hoveredTile,
}) => {
  // Helper to get tile center position
  const getTileCenter = (x: number, y: number) => {
    const left = (x - gridBounds.minX) * (tileSize + gap);
    const top = (y - gridBounds.minY) * (tileSize + gap);
    return {
      x: left + tileSize / 2,
      y: top + tileSize / 2,
    };
  };

  // Generate a flowing vine/tendril path using Bezier curves
  const generateFlowingPath = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    curvature: number = 0.3,
  ): string => {
    const dx = toX - fromX;
    const dy = toY - fromY;

    // Add perpendicular offset for organic flow
    const perpX = -dy * curvature;
    const perpY = dx * curvature;

    const cp1X = fromX + dx * 0.25 + perpX;
    const cp1Y = fromY + dy * 0.25 + perpY;
    const cp2X = fromX + dx * 0.75 + perpX;
    const cp2Y = fromY + dy * 0.75 + perpY;

    return `M ${fromX},${fromY} C ${cp1X},${cp1Y} ${cp2X},${cp2Y} ${toX},${toY}`;
  };

  // Get adjacent tiles (4 directions: up, down, left, right)
  const getAdjacentTiles = (x: number, y: number) => {
    const adjacentPositions = [
      { x: x - 1, y }, // left
      { x: x + 1, y }, // right
      { x, y: y - 1 }, // up
      { x, y: y + 1 }, // down
    ];

    return adjacentPositions
      .map((pos) => herbField.cropGrid?.find((t) => t.x === pos.x && t.y === pos.y))
      .filter((tile) => tile !== undefined);
  };

  // Get all 8 adjacent tiles
  const getAdjacentTiles8 = (x: number, y: number) => {
    const adjacentPositions = [
      { x: x - 1, y }, // left
      { x: x + 1, y }, // right
      { x, y: y - 1 }, // top
      { x, y: y + 1 }, // bottom
      { x: x - 1, y: y - 1 }, // top-left
      { x: x + 1, y: y - 1 }, // top-right
      { x: x - 1, y: y + 1 }, // bottom-left
      { x: x + 1, y: y + 1 }, // bottom-right
    ];

    return adjacentPositions
      .map((pos) => herbField.cropGrid?.find((t) => t.x === pos.x && t.y === pos.y))
      .filter((tile) => tile !== undefined);
  };

  // Render mystical energy tendrils between crops with enhanced visuals
  const renderDependencyLines = () => {
    const lines: React.ReactNode[] = [];
    const defs: React.ReactNode[] = [];

    // First, render lines from universal soil devices to adjacent crops
    herbField.cropGrid?.forEach((tile) => {
      if (!tile.device) return;

      const deviceItem = getFullItem(tile.device.item) as DeviceItem | null;
      if (deviceItem?.kind !== 'device') return;

      // Only render for universal soil devices
      const universalSoilEffect = deviceItem.deviceEffects.find(
        (effect) => effect.type === 'universalSoil',
      );
      if (!universalSoilEffect || universalSoilEffect.type !== 'universalSoil') return;

      // Get the soil conditions this device provides
      const providedConditions = universalSoilEffect.soilConditions || [];

      // Get all 8 adjacent tiles
      const adjacentTiles = getAdjacentTiles8(tile.x, tile.y);
      adjacentTiles.forEach((adjTile) => {
        if (!adjTile || !adjTile.crop) return;

        // Look up the adjacent crop data
        const adjCropData = getCropByRef(adjTile.crop.cropRef);
        if (!adjCropData) return;

        // Only draw line if the crop has a soil requirement
        if (!adjCropData.cost) return;

        // Check if the device provides the condition the crop needs
        if (!providedConditions.includes(adjCropData.cost)) return;

        const isHovered = hoveredTile?.x === tile.x && hoveredTile?.y === tile.y;
        const adjIsHovered = hoveredTile?.x === adjTile.x && hoveredTile?.y === adjTile.y;

        // Get centers of both tiles
        const fromCenter = getTileCenter(tile.x, tile.y);
        const toCenter = getTileCenter(adjTile.x, adjTile.y);

        // Calculate angle for the end ornament
        const dx = toCenter.x - fromCenter.x;
        const dy = toCenter.y - fromCenter.y;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        // Shorten the path to stop at edge of tiles
        const lineLength = Math.sqrt(dx * dx + dy * dy);
        const shortenBy = tileSize * 0.35;
        const ratio = (lineLength - shortenBy) / lineLength;

        const endX = fromCenter.x + dx * ratio;
        const endY = fromCenter.y + dy * ratio;

        // Use golden/mystical colors for universal soil devices
        const primaryColor = 'rgba(212, 175, 55, 0.9)';
        const glowColor = 'rgba(255, 215, 0, 0.9)';
        const particleColor = 'rgba(255, 223, 128, 0.9)';

        const baseOpacity = 0.85;
        const glowIntensity = isHovered || adjIsHovered ? 1.3 : 1.0;

        // Create flowing path with slight curve
        const curvature = 0.05;
        const pathData = generateFlowingPath(fromCenter.x, fromCenter.y, endX, endY, curvature);

        const key = `device-${tile.x}-${tile.y}-to-${adjTile.x}-${adjTile.y}`;
        const gradientId = `gradient-${key}`;

        // Simple static gradient
        defs.push(
          <linearGradient key={gradientId} id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.4" />
            <stop offset="50%" stopColor={particleColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.4" />
          </linearGradient>,
        );

        lines.push(
          <g key={key}>
            {/* Single glow layer */}
            <path
              d={pathData}
              stroke={glowColor}
              strokeWidth={isHovered || adjIsHovered ? '8' : '6'}
              strokeOpacity={baseOpacity * 0.3 * glowIntensity}
              fill="none"
              strokeLinecap="round"
              filter="url(#line-glow)"
            />

            {/* Main energy line with gradient */}
            <path
              d={pathData}
              stroke={`url(#${gradientId})`}
              strokeWidth={isHovered || adjIsHovered ? '3' : '2.5'}
              strokeOpacity={baseOpacity * glowIntensity}
              fill="none"
              strokeLinecap="round"
            />

            {/* Optimized sparkles - CSS animations instead of SMIL to allow GPU compositing */}
            {[0.25, 0.5, 0.75].map((offset, idx) => {
              const sparkleX = fromCenter.x + (endX - fromCenter.x) * offset;
              const sparkleY = fromCenter.y + (endY - fromCenter.y) * offset;
              const delay = `${idx * 0.66}s`;

              return (
                <g key={`spark-${idx}`}>
                  <line
                    x1={sparkleX - 2}
                    y1={sparkleY}
                    x2={sparkleX + 2}
                    y2={sparkleY}
                    stroke={particleColor}
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      animation: 'depSparkle 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                  <line
                    x1={sparkleX}
                    y1={sparkleY - 2}
                    x2={sparkleX}
                    y2={sparkleY + 2}
                    stroke={particleColor}
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      animation: 'depSparkle 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                  <circle
                    cx={sparkleX}
                    cy={sparkleY}
                    r="0.8"
                    fill="#ffffff"
                    style={{
                      animation: 'depSparkleCenter 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                </g>
              );
            })}

            {/* Arrowhead at the end */}
            <g
              transform={`translate(${endX}, ${endY}) rotate(${angle})`}
              opacity={baseOpacity * glowIntensity}
            >
              <ellipse
                cx="0"
                cy="0"
                rx="7"
                ry="4"
                fill={glowColor}
                opacity="0.4"
                filter="url(#bud-glow)"
              />
              <path
                d="M -5,-2 Q 0,-4 5,-2 Q 0,0 0,3 Q 0,0 -5,-2 Z"
                fill={primaryColor}
                opacity="0.9"
              />
              <path
                d="M -2,-1.5 Q 0,-2.5 2,-1.5 Q 0,0 -2,-1.5 Z"
                fill={particleColor}
                opacity="0.7"
              />
            </g>
          </g>,
        );
      });
    });

    // Then, render regular crop-to-crop dependency lines
    herbField.cropGrid?.forEach((tile) => {
      if (!tile.crop) return;

      // Look up the tile's crop data
      const tileCropData = getCropByRef(tile.crop.cropRef);
      if (!tileCropData || !tileCropData.cost) return;

      const isValid = tile.crop.isValid;
      const isHovered = hoveredTile?.x === tile.x && hoveredTile?.y === tile.y;

      // Find adjacent tiles that provide what this crop needs
      const adjacentTiles = getAdjacentTiles(tile.x, tile.y);
      adjacentTiles.forEach((adjTile) => {
        if (!adjTile || !adjTile.crop) return;

        // Look up the adjacent crop data
        const adjCropData = getCropByRef(adjTile.crop.cropRef);
        if (!adjCropData) return;

        if (adjCropData.change !== tileCropData.cost) return;

        // Check if the adjacent crop is itself valid
        const adjIsValid = adjTile.crop.isValid;
        const adjIsHovered = hoveredTile?.x === adjTile.x && hoveredTile?.y === adjTile.y;

        // Get centers of both tiles
        const fromCenter = getTileCenter(adjTile.x, adjTile.y);
        const toCenter = getTileCenter(tile.x, tile.y);

        // Calculate angle for the end ornament
        const dx = toCenter.x - fromCenter.x;
        const dy = toCenter.y - fromCenter.y;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        // Shorten the path to stop at edge of tiles
        const lineLength = Math.sqrt(dx * dx + dy * dy);
        const shortenBy = tileSize * 0.35;
        const ratio = (lineLength - shortenBy) / lineLength;

        const endX = fromCenter.x + dx * ratio;
        const endY = fromCenter.y + dy * ratio;

        // Get energy color based on the condition type
        const colors = energyColors.Vita;

        // Determine opacity and color based on validity
        const isConnectionValid = adjIsValid && isValid;

        const baseOpacity = isConnectionValid ? 0.85 : 0.5;
        const glowIntensity = isHovered || adjIsHovered ? 1.3 : 1.0;

        const primaryColor = isConnectionValid ? colors.primary : 'rgba(220, 50, 50, 0.9)';
        const glowColor = isConnectionValid ? colors.glow : 'rgba(220, 50, 50, 0.9)';
        const particleColor = isConnectionValid ? colors.particles : 'rgba(220, 50, 50, 0.9)';

        // Create flowing path with slight curve
        const curvature = 0.05;
        const pathData = generateFlowingPath(fromCenter.x, fromCenter.y, endX, endY, curvature);

        const key = `${adjTile.x}-${adjTile.y}-to-${tile.x}-${tile.y}`;
        const gradientId = `gradient-${key}`;

        // Simple static gradient - no animations
        defs.push(
          <linearGradient key={gradientId} id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.4" />
            <stop offset="50%" stopColor={particleColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.4" />
          </linearGradient>,
        );

        lines.push(
          <g key={key}>
            {/* Single glow layer */}
            <path
              d={pathData}
              stroke={glowColor}
              strokeWidth={isHovered || adjIsHovered ? '8' : '6'}
              strokeOpacity={baseOpacity * 0.3 * glowIntensity}
              fill="none"
              strokeLinecap="round"
              filter="url(#line-glow)"
            />

            {/* Main energy line with gradient */}
            <path
              d={pathData}
              stroke={`url(#${gradientId})`}
              strokeWidth={isHovered || adjIsHovered ? '3' : '2.5'}
              strokeOpacity={baseOpacity * glowIntensity}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={isConnectionValid ? undefined : '6 6'}
            />

            {/* Optimized sparkles - CSS animations instead of SMIL to allow GPU compositing */}
            {[0.25, 0.5, 0.75].map((offset, idx) => {
              const sparkleX = fromCenter.x + (endX - fromCenter.x) * offset;
              const sparkleY = fromCenter.y + (endY - fromCenter.y) * offset;
              const delay = `${idx * 0.66}s`;

              return (
                <g key={`spark-${idx}`}>
                  {/* Simple 4-pointed star using two lines */}
                  <line
                    x1={sparkleX - 2}
                    y1={sparkleY}
                    x2={sparkleX + 2}
                    y2={sparkleY}
                    stroke={particleColor}
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      animation: 'depSparkle 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                  <line
                    x1={sparkleX}
                    y1={sparkleY - 2}
                    x2={sparkleX}
                    y2={sparkleY + 2}
                    stroke={particleColor}
                    strokeWidth="1"
                    strokeLinecap="round"
                    style={{
                      animation: 'depSparkle 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                  {/* Tiny white center dot */}
                  <circle
                    cx={sparkleX}
                    cy={sparkleY}
                    r="0.8"
                    fill="#ffffff"
                    style={{
                      animation: 'depSparkleCenter 2s ease-in-out infinite',
                      animationDelay: delay,
                      opacity: 0,
                    }}
                  />
                </g>
              );
            })}

            {/* Simple leaf-bud arrowhead at the end - no animations */}
            <g
              transform={`translate(${endX}, ${endY}) rotate(${angle})`}
              opacity={baseOpacity * glowIntensity}
            >
              {/* Static glow behind the bud */}
              <ellipse
                cx="0"
                cy="0"
                rx="7"
                ry="4"
                fill={glowColor}
                opacity="0.4"
                filter="url(#bud-glow)"
              />

              {/* Leaf bud shape */}
              <path
                d="M -5,-2 Q 0,-4 5,-2 Q 0,0 0,3 Q 0,0 -5,-2 Z"
                fill={primaryColor}
                opacity="0.9"
              />

              {/* Bright highlight on bud */}
              <path
                d="M -2,-1.5 Q 0,-2.5 2,-1.5 Q 0,0 -2,-1.5 Z"
                fill={particleColor}
                opacity="0.7"
              />
            </g>
          </g>,
        );
      });
    });

    return { lines, defs };
  };

  // Building the full SVG (paths, gradients, sparkles) is expensive. Only rebuild
  // it when the grid, geometry, or hovered tile actually change, not on every
  // re-render of the parent grid.
  const { lines, defs } = useMemo(
    () => renderDependencyLines(),
     
    [
      herbField.cropGrid,
      tileSize,
      gap,
      gridBounds.minX,
      gridBounds.minY,
      gridBounds.maxX,
      gridBounds.maxY,
      hoveredTile?.x,
      hoveredTile?.y,
    ],
  );

  return (
    <>
      <defs>
        {/* Single blur filter for all glow effects */}
        <filter id="line-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <filter id="bud-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        {defs}
        {/* CSS keyframe animations - more efficient than SMIL <animate> because they
            use GPU compositing instead of triggering full SVG layer repaints each frame */}
        <style>{`
          @keyframes depSparkle { 0%, 100% { opacity: 0; } 50% { opacity: 0.8; } }
          @keyframes depSparkleCenter { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
        `}</style>
      </defs>
      {lines}
    </>
  );
};
