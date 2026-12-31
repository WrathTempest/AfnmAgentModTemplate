import { PlayerEntity } from '../../types';
import { PlayerNode } from './PlayerNode';
import { WorldMapViewportPortal } from './WorldMapViewportPortal';

interface PlayerOverlayProps {
  position: { x: number; y: number };
  player: PlayerEntity;
}

// The player is rendered outside the React Flow nodes array so that
// `onlyRenderVisibleElements` cannot unmount it. The viewport transform is
// inherited from the viewport portal, and the player flow position
// is applied on the inner wrapper (with transition) so the existing 1s ease
// between locations still plays even when the player starts off-screen.
export function PlayerOverlay({ position, player }: PlayerOverlayProps) {
  return (
    <WorldMapViewportPortal>
      <div
        style={{
          position: 'absolute',
          // Stay above the viewport's route labels as well as its location nodes.
          zIndex: 2000,
          pointerEvents: 'none',
        }}
      >
        <div
          className="react-flow__node-player player-overlay"
          style={{
            position: 'absolute',
            transform: `translate(${position.x}px, ${position.y}px)`,
          }}
        >
          <PlayerNode
            data={player}
            id="player"
            type="player"
            selected={false}
            dragging={false}
            isConnectable={false}
            xPos={0}
            yPos={0}
            zIndex={200}
          />
        </div>
      </div>
    </WorldMapViewportPortal>
  );
}
