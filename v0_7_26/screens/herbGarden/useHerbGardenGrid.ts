import { useLayoutEffect, useState, useRef } from 'react';
import { LocationHerbFieldState } from '../../types/reduxState';

interface GridBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const useHerbGardenGrid = (herbField: LocationHerbFieldState) => {
  const [gridSize, setGridSize] = useState<number>(0);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  // Calculate grid bounds from unlocked tiles
  const gridBounds: GridBounds = herbField.cropGrid?.reduce(
    (bounds, tile) => ({
      minX: Math.min(bounds.minX, tile.x),
      maxX: Math.max(bounds.maxX, tile.x),
      minY: Math.min(bounds.minY, tile.y),
      maxY: Math.max(bounds.maxY, tile.y),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  ) || { minX: 0, maxX: 4, minY: 0, maxY: 4 };

  const GRID_COLS = gridBounds.maxX - gridBounds.minX + 1;
  const GRID_ROWS = gridBounds.maxY - gridBounds.minY + 1;

  // Calculate grid size based on container dimensions
  useLayoutEffect(() => {
    const updateGridSize = () => {
      if (gridContainerRef.current) {
        const container = gridContainerRef.current;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;

        // Find the smallest side to ensure the grid fits
        const smallestSide = Math.min(containerWidth, containerHeight);

        // Calculate the size for the grid (square)
        const maxDimension = Math.max(GRID_COLS, GRID_ROWS);
        const tileSize = Math.floor(smallestSide / maxDimension);
        const calculatedGridSize = tileSize * maxDimension;

        setGridSize(calculatedGridSize);
      }
    };

    // Use a small delay to ensure the container is mounted and has dimensions
    const timer = setTimeout(updateGridSize, 0);

    window.addEventListener('resize', updateGridSize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateGridSize);
    };
  }, [GRID_COLS, GRID_ROWS, herbField.cropGrid]);

  // Check if grid tile is unlocked (based on cropGrid in slice)
  const isTileUnlocked = (x: number, y: number): boolean => {
    return herbField.cropGrid?.some((t) => t.x === x && t.y === y) ?? false;
  };

  return {
    gridSize,
    gridBounds,
    GRID_COLS,
    GRID_ROWS,
    gridContainerRef,
    isTileUnlocked,
  };
};
