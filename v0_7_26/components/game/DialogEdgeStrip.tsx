import { Box } from '@mui/material';

interface DialogEdgeStripProps {
  edgeImage: string;
  /** Tile size in px (also the strip's thickness). */
  borderSize: number;
  /** Rotation applied to each tile: 90 reads as a top edge, 270 as a bottom edge. */
  rotation: number;
  /** How many tiles to lay down before clipping. */
  tiles?: number;
}

/**
 * A horizontal run of the border edge tile, laid left-to-right with a 1px overlap so
 * the seams disappear. Used for the dialog's top/bottom edges and, reused, as a
 * standalone ornate rail/divider. Place inside an `overflow: hidden` flex container.
 */
export const DialogEdgeStrip: React.FC<DialogEdgeStripProps> = ({
  edgeImage,
  borderSize,
  rotation,
  tiles = 20,
}) => (
  <>
    {Array.from({ length: tiles }).map((_, i) => (
      <Box
        key={i}
        component="img"
        src={edgeImage}
        sx={{
          flexShrink: 0,
        }}
        style={{
          marginLeft: i > 0 ? '-1px' : '0px',
          ...{
            width: `${borderSize}px`,
            height: `${borderSize}px`,
            transform: `rotate(${rotation}deg)`,
          },
        }}
      />
    ))}
  </>
);
