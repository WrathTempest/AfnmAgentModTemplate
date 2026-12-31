// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../../store';
import { KeyStateContext } from '../../../components/hooks/keybinding/KeybindingContext';
import { AwakeningPreview } from './AwakeningPreview';
import { forgedStats } from '../../../data/thresholdEffects/forgedStats';
import { StatBoonsComponent } from '../../../components/game/StatBoonsTooltip';
import { GameTooltipContext } from '../../../components/tooltip/tooltipContext';

vi.mock('../../../components/hooks/usePlayerCombatEntities', async () => {
  const { defaultCombatEntity, defaultCraftingEntity } =
    await import('../../../components/tooltip/defaultCraftingState');
  return {
    usePlayerCombatEntities: () => ({
      getPlayerCombatEntity: () => defaultCombatEntity,
      getPlayerCraftingEntity: () => defaultCraftingEntity,
    }),
  };
});

afterEach(cleanup);

it('uses the incursion-penalized stat for tooltip reward tiers and repeat counts', () => {
  const store = configureStore({ reducer: rootReducer });
  const player = store.getState().player.player;
  const { container } = render(
    <Provider store={store}>
      <KeyStateContext.Provider value={{ keyDown: {} }}>
        <StatBoonsComponent
          stat="dantian"
          player={{ ...player, physicalStats: { ...player.physicalStats, dantian: 25 } }}
          breakthrough={{
            previous: {},
            bodyForging: {
              forging: {
                count: 1,
                forgedStats: {
                  eyes: false,
                  meridians: false,
                  dantian: true,
                  muscles: false,
                  digestion: false,
                  flesh: false,
                },
              },
            },
            greaterMeridianOpening: {
              open: true,
              count: 1,
              opened: { dantian: 'Singularity Dantian' },
            },
            lifeFlourishing: {
              unlockedSpecies: [],
              storedFigments: [],
              activeIncursions: [{ id: 'test', spawnedYear: 1, spawnedMonth: 1 }],
            },
          }}
        />
      </KeyStateContext.Provider>
    </Provider>,
  );
  expect(container.textContent).toContain('+5% Qi Cost Reduction');
  expect(container.textContent).not.toContain('+10% Qi Cost Reduction');
  expect(container.textContent).not.toContain('×2');
});

function setup(
  stat: 'flesh' | 'muscles' | 'eyes' | 'digestion' | 'dantian' | 'meridians',
  option: number,
  currentOption?: number,
  includeCurrent = false,
  value = 20,
) {
  const store = configureStore({ reducer: rootReducer });
  const view = (candidate: number, current?: number) => (
    <Provider store={store}>
      <KeyStateContext.Provider value={{ keyDown: {} }}>
        <GameTooltipContext.Provider
          value={{ auxContainer, mainContainer: undefined, secondaryContainer: undefined }}
        >
          {includeCurrent && (
            <AwakeningPreview
              stat={stat}
              value={20}
              pathName={Object.keys(forgedStats[stat].paths)[candidate]}
              activeOnly
            />
          )}
          <AwakeningPreview
            stat={stat}
            value={value}
            pathName={Object.keys(forgedStats[stat].paths)[candidate]}
            currentPathName={
              current === undefined ? undefined : Object.keys(forgedStats[stat].paths)[current]
            }
            compare
          />
        </GameTooltipContext.Provider>
      </KeyStateContext.Provider>
    </Provider>
  );
  const auxContainer = document.createElement('div');
  const result = render(view(option, currentOption));
  return {
    ...result,
    auxContainer,
    update: (candidate: number, current?: number) => result.rerender(view(candidate, current)),
  };
}

