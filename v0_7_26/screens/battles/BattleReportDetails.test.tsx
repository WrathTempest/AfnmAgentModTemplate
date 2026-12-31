// @vitest-environment jsdom
import { useState, type ComponentProps } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GameDialog } from '../../components/game/GameDialog';
import type { GameButton } from '../../components/mui/GameButton';
import type { StatGraphDialog } from '../../components/game/StatGraphDialog';
import type { GameTooltip } from '../../components/tooltip/GameTooltip';
import type { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import type { BattleArtTooltip } from './BattleArtTooltip';
import type { BattleArtIcon } from './BattleArtIcon';
import type { BattleTreasureTooltip } from '../../components/tooltip/BattleTreasureTooltip';
import type { BattleArt } from '../../types/battleArt';
import type { BattleResult, BattleStatistics, BattleUnitResult } from '../../types/battle';
import { BattleSimulation } from '../../battle/simulation';
import { emptyStatistics } from '../../battle/rules';
import * as report from '../../battle/report';
import { BattleReportDetails } from './BattleReportDetails';
import { rainBasin } from '../../data/items/battleTreasures/rainBasin';
import { jadeCanopy } from '../../data/items/battleTreasures/jadeCanopy';
import { emberTally } from '../../data/items/battleTreasures/emberTally';
import { sunbrand } from '../../data/battleArts/celestial/buffs/sunbrand';
import type { BattleReportReplay } from '../../battle/report';
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ title, children, onClose }: ComponentProps<typeof GameDialog>) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Close {title}</button>
      {children}
    </div>
  ),
}));
vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    'aria-pressed': pressed,
  }: ComponentProps<typeof GameButton>) => (
    <button onClick={onClick} aria-pressed={pressed}>
      {children}
    </button>
  ),
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children, provider }: ComponentProps<typeof GameTooltip>) => {
    const [visible, setVisible] = useState(false);
    return (
      <div onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
        {children}
        {visible && <div role="tooltip">{provider()}</div>}
      </div>
    );
  },
}));
vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: ComponentProps<typeof GameTooltipBox>) => <>{children}</>,
}));
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => vi.fn(),
}));
vi.mock('../../data/battleArts/battleArts', () => ({
  battleArtMap: {
    palm: { name: 'palm', displayName: 'Iron Palm', type: 'martial', icon: '' },
  },
}));
vi.mock('../../battle/formationRoster', () => ({
  battleBuildName: () => 'Golden Protector',
}));
vi.mock('../../data/characters/characters', () => ({ characterMap: {} }));
vi.mock('./BattleArtIcon', () => ({
  BattleArtIcon: ({ icon }: ComponentProps<typeof BattleArtIcon>) =>
    icon ? <img src={icon} alt="" /> : <span />,
}));
vi.mock('./BattleArtTooltip', () => ({
  BattleArtTooltip: ({ art, unit }: ComponentProps<typeof BattleArtTooltip>) => (
    <span>
      {art.name} tooltip for unit {unit.id}
    </span>
  ),
}));
vi.mock('../../components/tooltip/BattleTreasureTooltip', () => ({
  BattleTreasureTooltip: ({ item }: ComponentProps<typeof BattleTreasureTooltip>) => (
    <span>{item.name} treasure tooltip</span>
  ),
}));
vi.mock('./BattleReportUnitIcon', () => ({
  BattleReportUnitIcon: () => <span />,
}));
vi.mock('../../components/game/StatGraphDialog', () => ({
  StatGraphDialog: ({ title, points, series }: ComponentProps<typeof StatGraphDialog>) => (
    <div role="dialog" aria-label={`${title} graph`}>
      <span>{points?.join(',')}</span>
      {series.map((line) => (
        <span key={line.key}>
          {line.label}: {line.values.join(',')}
        </span>
      ))}
    </div>
  ),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function unit(
  unitId: number,
  name: string,
  stats: Partial<BattleStatistics>,
  extra: Partial<BattleUnitResult> = {},
): BattleUnitResult {
  return {
    unitId,
    name,
    rosterUnitId: `unit-${unitId}`,
    side: 'ally',
    survived: true,
    statistics: { ...emptyStatistics(), ...stats },
    ...extra,
  };
}
function result(units: BattleUnitResult[]): BattleResult {
  return {
    outcome: 'victory',
    duration: 10,
    rewards: { items: [] },
    units,
  };
}
describe('battle report using the combat results layout', () => {
  it('shows complete independent rankings with different contributors and ordering', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result(
          Array.from({ length: 12 }, (_, index) =>
            unit(index + 1, `Disciple ${index + 1}`, {
              damage: 120 - index,
              healing: index < 2 ? index + 1 : 0,
              damageIntercepted: index === 11 ? 50 : 0,
            }),
          ),
        )}
      />,
    );
    const contributors = (metric: string) =>
      within(screen.getByRole('group', { name: metric }))
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label'))
        .filter((label) => label?.startsWith('View '));
    expect(contributors('Damage')).toEqual(
      Array.from({ length: 12 }, (_, index) => `View Disciple ${index + 1} statistics`),
    );
    expect(contributors('Healing')).toEqual([
      'View Disciple 2 statistics',
      'View Disciple 1 statistics',
    ]);
    expect(contributors('Damage Intercepted')).toEqual(['View Disciple 12 statistics']);
  });

  it('uses the buff icon for Sunbrand damage in the selected unit breakdown', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(
            1,
            'Disciple',
            { damage: 50 },
            {
              artStatistics: { [sunbrand.name]: { ...emptyStatistics(), damage: 50 } },
            },
          ),
        ])}
      />,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Allied units' })).getByRole('button'),
    );
    const damage = screen.getByRole('group', { name: 'Damage' });
    expect(within(damage).getByText('Sunbrand')).toBeTruthy();
    expect(within(damage).getByRole('presentation').getAttribute('src')).toBe(sunbrand.icon);
  });
  it('shows treasure contributions, their icons and their own tooltip on either side', () => {
    const units = [
      unit(
        1,
        'Healer',
        { healing: 60 },
        {
          artStatistics: { [rainBasin.name]: { ...emptyStatistics(), healing: 40 } },
        },
      ),
      unit(
        2,
        'Enemy healer',
        { healing: 30 },
        {
          side: 'enemy',
          artStatistics: { [rainBasin.name]: { ...emptyStatistics(), healing: 10 } },
        },
      ),
    ];
    render(<BattleReportDetails onClose={() => undefined} result={result(units)} />);
    const healing = screen.getByRole('group', { name: 'Healing' });
    expect(within(healing).getByText('Total: 60')).toBeTruthy();
    expect(within(healing).getByText('40')).toBeTruthy();
    expect(within(healing).getByText('20')).toBeTruthy();
    expect(within(healing).getByAltText(rainBasin.name).getAttribute('src')).toBe(rainBasin.icon);
    fireEvent.mouseEnter(within(healing).getByText(rainBasin.name));
    expect(screen.getByRole('tooltip').textContent).toBe(`${rainBasin.name} treasure tooltip`);
    fireEvent.mouseLeave(within(healing).getByText(rainBasin.name));
    fireEvent.click(
      within(healing).getByRole('button', { name: `View ${rainBasin.name} statistics` }),
    );
    expect(within(healing).getByText('Total: 40')).toBeTruthy();
    expect(screen.getByText(`${rainBasin.name} Statistics`)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Allies' }));
    fireEvent.click(screen.getByRole('button', { name: 'Battle arts' }));
    expect(within(healing).getByAltText(rainBasin.name)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Enemies' }));
    expect(within(healing).getByText('Total: 30')).toBeTruthy();
    expect(within(healing).getByText('10')).toBeTruthy();
  });

  it('keeps an equipped passive treasure visible without adding a deployed unit or faking output', () => {
    const replay: BattleReportReplay = {
      catalogue: { arts: {}, buffs: {}, enemies: {}, treasures: { [jadeCanopy.name]: jadeCanopy } },
      initial: {
        seed: 1,
        roster: [],
        enemies: {},
        treasures: { [jadeCanopy.name]: { ...jadeCanopy, icon: 'frozen-treasure.png' } },
        formation: { name: '', units: [], treasures: [jadeCanopy.name] },
        encounter: {
          name: 'test',
          description: '',
          background: '',
          width: 20,
          depth: 8,
          capacity: 0,
          deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
          enemies: [],
        },
      },
    };
    render(
      <BattleReportDetails
        onClose={() => undefined}
        replay={replay}
        result={result([unit(1, 'Disciple', {})])}
      />,
    );
    const treasures = screen.getByRole('group', { name: 'Allied treasures' });
    expect(within(treasures).getByAltText(jadeCanopy.name).getAttribute('src')).toBe(
      'frozen-treasure.png',
    );
    const allies = screen.getByRole('group', { name: 'Allied units' });
    expect(within(allies).getByText('1 of 1 deployed units survived.')).toBeTruthy();
    expect(within(allies).getAllByRole('button')).toHaveLength(2);
    expect(
      within(treasures).getByRole('button', { name: `View ${jadeCanopy.name} statistics` }),
    ).toBeTruthy();
  });
  it('lets a treasure with only a Qi contribution open its own statistics from its team icon', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(
            1,
            'Disciple',
            { finisherQiReceived: 120 },
            {
              artStatistics: {
                [emberTally.name]: { ...emptyStatistics(), finisherQiReceived: 12 },
              },
            },
          ),
        ])}
      />,
    );
    const treasures = screen.getByRole('group', { name: 'Allied treasures' });
    fireEvent.click(
      within(treasures).getByRole('button', { name: `View ${emberTally.name} statistics` }),
    );
    expect(screen.getByText(`${emberTally.name} Statistics`)).toBeTruthy();
    const row = screen.getByText('Qi received').parentElement;
    if (!row) throw new Error('Expected the Qi received row');
    expect(within(row).getByText('12')).toBeTruthy();
  });
  it('labels incoming damage by attacker while keeping totals scoped to the selected receiving side', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(
            1,
            'Allied Defender',
            { damage: 90, damageTaken: 12 },
            { damageTakenBySource: { 2: 12 } },
          ),
          unit(
            2,
            'Enemy Attacker',
            { damage: 12, damageTaken: 90 },
            { side: 'enemy', damageTakenBySource: { 1: 90 } },
          ),
        ])}
      />,
    );
    const taken = screen.getByRole('group', { name: 'Damage Taken' });
    expect(within(taken).getByText('Total: 12')).toBeTruthy();
    expect(within(taken).getByText('Enemy Attacker')).toBeTruthy();
    expect(within(taken).queryByText('Allied Defender')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Enemies' }));
    expect(within(taken).getByText('Total: 90')).toBeTruthy();
    expect(within(taken).getByText('Allied Defender')).toBeTruthy();
    expect(within(taken).queryByText('Enemy Attacker')).toBeNull();
  });
  it('groups matching summons and shows both teams as icon grids without visible names or status text', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(1, 'First', { damage: 100 }),
          unit(2, 'Second', { damage: 150 }, { survived: false, consequence: 'lost' }),
          unit(3, 'Enemy', { damage: 30 }, { side: 'enemy', survived: false }),
          unit(4, 'Summon', { damage: 25 }, { rosterUnitId: undefined }),
          unit(5, 'Summon', { damage: 35 }, { rosterUnitId: undefined }),
          unit(6, 'Enemy summon', {}, { side: 'enemy', rosterUnitId: undefined, summoned: true }),
        ])}
      />,
    );
    const damage = screen.getByRole('group', { name: 'Damage' });
    expect(within(damage).getByText('Total: 310')).toBeTruthy();
    expect(
      within(damage)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label'))
        .filter((label) => label?.startsWith('View ')),
    ).toEqual(['View Second statistics', 'View First statistics', 'View Summon statistics']);
    expect(within(damage).getByText('Summon ×2')).toBeTruthy();
    const allies = screen.getByRole('group', { name: 'Allied units' });
    const enemies = screen.getByRole('group', { name: 'Enemy units' });
    expect(within(allies).getByText('1 of 2 deployed units survived.')).toBeTruthy();
    expect(within(allies).getAllByRole('button')).toHaveLength(2);
    expect(within(enemies).getAllByRole('button')).toHaveLength(1);
    expect(within(allies).queryByRole('button', { name: 'View Summon statistics' })).toBeNull();
    expect(
      within(enemies).queryByRole('button', {
        name: 'View Enemy summon statistics',
      }),
    ).toBeNull();
    expect(within(enemies).getByText('0 of 1 deployed units survived.')).toBeTruthy();
    expect(within(allies).queryByText('Second')).toBeNull();
    expect(within(allies).queryByText('Defeated')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Enemies' }));
    expect(within(damage).getByText('Total: 30')).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Allied units' })).toBeTruthy();
  });
  it('opens personal statistics directly in art mode and hides the mode switch', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(1, 'Striker', { damage: 120 }),
          unit(
            2,
            'Protector',
            { damage: 30, damageTaken: 40, barrier: 80, artUses: { palm: 3 } },
            {
              artStatistics: {
                palm: {
                  ...emptyStatistics(),
                  damage: 30,
                  damageTaken: 40,
                  barrier: 80,
                  artUses: { palm: 3 },
                },
              },
            },
          ),
        ])}
      />,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Allied units' })).getByRole('button', {
        name: 'View Protector statistics',
      }),
    );
    expect(screen.getByRole('tab', { name: 'Protector', selected: true })).toBeTruthy();
    expect(screen.getByText('Protector Statistics')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Battle arts' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Characters' })).toBeNull();
    const damage = screen.getByRole('group', { name: 'Damage' });
    expect(within(damage).getByText('Iron Palm')).toBeTruthy();
    expect(within(damage).getByText('Total: 30')).toBeTruthy();
    const taken = screen.getByRole('group', { name: 'Damage Taken' });
    expect(within(taken).getByText('Iron Palm')).toBeTruthy();
    expect(within(taken).getByText('Total: 40')).toBeTruthy();
    expect(within(taken).getByRole('button', { name: 'Show Damage Taken graph' })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Allies' }));
    expect(screen.getByRole('button', { name: 'Characters', pressed: true })).toBeTruthy();
  });
  it('shows selected unit buffs and the existing art tooltip with its source unit', () => {
    const art: BattleArt = {
      displayName: 'Iron Palm',
      name: 'palm',
      type: 'martial',
      icon: '',
      school: 'fist',
      role: 'striker',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 1,
        selection: 'closest',
      },
      castTime: 1,
      cooldown: 0,
      effects: [],
    };
    const definition = {
      name: 'Generated Disciple',
      image: {},
      realm: 'qiCondensation',
      primarySchool: 'fist',
      arts: { martial: art },
    } satisfies import('../../types/battle').BattleUnitDefinition;
    const simulation = BattleSimulation.create(
      { arts: { palm: art }, buffs: {}, enemies: {} },
      {
        name: 'test',
        description: '',
        background: '',
        width: 20,
        depth: 8,
        capacity: 1,
        deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
        enemies: [],
      },
      [
        {
          id: 'unit',
          sourceId: 'unit',
          source: 'sectMember',
          unit: definition,
          availability: 'available',
          knownArts: ['palm'],
          unlockedSlots: ['martial'],
        },
      ],
      {
        name: '',
        treasures: [],
        units: [{ rosterUnitId: 'unit', position: { x: 4, y: 4 } }],
      },
      42,
    );
    const actor = simulation.state.actors[0];
    actor.resources['War Cadence'] = { stacks: 3 };
    render(
      <BattleReportDetails
        actors={[actor]}
        snapshot={simulation.state}
        onClose={() => undefined}
        result={result([
          unit(
            actor.id,
            'Generated Disciple',
            { damage: 20, artUses: { palm: 2 } },
            {
              rosterUnitId: 'unit',
              artStatistics: {
                palm: {
                  ...emptyStatistics(),
                  damage: 20,
                  artUses: { palm: 2 },
                },
              },
            },
          ),
        ])}
      />,
    );
    expect(screen.queryByRole('group', { name: 'Active effects' })).toBeNull();
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Allied units' })).getByRole('button', {
        name: 'View Golden Protector statistics',
      }),
    );
    const buffs = screen.getByRole('group', { name: 'Active effects' });
    expect(within(buffs).getByRole('img', { name: 'War Cadence' })).toBeTruthy();
    expect(within(buffs).getByLabelText('3 stacks of War Cadence').textContent).toBe('3');
    fireEvent.mouseEnter(within(buffs).getByRole('img', { name: 'War Cadence' }));
    expect(within(screen.getByRole('tooltip')).getByText('War Cadence')).toBeTruthy();
    fireEvent.mouseLeave(within(buffs).getByRole('img', { name: 'War Cadence' }));
    const damage = screen.getByRole('group', { name: 'Damage' });
    const used = screen.getByText('x2').parentElement;
    if (!used) throw new Error('Expected a used-art row');
    fireEvent.mouseEnter(within(damage).getByText('Iron Palm'));
    expect(screen.getByRole('tooltip').textContent).toBe(`palm tooltip for unit ${actor.id}`);
    fireEvent.mouseLeave(within(damage).getByText('Iron Palm'));
    fireEvent.mouseEnter(within(used).getByText('Iron Palm'));
    expect(screen.getByRole('tooltip').textContent).toBe(`palm tooltip for unit ${actor.id}`);
  });
  it('drills into a grouped entry, then into an individual member', () => {
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result([
          unit(1, 'Creation', { damage: 20 }, { rosterUnitId: undefined }),
          unit(2, 'Creation', { damage: 30 }, { rosterUnitId: undefined }),
        ])}
      />,
    );
    const damage = screen.getByRole('group', { name: 'Damage' });
    fireEvent.click(within(damage).getByRole('button', { name: 'View Creation statistics' }));
    const grid = screen.getByRole('group', { name: 'Units' });
    expect(within(grid).getAllByRole('button')).toHaveLength(2);
    fireEvent.click(within(grid).getAllByRole('button')[0]);
    expect(within(damage).getByText('Total: 20')).toBeTruthy();
  });
  it('shows every build without show-all controls and graphs the sampled battle times', () => {
    const units = Array.from({ length: 6 }, (_, index) =>
      unit(index + 1, `Build ${index + 1}`, { damage: 10 + index }),
    );
    const zero = units.map((member) => ({
      ...member,
      statistics: emptyStatistics(),
    }));
    vi.spyOn(report, 'sampleBattleReport').mockReturnValue({
      points: [0, 0.6],
      samples: [zero, units],
      actors: [],
      units,
      snapshot: {
        version: 1,
        encounter: {
          name: 'test',
          description: '',
          background: '',
          width: 20,
          depth: 8,
          capacity: 0,
          deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
          enemies: [],
        },
        formation: { name: '', units: [], treasures: [] },
        roster: [],
        actors: [],
        fields: [],
        effects: [],
        cohorts: [],
        visuals: [],
        tick: 0,
        remainder: 0,
        random: 1,
        sequence: 0,
        waves: [],
      },
    });
    render(
      <BattleReportDetails
        onClose={() => undefined}
        result={result(units)}
        replay={{
          catalogue: { arts: {}, buffs: {}, enemies: {} },
          initial: {
            seed: 1,
            roster: [],
            enemies: {},
            formation: { name: '', units: [], treasures: [] },
            encounter: {
              name: 'test',
              description: '',
              background: '',
              width: 20,
              depth: 8,
              capacity: 0,
              deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
              enemies: [],
            },
          },
        }}
      />,
    );
    const damage = screen.getByRole('group', { name: 'Damage' });
    expect(within(damage).getByRole('button', { name: 'View Build 1 statistics' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Show all/ })).toBeNull();
    fireEvent.click(within(damage).getByRole('button', { name: 'Show Damage graph' }));
    const graph = screen.getByRole('dialog', { name: 'Damage graph' });
    expect(within(graph).getByText('0,0.6')).toBeTruthy();
    expect(within(graph).getByText('Build 1: 0,10')).toBeTruthy();
  });
});
