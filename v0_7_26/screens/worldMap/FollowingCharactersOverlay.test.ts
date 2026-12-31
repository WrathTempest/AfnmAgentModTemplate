/** Regression coverage for followers remaining above locations (issue #8150). */

import { describe, it, expect, vi } from 'vitest';
import { createElement, type ReactNode } from 'react';
import type { Node } from 'reactflow';
import { renderToStaticMarkup } from 'react-dom/server';

// The portal's browser integration is tested separately with a real React Flow.
vi.mock('./WorldMapViewportPortal', () => ({
  WorldMapViewportPortal: ({ children }: { children?: ReactNode }) => children,
}));

// Mock FollowingCharacterNode so we don't need real character data, MUI
// emotion runtime, or the flags context. The outer wrapper is what we are
// testing, so this mock just renders a stable placeholder per node.
vi.mock('./FollowingCharacterNode', () => ({
  FollowingCharacterNode: () => createElement('div', { 'data-testid': 'follower-stub' }),
}));

// Import AFTER the mocks above are declared. (vi.mock factories are hoisted,
// but the import still has to come after the file-level vi.mock calls so
// the mocks are wired before module evaluation.)
import { FollowingCharactersOverlay } from './FollowingCharactersOverlay';

const makeNode = (id: string, zIndex: number) =>
  ({
    id,
    type: 'followingCharacter',
    position: { x: 10, y: 20 },
    data: { character: {}, player: {}, mount: undefined },
    zIndex,
  }) satisfies Node;

describe('FollowingCharactersOverlay', () => {
  it('renders the outer wrapper with a z-index so followers appear above React Flow location nodes', () => {
    // Reproduces issue #8150: the outer wrapper's inline style MUST carry a
    // `z-index` so the followers paint above React Flow's location nodes.
    const markup = renderToStaticMarkup(
      createElement(FollowingCharactersOverlay, {
        nodes: [makeNode('followingCharacter_0', 100)],
      }),
    );

    // The outer wrapper is the first <div> in the markup. It must include
    // `z-index` (rendered as `z-index:` from the React `zIndex` style prop).
    expect(markup).toMatch(/^<div[^>]*style="[^"]*z-index:/);
    // The wrapper carries an explicit `z-index` of 1999 so the overlay lives
    // above React Flow's default node stacking (location nodes use the RF
    // default), keeping followers visible when they sit between two
    // location discs.
    expect(markup).toMatch(/z-index:\s*1999/);
  });

  it('does not regress: each follower keeps its own position transform on the inner wrapper', () => {
    // The shared camera transform must leave per-follower positions intact.
    const markup = renderToStaticMarkup(
      createElement(FollowingCharactersOverlay, {
        nodes: [makeNode('followingCharacter_0', 100), makeNode('followingCharacter_1', 101)],
      }),
    );

    expect(markup).toContain('translate(10px, 20px)');
    expect(markup.match(/react-flow__node-followingCharacter/g)?.length).toBe(2);
  });
});
