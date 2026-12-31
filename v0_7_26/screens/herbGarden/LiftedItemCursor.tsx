import { Box } from '@mui/material';
import { useContext, useState, useEffect } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { Crop } from '../../types/herbField';
import { ItemDesc, Item } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';

interface LiftedItemCursorProps {
  liftedItem: Crop | ItemDesc | null;
  initialPosition: { x: number; y: number } | null;
}

// Renders the item icon that follows the cursor while placing a crop/device.
// This is isolated from HerbGardenScreen so that the high-frequency pointer
// movement only re-renders this tiny component, not the entire garden tree.
export const LiftedItemCursor: React.FC<LiftedItemCursorProps> = ({
  liftedItem,
  initialPosition,
}) => {
  const controllerActive = useContext(ControllerContext).active;
  const [cursorPosition, setCursorPosition] = useState<{
    x: number;
    y: number;
  } | null>(initialPosition);

  useEffect(() => {
    // Reset to the lift origin whenever a new item is picked up.
    setCursorPosition(initialPosition);

    if (!liftedItem) return;

    const handleMouseMove = (e: MouseEvent) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
    // initialPosition is captured intentionally on each new lift.
  }, [liftedItem]);

  useEffect(() => {
    if (!controllerActive || !liftedItem) return;
    const followFocus = () => {
      const target = document.activeElement;
      if (!(target instanceof HTMLElement) || !target.matches('[data-grid-tile="true"]')) return;
      const bounds = target.getBoundingClientRect();
      setCursorPosition({ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 });
    };
    followFocus();
    document.addEventListener('focusin', followFocus);
    return () => document.removeEventListener('focusin', followFocus);
  }, [controllerActive, liftedItem]);

  if (!liftedItem || !cursorPosition) return null;

  const isCrop = 'item' in liftedItem;
  let itemToShow: Item | null = null;

  if (isCrop) {
    itemToShow = getFullItem({ name: (liftedItem as Crop).item });
  } else {
    itemToShow = getFullItem(liftedItem as ItemDesc);
  }

  if (!itemToShow) return null;

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'fixed',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 10000,
        opacity: 0.8,
      }}
      style={{
        left: cursorPosition.x,
        top: cursorPosition.y,
      }}
    >
      <Box
        component="img"
        src={itemToShow.icon}
        alt=""
        sx={{
          width: '80px',
          height: '80px',
          objectFit: 'contain',
          filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.6))',
        }}
      />
    </Box>
  );
};
