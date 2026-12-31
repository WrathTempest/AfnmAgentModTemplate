// @vitest-environment jsdom
import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ShardGrid, type ShardGridProps } from './ShardGrid';
import type { PillarShardItem } from '../../types';
import type { GridSimulationResult } from '../../types/soulShardDelve';

vi.mock('../../data/items/items', () => ({ itemMap: {} }));
vi.mock('../../util/getFullItem', () => ({ getFullItem: () => undefined }));
vi.mock('../../util/translation', () => ({ t: (text: string) => text }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));
vi.mock('../../components/contexts/keybindings/KeybindingsContext', () => ({
  useKeybindings: () => ({ bindings: {} }),
}));
vi.mock('../../types/keybindings', () => ({ getKeyDisplayName: (key: string) => key }));
vi.mock('../../components/game/PillarShardComponent', () => ({ PillarShardComponent: () => null }));
vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../../components/tooltip/PillarShardTooltip', () => ({ PillarShardTooltip: () => null }));
vi.mock('../../components/beamGrid/Beam', () => ({ Beam: () => null }));
vi.mock('./ShardInventoryPanel', () => ({ ShardInventoryPanel: () => null }));
vi.mock('./VariantSelectorDialog', () => ({ VariantSelectorDialog: () => null }));
vi.mock('./ActionHintsPanel', () => ({ ActionHintsPanel: () => null }));
vi.mock('./PanningHintsPanel', () => ({ PanningHintsPanel: () => null }));
vi.mock('./SelectionHintsPanel', () => ({ SelectionHintsPanel: () => null }));

afterEach(cleanup);

const source: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'source',
  description: '',
  icon: '',
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  output: { mode: 'flat', left: 0, right: 6, top: 0, bottom: 0 },
};

const baseProps: ShardGridProps = {
  gridCells: ['0-0', '1-0'],
  simulationEntries: [{ shard: source, pos: { x: 0, y: 0, rotation: 0 } }],
  placedShards: [],
  availableShards: [],
  placedShardCounts: {},
  shardRows: 1,
  allowTilePlacement: true,
  tilePool: 0,
  tilesX: 2,
  tilesY: 1,
  onPlaceShard: () => false,
  onPickUpShard: () => null,
  playerRealm: 'pillarCreation',
};

describe('ShardGrid simulation notifications', () => {
  it('settles when a parent state update recreates equivalent simulation inputs', () => {
    const notify = vi.fn<(result: GridSimulationResult) => void>();
    const Parent = () => {
      const [simulation, setSimulation] = useState<GridSimulationResult | null>(null);
      return (
        <>
          <output>{simulation ? 'ready' : 'pending'}</output>
          <ShardGrid
            {...baseProps}
            gridCells={[...baseProps.gridCells]}
            simulationEntries={baseProps.simulationEntries.map((entry) => ({ ...entry }))}
            onSimulationChange={(result) => {
              notify(result);
              // Fail quickly if an update starts another simulation notification.
              if (notify.mock.calls.length > 5) throw new Error('Simulation update loop');
              setSimulation(result);
            }}
          />
        </>
      );
    };
    const view = render(<Parent />);
    expect(view.getByText('ready')).toBeTruthy();
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it('publishes changed beam power and activation, including a return to an earlier result', () => {
    const notify = vi.fn<(result: GridSimulationResult) => void>();
    const view = render(<ShardGrid {...baseProps} onSimulationChange={notify} />);
    const original: GridSimulationResult = notify.mock.calls[0][0];
    view.rerender(
      <ShardGrid
        {...baseProps}
        simulationEntries={[
          {
            shard: { ...source, output: { mode: 'flat', left: 0, right: 12, top: 0, bottom: 0 } },
            pos: { x: 0, y: 0, rotation: 0 },
          },
        ]}
        onSimulationChange={notify}
      />,
    );
    expect(notify).toHaveBeenCalledTimes(2);
    expect(notify.mock.calls[1][0].beams[0].power).toBeGreaterThan(original.beams[0].power);

    view.rerender(<ShardGrid {...baseProps} simulationEntries={[]} onSimulationChange={notify} />);
    expect(notify).toHaveBeenCalledTimes(3);
    expect(notify.mock.calls[2][0]).toEqual({ beams: [], activatedShards: [] });

    view.rerender(<ShardGrid {...baseProps} onSimulationChange={notify} />);
    expect(notify).toHaveBeenCalledTimes(4);
    expect(notify.mock.calls[3][0]).toEqual(original);
  });
});