describe('awakening comparison against the current path', () => {
  it('shows numerical gains over forged benefits in minor bonuses and both major effect tooltips', () => {
    const { container } = setup('flesh', 0);
    const text = container.textContent ?? '';
    expect(text).toContain('(+10%)');
    expect(text).toContain('(+0.09%)');
    expect(text).toContain('(+9%)');
    expect(text).toContain('(+1)');
    expect(text).not.toContain('Removed');
  });

  it('shows lost and gained mechanics when switching between different paths', () => {
    const { container } = setup('muscles', 2, 1);
    expect(container.querySelector('s')?.textContent).toBe('+15% Damage Boost');
    expect(container.textContent).toContain('+20% Healing Boost');
    expect(
      [...container.querySelectorAll('div')].some(
        (node) =>
          getComputedStyle(node).textDecoration === 'line-through' &&
          node.textContent?.includes('Multiply damage effects'),
      ),
    ).toBe(true);
    expect(container.textContent).not.toContain('Removed');
    expect(container.textContent).not.toContain('Gained');
    expect(container.textContent).toContain(
      'Multiply healing, barrier and temporary health effects',
    );
    expect(container.textContent).toContain('+20% Barrier Boost');
  });

  it('updates its baseline after selecting a path and shows no changes for the current path', () => {
    const { container, update } = setup('muscles', 0);
    expect(container.textContent).toContain('(+5%)');
    update(0, 2);
    expect(container.querySelector('s')?.textContent).toBe('+20% Healing Boost');
    update(2, 2);
    expect(container.querySelector('s')).toBeNull();
    expect(container.textContent).not.toContain('Removed');
    expect(container.textContent).not.toContain('Gained');
    expect(container.textContent).not.toContain('(+');
  });
});

it('shows the extra Insight stack in both combat and crafting', () => {
  const { container } = setup('digestion', 0);
  expect(container.textContent).toContain('Gain +1 Items Per Round for the first 3 (+1) rounds.');
  expect(container.textContent).toContain('Gain +1 Pills Per Action for the first 3 (+1) actions.');
  expect(container.textContent).not.toContain('Starts with');
});

it('shows a single minus sign for muscle path penalties', () => {
  const { container } = setup('muscles', 2);
  expect(container.textContent).toContain('-10% Damage Boost');
  expect(container.textContent).toContain('-10% Completion Boost');
  expect(container.textContent).toContain('+20% Healing Boost');
  expect(container.textContent).not.toContain('+-');
});

it('spawns explanations for minor and major uncommon Insight stats in the auxiliary container', () => {
  const { container, auxContainer } = setup('digestion', 2);
  expect(auxContainer.textContent).toContain('Formation Part Recovery');
  expect(auxContainer.textContent).toContain('Increases the output of recipes');
  expect(auxContainer.textContent).toContain('Increases the stats provided by your cauldron');
  expect(auxContainer.textContent).toContain('Increases the stats provided by your flame');
  expect(container.textContent).not.toContain('Increases the output of recipes');
});

it('keeps distinct combat and crafting explanations for Pill Replication', () => {
  const { auxContainer } = setup('digestion', 1);
  expect(auxContainer.textContent).toContain('used during combat');
  expect(auxContainer.textContent).toContain('used during crafting');
});

it('explains selected path stats without explanations for removed comparison rewards', () => {
  const { auxContainer } = setup('eyes', 1, 2);
  expect(auxContainer.textContent).toContain('increases the damage, healing, and barrier');
  expect(auxContainer.textContent).toContain('allows critical hits to chain');
  expect(auxContainer.textContent).toContain('allows critical hits on perfection and completion');
  expect(auxContainer.textContent).not.toContain('raises the chaining cap');
});

it.each([1, 2])('retains reduced Item Effectiveness for alternate Insight path %s', (option) => {
  const { container } = setup('digestion', option);
  expect(container.textContent?.match(/\+10% Item Effectiveness \(-5%\)/g)).toHaveLength(2);
  expect(
    [...container.querySelectorAll('s')].filter((node) =>
      node.textContent?.includes('Item Effectiveness'),
    ),
  ).toHaveLength(0);
  if (option === 1) {
    expect(container.textContent?.match(/\+1 Pill Replication/g)).toHaveLength(2);
  }
  if (option === 2) {
    expect(container.textContent).toContain('+1 Formation Part Recovery');
    expect(container.textContent).toContain('+25% Production');
    expect(container.textContent).toContain('Cauldron Boost: +20%');
    expect(container.textContent).toContain('Flame Boost: +20%');
  }
});

