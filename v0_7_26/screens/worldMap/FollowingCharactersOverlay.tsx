import type { Node } from 'reactflow';
import { FollowingCharacterNode } from './FollowingCharacterNode';
import { WorldMapViewportPortal } from './WorldMapViewportPortal';

interface FollowingCharactersOverlayProps {
  nodes: Node[];
}

// The following characters are rendered outside the React Flow nodes array so
// that `onlyRenderVisibleElements` cannot unmount them. The viewport transform
// is inherited from the viewport portal, and each character gets its
// own inner wrapper carrying its flow position with the per-index transition
// that was previously set via `style.transition` on the React Flow node.
export function FollowingCharactersOverlay({ nodes }: FollowingCharactersOverlayProps) {
  return (
    <WorldMapViewportPortal>
      <div
        style={{
          position: 'absolute',
          // Above location nodes and route labels, just behind the player.
          zIndex: 1999,
          pointerEvents: 'none',
        }}
      >
        {nodes.map((node, index) => {
          const px = node.position.x ?? 0;
          const py = node.position.y ?? 0;
          const z = node.zIndex ?? 0;
          return (
            <div
              key={node.id}
              className="react-flow__node-followingCharacter"
              style={{
                position: 'absolute',
                transform: `translate(${px}px, ${py}px)`,
                zIndex: z,
                pointerEvents: 'none',
                transition: `transform ${1.3 + (index % 4) * 0.1}s`,
              }}
            >
              <FollowingCharacterNode
                data={node.data}
                id={node.id}
                type={node.type ?? 'followingCharacter'}
                selected={false}
                dragging={false}
                isConnectable={false}
                xPos={px}
                yPos={py}
                zIndex={z}
              />
            </div>
          );
        })}
      </div>
    </WorldMapViewportPortal>
  );
}
