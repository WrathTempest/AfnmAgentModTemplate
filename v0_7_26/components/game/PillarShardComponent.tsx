import { inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { PillarShardItem } from '../../types/item';
import { Block } from '@mui/icons-material';
import { Box } from '@mui/material';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { NodeArrows } from '../beamGrid/NodeArrows';

interface PillarShardComponentProps {
  shard: PillarShardItem;
  size: number;
  rotation: number;
  renderArrows: boolean;
  activated: boolean;
  lifted: boolean;
  variant?: number;
  hiddenArrowDirections?: Set<string>;
  /** When true, arrows render at full size even if not activated. */
  hovered?: boolean;
}

export const PillarShardComponent: React.FC<PillarShardComponentProps> = ({
  shard,
  size,
  rotation,
  renderArrows,
  activated,
  lifted,
  variant,
  hiddenArrowDirections,
  hovered,
}) => {
  return (
    <Box
      // Inline style, not sx: held rotation accumulates unbounded (so the
      // transition always animates onward) and emotion would mint a new
      // class for every distinct value.
      style={{
        filter: activated ? undefined : 'brightness(0.7)',
        width: inlineDimension(size),
        height: inlineDimension(size),
        transform: `rotate(${rotation * 90}deg)`,
      }}
      sx={{
        position: "relative",
        transition: 'transform 0.2s'
      }}>
      {renderArrows && (
        <NodeArrows
          inputs={shard.inputs}
          output={shard.output}
          rotation={rotation}
          hiddenArrowDirections={hiddenArrowDirections}
          activated={activated}
          lifted={lifted}
          hovered={hovered}
        />
      )}
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(shard.variants?.[variant !== undefined ? variant : -1]?.icon ?? shard.icon)})`,
        }}
        sx={{
          width: "100%",
          height: "100%",
          backgroundSize: 'contain',
          pointerEvents: 'none',
          transform: 'translate(0,0)'
        }} />
      {!activated && !lifted && (
        <Block
          sx={{
            top: 0,
            left: 0,
            position: 'absolute',
            width: '100%',
            height: '100%',
            color: 'red',
            opacity: 0.6,
          }}
        />
      )}
    </Box>
  );
};
