import { describe, expect, it } from 'vitest';
import { compareFormationNodes, formationNodes } from '../../data/formations/formationNodes';
import type { FormationNodeId } from '../../types/formation';
import { arrangeFormationNodeRows } from './formationHelpers';

const arrange = (ids: FormationNodeId[]) =>
  arrangeFormationNodeRows(
    ids
      .map((id) => ({ node: formationNodes[id] }))
      .sort((a, b) => compareFormationNodes(a.node, b.node)),
  ).map((row) => row.map((entry) => entry?.node.id));

describe('formation pool grouping', () => {
  it('groups portals by numbered channel, with entrance before exit', () => {
    const ids: FormationNodeId[] = [
      'portalExitJade',
      'portalEntranceAzure',
      'portalExitVermillion',
      'portalEntranceJade',
      'portalExitAzure',
      'portalEntranceVermillion',
    ];
    expect(
      ids
        .map((id) => formationNodes[id])
        .sort(compareFormationNodes)
        .map((node) => node.id),
    ).toEqual([
      'portalEntranceVermillion',
      'portalExitVermillion',
      'portalEntranceAzure',
      'portalExitAzure',
      'portalEntranceJade',
      'portalExitJade',
    ]);
    expect(arrange(ids)).toEqual([
      ['portalEntranceVermillion', 'portalExitVermillion', 'portalEntranceAzure'],
      ['portalExitAzure', 'portalEntranceJade', 'portalExitJade'],
    ]);
  });

  it('keeps portal pairs out of the middle of ordinary node groups', () => {
    expect(
      arrange(['portalEntranceAzure', 'turnRight', 'portalExitAzure', 'turnLeft', 'addOne']),
    ).toEqual([
      ['addOne', 'turnRight', 'turnLeft'],
      ['portalEntranceAzure', 'portalExitAzure', undefined],
    ]);
  });

  it('packs ordinary unpaired nodes across all three columns', () => {
    expect(arrange(['splitTwo', 'multiplyForward', 'addTwo', 'addOne'])).toEqual([
      ['addOne', 'addTwo', 'multiplyForward'],
      ['splitTwo', undefined, undefined],
    ]);
  });

  it('preserves channels with only an entrance or an exit in the pool', () => {
    expect(arrange(['portalExitAzure', 'portalEntranceVermillion'])).toEqual([
      ['portalEntranceVermillion', 'portalExitAzure', undefined],
    ]);
  });

  it('wraps the reported eight-node pool into three full-width rows', () => {
    expect(
      arrange([
        'turnLeft',
        'turnRight',
        'portalEntranceVermillion',
        'portalExitVermillion',
        'portalEntranceAzure',
        'portalExitAzure',
        'portalEntranceJade',
        'portalExitJade',
      ]),
    ).toEqual([
      ['turnRight', 'turnLeft', 'portalEntranceVermillion'],
      ['portalExitVermillion', 'portalEntranceAzure', 'portalExitAzure'],
      ['portalEntranceJade', 'portalExitJade', undefined],
    ]);
  });
});