it('shows Piercing cap gains and strikes them out when leaving the path', () => {
  const { container, update } = setup('eyes', 2, 0);
  expect(container.textContent).toContain('+1% Overcrit Cap Bonus');
  expect(container.textContent).toContain('+7.5% Overcrit');
  expect(container.querySelector('s')?.textContent).toBe('+7.5% Overcrit');
  expect(container.textContent).toContain('compounding within each chain');
  update(1, 2);
  expect(
    [...container.querySelectorAll('s')].some(
      (node) => node.textContent === '+1% Overcrit Cap Bonus',
    ),
  ).toBe(true);
  expect(container.textContent).toContain('+15% Crit Multiplier');
});

it('uses modded threshold levels and intervals in both rewards and descriptions', () => {
  const original = forgedStats.eyes;
  forgedStats.eyes = {
    ...original,
    thresholds: { minor: { at: 12, interval: 4 }, major: { at: 18, interval: 7 } },
  };
  try {
    const { container } = setup('eyes', 0, 0);
    expect(container.textContent).toContain('Unlocked at 12');
    expect(container.textContent).toContain('Unlocked at 18');
    expect(container.textContent).toContain('×3');
    expect(container.textContent).not.toContain('Locked');
    expect(container.textContent).toContain('+22.5% Overcrit');
    expect(container.textContent).toContain('every 4 stat points');
    expect(container.textContent).toContain('every 7 stat points');
  } finally {
    forgedStats.eyes = original;
  }
});

describe('active threshold summaries', () => {
  function preview(value: number, activeOnly = false, effectMode?: 'combat' | 'crafting') {
    const store = configureStore({ reducer: rootReducer });
    return render(
      <Provider store={store}>
        <KeyStateContext.Provider value={{ keyDown: {} }}>
          <AwakeningPreview
            stat="dantian"
            value={value}
            pathName="Singularity Dantian"
            activeOnly={activeOnly}
            effectMode={effectMode}
          />
        </KeyStateContext.Provider>
      </Provider>,
    );
  }

  it('marks the minor active and the major locked at 15', () => {
    const { container } = preview(15);
    expect(container.textContent).toContain('Unlocked at 15');
    expect(container.textContent).toContain('Unlocked at 20');
    expect(container.textContent).not.toContain('×1');
    expect(container.textContent).toContain('+5% Barrier Resistance');
    expect(container.textContent).toContain('+5% Qi Cost Reduction');
  });

  it.each([
    [20, 1, 100],
    [29, 1, 100],
    [30, 2, 200],
    [40, 3, 300],
  ])('renders the Singularity Damage Boost and cap at %i Dantian', (value, boost, cap) => {
    const { container } = preview(value);
    expect(container.textContent).toContain(
      `Gain ${boost}% Damage Boost per 10% your barrier is filled, up to ${cap}% Damage Boost.`,
    );
    expect(container.textContent).toContain(
      '+100% to the Damage Boost cap every 10 Dantian afterwards',
    );
  });

  it('keeps combat effects out of the crafting current summary', () => {
    const combat = preview(25, true, 'combat');
    expect(combat.container.textContent).toContain('Damage Boost');
    combat.unmount();
    const crafting = preview(25, true, 'crafting');
    expect(crafting.container.textContent).not.toContain('Damage Boost');
    expect(crafting.container.textContent).not.toBe('');
  });

  it('shows repeat multipliers while retaining the first unlock threshold', () => {
    const { container } = preview(35);
    expect(container.textContent).toContain('Unlocked at 15');
    expect(container.textContent).toContain('Unlocked at 20');
    expect(container.textContent).toContain('×3');
    expect(container.textContent).toContain('×2');
  });

  it('includes only earned effects in the current summary', () => {
    const { container } = preview(15, true);
    expect(container.textContent).toBe('');
    expect(container.textContent).not.toContain('Damage Boost');
    expect(container.textContent).not.toContain('Locked');
    expect(container.textContent).not.toContain('Thresholds repeat');
  });

  it('does not grant preview bonuses below the first threshold', () => {
    const { container } = preview(14, true);
    expect(container.textContent).toBe('');
  });

  it('shows active major effects without threshold headings in the summary', () => {
    const { container } = preview(25, true);
    expect(container.textContent).not.toContain('Starcore Dantian');
    expect(container.textContent).not.toContain('Singularity Dantian');
    expect(container.textContent).not.toContain('In Combat');
    expect(container.textContent).not.toContain('In Crafting');
    expect(container.textContent).not.toContain('Active');
    expect(container.textContent).toContain('Damage Boost');
    expect(container.textContent).not.toContain('Locked');
  });
});

it('shows the crafting reserve buff referenced by Infinite Dantian', () => {
  const { auxContainer } = setup('dantian', 0, 0);
  expect(auxContainer.textContent).toContain('Qi Cost Reduction');
  expect(auxContainer.textContent).toContain('Infinite Dantian');
});

it('does not show nested buffs from replaced Dantian effects', () => {
  const { auxContainer, update } = setup('dantian', 1);
  expect(auxContainer.textContent).not.toContain('Oblivion Dantian');
  expect(auxContainer.textContent).not.toContain('Qi Cost Reduction');
  update(1, 0);
  expect(auxContainer.textContent).not.toContain('Infinite Dantian');
  update(0, 1);
  expect(auxContainer.textContent).toContain('Infinite Dantian');
});

it('omits unreferenced Empyrean Eyes buffs and labels the mode-specific Overcrit explanations', () => {
  const { auxContainer, update } = setup('eyes', 0, 0);
  expect(auxContainer.textContent).not.toContain('Empyrean Eyes');
  expect(auxContainer.textContent).toContain('OvercritCombat');
  expect(auxContainer.textContent).toContain('OvercritCrafting');
  update(1, 0);
  update(0, 1);
  expect(auxContainer.textContent).not.toContain('Empyrean Eyes');
});

it('describes muscle growth directly and displays the initial Eternal Flesh recovery counters', () => {
  const muscles = setup('muscles', 0, 0);
  expect(muscles.container.textContent).toContain('Power initially');
  expect(muscles.container.textContent).toContain('after each fusion action');
  expect(muscles.container.textContent).not.toContain('stacks');
  muscles.unmount();
  const flesh = setup('flesh', 1, 1);
  expect(flesh.container.textContent?.match(/Recoveries used: 0 \/ 1/g)).toHaveLength(2);
  expect(flesh.container.textContent).not.toContain('first 1 time');
});

it('does not duplicate auxiliary explanations between current benefits and the full preview', () => {
  const { auxContainer } = setup('eyes', 0, 0, true);
  expect(auxContainer.textContent).not.toContain('Empyrean Eyes');
  expect(auxContainer.textContent?.match(/allows critical hits to chain/g)).toHaveLength(1);
});

it('scales direct descriptions at repeated major thresholds', () => {
  const insight = setup('digestion', 0, 0, false, 40);
  expect(insight.container.textContent).toContain('for the first 9 rounds.');
  expect(insight.container.textContent).toContain('for the first 9 actions.');
  insight.unmount();
  const eyes = setup('eyes', 0, 0, false, 40);
  expect(eyes.container.textContent?.match(/gain \+75% Overcrit/g)).toHaveLength(2);
  eyes.unmount();
  const meridians = setup('meridians', 0, 0, false, 40);
  expect(meridians.container.textContent).toContain('for the first 15 refinement actions.');
  meridians.unmount();
  const dantian = setup('dantian', 0, 0, false, 40);
  expect(dantian.container.textContent).toContain('Store 150%');
  expect(dantian.container.textContent).toContain('(3 times)');
});

it.each([
  [20, 'once'],
  [30, '2 times'],
  [40, '3 times'],
])('describes Formation activation at %s Insight', (value, frequency) => {
  const { container } = setup('digestion', 2, 2, false, value);
  expect(container.textContent).toContain(
    `At the end of each round, activate your Formation ${frequency}.`,
  );
  expect(container.textContent).not.toContain('time(s)');
});
