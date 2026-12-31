import { initCombat } from '../combat/combatActions';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { updateCurrentCombatState } from '../mod/combatStateRegistry';
import { blackCovenantBuff } from '../data/techniques/none/shadow/6/blackCovenant';
import { describe, expect, it, vi } from 'vitest';
import { rootReducer, type RootState } from '../store';
import { readGameState, queryGameRows, plainGameText, type GameDataRow } from './readGameState';
import { configureGame, type ConfigurationStore } from './configureGame';
import { configurationRevision } from './configurationContext';
import { updatePlayer } from '../store/slices/playerSlice';
import {
  configureStanceSchema,
  configureStyleSchema,
  configureCraftingLoadoutSchema,
  gameQuerySchema,
  switchStyleSchema,
} from '../../shared/gameMcp';
import { qiPunch, qiBlock } from '../data/techniques/none/newGame';
import { craftingTechniques } from '../data/crafting/allActions';
import { equipmentFlow } from './equipmentFlow';
import { itemMap } from '../data/items/items';
import { getItemKey } from '../util/itemMatching';
import { newCharacterFlow } from './newCharacterFlow';
import { itemSelectionFlow } from './itemSelectionFlow';
import { childBackgrounds } from '../data/childBackgrounds';
import { startingTreasures } from '../data/newGame';
import { defaultStart } from '../data/alternativeStarts/alternativeStarts';
import { initialStartingStats } from '../util/newGamePointBuy';
import { techniqueMap } from '../data/techniques/techniques';
import { crimsonAmplification } from '../data/techniques/blood/6/crimsonAmplification';
import { updateCompletedCombatSummary } from './combatSummary';
import type { CombatLogEntry } from '../types/combat';

it('validates the whole character proposal before opening the normal start flow', () => {
  const commit = vi.fn();
  const flow = newCharacterFlow(commit);
  const input = {
    forename: 'Test',
    surname: '',
    sex: 'male',
    stats: initialStartingStats,
    background: childBackgrounds[0].name,
    treasure: startingTreasures[0].name,
    scenario: defaultStart.name,
  };
  expect(() => flow.plan({ ...input, stats: { ...input.stats, flesh: 15, muscles: 15 } })).toThrow(
    'budget',
  );
  expect(() => flow.plan({ ...input, treasure: 'missing' })).toThrow('treasure');
  expect(() => flow.plan({ ...input, forename: ' ' })).toThrow();
  const plan = flow.plan(input);
  expect(commit).not.toHaveBeenCalled();
  plan.commit();
  expect(commit).toHaveBeenCalledWith(input);
});

it('selects exact picker entries and preserves disabled-item restrictions', () => {
  const item = Object.values(itemMap)[0];
  const select = vi.fn();
  const blocked = vi.fn();
  const flow = itemSelectionFlow([
    { id: 'owned', item, disabled: false, select },
    { id: 'blocked', item, disabled: true, select: blocked },
  ]);
  expect(() => flow.plan({ item: 'missing' })).toThrow('unavailable');
  expect(() => flow.plan({ item: 'blocked' })).toThrow('disabled');
  const plan = flow.plan({ item: 'owned' });
  expect(select).not.toHaveBeenCalled();
  expect(blocked).not.toHaveBeenCalled();
  plan.commit();
  expect(select).toHaveBeenCalledOnce();
});

it('plans a whole equipment loadout using owned variants without changing inventory during validation', () => {
  const { store } = createStore();
  const player = store.getState().player.player;
  const clothing = Object.values(itemMap).find((item) => item.kind === 'clothing');
  if (!clothing) throw new Error('Missing equipment fixture');
  const inventory = [{ name: clothing.name, stacks: 1 }];
  const commit = vi.fn();
  const flow = equipmentFlow({ player, inventory, commit });
  const input = {
    name: 'Equipment',
    clothing: getItemKey(inventory[0]),
    mount: null,
    flame: null,
    cauldron: null,
    talismans: [],
    artefacts: [],
  };
  expect(() => flow.plan({ ...input, mount: 'unowned' })).toThrow('Unavailable');
  expect(() => flow.plan({ ...input, talismans: [input.clothing] })).toThrow('Unavailable');
  expect(commit).not.toHaveBeenCalled();
  const plan = flow.plan(input);
  expect(inventory[0].stacks).toBe(1);
  expect(store.dispatch).not.toHaveBeenCalled();
  plan.commit();
  expect(commit).toHaveBeenCalledWith(
    'Equipment',
    expect.objectContaining({ clothing: inventory[0] }),
  );
});

function createStore(withStoredStyle = true) {
  const initial = rootReducer(undefined, { type: '@@INIT' });
  const craft = craftingTechniques.find((technique) => technique.name !== 'Wait');
  if (!craft) throw new Error('Missing crafting fixture');
  let state: RootState = {
    ...initial,
    gameData: { ...initial.gameData, flags: {} },
    newGame: { ...initial.newGame, characterCreated: true },
    screen: { screen: 'location' },
    player: {
      ...initial.player,
      player: {
        ...initial.player.player,
        knownTechniques: [{ name: qiPunch.name }, { name: qiBlock.name }],
        stances: [],
        craftingTechniques: [{ technique: craft.name }],
        currentStyle: {
          name: 'Original',
          id: 'style',
          stances: [],
          autoUseLoadoutId: 'combat-pills',
        },
        storedStyles: withStoredStyle ? [
          {
            name: 'Original',
            id: 'style',
            stances: [],
            autoUseLoadoutId: 'combat-pills',
          },
        ] : undefined,
        currentCraftingLoadout: {
          name: 'Original craft',
          id: 'craft',
          loadout: [],
          craftingAutoUseLoadoutId: 'craft-pills',
        },
      },
    },
  };
  const dispatch = vi.fn<ConfigurationStore['dispatch']>((action) => {
    state = rootReducer(state, action);
  });
  return { store: { getState: () => state, dispatch }, craft };
}

describe('compact game queries', () => {
  it('searches and pages summaries without evaluating detail factories', () => {
    const details = vi.fn(() => ({ nested: 'x'.repeat(200_000) }));
    const rows: GameDataRow[] = Array.from({ length: 70 }, (_, index) => ({
      id: `item-${index}`,
      summary: { name: `Pill ${index}`, type: index % 2 ? 'healing' : 'poison' },
      details,
    }));
    const query = gameQuerySchema.parse({ section: 'inventory', query: 'PILL HEAL', limit: 3 });
    const first = JSON.parse(queryGameRows(rows, query).text);
    expect(first).toMatchObject({ total: 35, nextOffset: 3 });
    expect(first.data['0'].id).toBe('item-1');
    expect(details).not.toHaveBeenCalled();
    const next = JSON.parse(queryGameRows(rows, { ...query, offset: first.nextOffset }).text);
    expect(next.data['3'].id).toBe('item-7');
    const detail = queryGameRows(rows, { ...query, id: 'item-1', path: ['nested'] });
    expect(details).toHaveBeenCalledTimes(1);
    expect(detail.text.length).toBeLessThanOrEqual(12_000);
    expect(JSON.parse(detail.text)).toMatchObject({
      unit: 'characters',
      total: 200000,
      nextOffset: 1200,
    });
  });
  it('returns an overview and learned technique summaries without asset or definition trees', () => {
    const { store } = createStore();
    const overview = readGameState(store.getState(), gameQuerySchema.parse({}));
    expect(overview.text.length).toBeLessThan(2000);
    expect(JSON.parse(overview.text).data.configuration.techniqueSlots).toBe(2);
    const skills = readGameState(
      store.getState(),
      gameQuerySchema.parse({ section: 'skills', query: 'punch' }),
    );
    expect(JSON.parse(skills.text)).toMatchObject({ total: 1 });
    expect(skills.text).not.toContain('icon');
    expect(skills.text).not.toContain('definition');
    const skill = Object.values(techniqueMap).find(
      (technique) =>
        technique.costs?.length || technique.itemCosts?.length || technique.dropletCost,
    );
    if (!skill) throw new Error('Missing resource-cost skill fixture');
    const skillState = {
      ...store.getState(),
      player: {
        ...store.getState().player,
        player: {
          ...store.getState().player.player,
          knownTechniques: [
            ...store.getState().player.player.knownTechniques,
            { name: skill.name },
          ],
        },
      },
    };
    const completeSkill = JSON.parse(
      readGameState(skillState, gameQuerySchema.parse({ section: 'skills', id: skill.name })).text,
    ).data;
    if (skill.costs) expect(completeSkill.costs).toBeDefined();
    if (skill.itemCosts) expect(completeSkill.itemCosts).toBeDefined();
    if (skill.dropletCost) expect(completeSkill.dropletCost).toBeDefined();
    const resourceName =
      skill.itemCosts?.[0]?.itemName ??
      (skill.costs?.[0] ? plainGameText(skill.costs[0].buff.name) : undefined);
    if (resourceName) {
      const resourceSearch: { data: Record<string, { id: string }> } = JSON.parse(
        readGameState(
          skillState,
          gameQuerySchema.parse({ section: 'skills', query: resourceName, limit: 25 }),
        ).text,
      );
      expect(Object.values(resourceSearch.data).some((entry) => entry.id === skill.name)).toBe(
        true,
      );
    }
    if (skill.dropletCost) {
      const dropletSearch: { data: Record<string, { id: string }> } = JSON.parse(
        readGameState(
          skillState,
          gameQuerySchema.parse({ section: 'skills', query: 'droplet', limit: 25 }),
        ).text,
      );
      expect(Object.values(dropletSearch.data).some((entry) => entry.id === skill.name)).toBe(true);
    }
    const indexedState = {
      ...store.getState(),
      player: {
        ...store.getState().player,
        player: {
          ...store.getState().player.player,
          knownTechniques: [
            ...store.getState().player.player.knownTechniques,
            { name: crimsonAmplification.name },
          ],
        },
      },
    };
    for (const keyword of ['damageType', 'vulnerability']) {
      const results: { data: Record<string, { id: string }> } = JSON.parse(
        readGameState(
          indexedState,
          gameQuerySchema.parse({ section: 'skills', query: keyword, limit: 25 }),
        ).text,
      );
      expect(
        Object.values(results.data).some((entry) => entry.id === crimsonAmplification.name),
      ).toBe(true);
    }
    const details = readGameState(
      store.getState(),
      gameQuerySchema.parse({ section: 'skills', id: qiPunch.name, path: ['effects'] }),
    );
    expect(details.text).toContain('damage');
    const conditions = readGameState(
      store.getState(),
      gameQuerySchema.parse({ section: 'stanceConditions', id: 'Enemy Realm' }),
    );
    expect(conditions.isError).not.toBe(true);
    expect(conditions.text).toContain('My Current Realm');
  });
});

describe('validated gameplay configuration', () => {
  it('invalidates a switch revision when an inactive saved style changes', () => {
    const { store } = createStore();
    const before = store.getState();
    const saved = { id: 'other', name: 'Other', stances: [] };
    const withSaved = (name: string) => ({
      ...before,
      player: { ...before.player, player: { ...before.player.player, storedStyles: [{ ...saved, name }] } },
    });
    const revision = configurationRevision(withSaved('First'), 'combat');
    const reply = configureGame({ ...store, getState: () => withSaved('Edited') }, {
      kind: 'switchStyle', input: { expectedRevision: revision, styleId: saved.id },
    });
    expect(reply.text).toContain('stale_revision');
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('keeps a legacy active style available when creating a second style', () => {
    const { store } = createStore(false);
    const initial = store.getState();
    const input = configureStyleSchema.parse({
      expectedRevision: configurationRevision(initial, 'combat'), createNew: true,
      name: 'Second', stances: [{ name: 'Guard', techniques: [qiBlock.name] }],
    });
    expect(configureGame(store, { kind: 'configureStyle', input }).isError).toBe(false);
    expect(store.getState().player.player.storedStyles?.[0]).toEqual(initial.player.player.currentStyle);
  });

  it('saves the first active equipment loadout and updates it in place on the next edit', () => {
    const state = rootReducer(undefined, { type: 'test' });
    const loadout = { id: 'first', name: 'First', equipment: { talismans: [], artefacts: [] } };
    const first = rootReducer(state, updatePlayer({
      ...state.player.player, currentEquipmentLoadout: loadout, storedEquipmentLoadouts: undefined,
    }));
    expect(first.player.player.storedEquipmentLoadouts).toEqual([first.player.player.currentEquipmentLoadout]);
    const renamed = rootReducer(first, updatePlayer({
      ...first.player.player, currentEquipmentLoadout: { ...loadout, name: 'Edited' },
    }));
    expect(renamed.player.player.storedEquipmentLoadouts).toEqual([renamed.player.player.currentEquipmentLoadout]);
  });
  it('creates a saved style and switches back to an existing style by revision-guarded ID', () => {
    const { store } = createStore();
    const createInput = configureStyleSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'combat'),
      name: 'Puppet Counter',
      createNew: true,
      stances: [{ name: 'Opening Guard', techniques: [qiBlock.name] }],
    });
    const created = JSON.parse(
      configureGame(store, { kind: 'configureStyle', input: createInput }).text,
    );
    expect(created.applied).toBe(true);
    expect(created.styleId).toBe(store.getState().player.player.currentStyle?.id);
    expect(store.getState().player.player.storedStyles).toHaveLength(2);

    const switchInput = switchStyleSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'combat'),
      styleId: 'style',
    });
    expect(configureGame(store, { kind: 'switchStyle', input: switchInput }).isError).toBe(false);
    expect(store.getState().player.player.currentStyle?.id).toBe('style');
  });
  it('dry-runs and applies a whole stance in one reducer action, preserving unrelated state and bindings', () => {
    const { store } = createStore();
    const before = store.getState();
    const input = configureStanceSchema.parse({
      expectedRevision: configurationRevision(before, 'combat'),
      dryRun: true,
      stance: {
        name: 'Opening Guard',
        techniques: [qiBlock.name, qiPunch.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    });
    const dryRun = configureGame(store, { kind: 'configureStance', input });
    expect(dryRun.isError).toBe(false);
    expect(store.dispatch).not.toHaveBeenCalled();
    expect(store.getState()).toBe(before);
    const applied = configureGame(store, {
      kind: 'configureStance',
      input: { ...input, dryRun: false },
    });
    expect(applied.isError).toBe(false);
    expect(store.dispatch).toHaveBeenCalledTimes(1);
    expect(store.getState().player.player.stances[0]).toMatchObject(input.stance);
    expect(store.getState().inventory).toBe(before.inventory);
    expect(store.getState().player.player.currentStyle?.autoUseLoadoutId).toBe('combat-pills');
    expect(configureGame(store, { kind: 'configureStance', input }).text).toContain(
      'stale_revision',
    );
    expect(store.dispatch).toHaveBeenCalledTimes(1);
  });
  it('rejects an invalid last stance without partially applying earlier ones', () => {
    const { store } = createStore();
    const before = store.getState();
    const input = configureStyleSchema.parse({
      expectedRevision: configurationRevision(before, 'combat'),
      name: 'New style',
      stances: [
        { name: 'Valid', techniques: [qiPunch.name] },
        { name: 'Invalid', techniques: ['Not learned'] },
      ],
    });
    expect(configureGame(store, { kind: 'configureStyle', input }).text).toContain(
      'validation_failed',
    );
    expect(store.dispatch).not.toHaveBeenCalled();
    expect(store.getState()).toBe(before);
  });
  it('uses the editor reconciler to insert a stance into a rotation atomically', () => {
    const { store } = createStore();
    const first = configureStanceSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'combat'),
      stance: {
        name: 'First',
        techniques: [qiPunch.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    });
    expect(configureGame(store, { kind: 'configureStance', input: first }).isError).toBe(false);
    store.dispatch.mockClear();
    const second = configureStanceSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'combat'),
      stance: {
        name: 'Second',
        techniques: [qiBlock.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    });
    expect(configureGame(store, { kind: 'configureStance', input: second }).isError).toBe(false);
    expect(store.dispatch).toHaveBeenCalledTimes(1);
    expect(store.getState().player.player.stances.map((stance) => stance.stanceRule)).toEqual([
      { kind: 'rotation', position: 1 },
      { kind: 'rotation', position: 0 },
    ]);
  });
  it('applies a whole style with a conditional cycle in one action', () => {
    const { store } = createStore();
    const input = configureStyleSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'combat'),
      name: 'Cycle Style',
      stances: [
        {
          name: 'Guard',
          techniques: [qiBlock.name],
          stanceRule: { kind: 'conditionalRotation', cycleId: 'recover', position: 0 },
        },
      ],
      cycles: [
        {
          id: 'recover',
          name: 'Recover',
          position: 0,
          rootOperator: 'AND',
          blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
        },
      ],
    });
    expect(configureGame(store, { kind: 'configureStyle', input }).isError).toBe(false);
    expect(store.dispatch).toHaveBeenCalledTimes(1);
    expect(store.getState().player.player.currentStyle).toMatchObject({
      name: 'Cycle Style',
      conditionalCycles: input.cycles,
      autoUseLoadoutId: 'combat-pills',
    });
  });
  it('sets a complete crafting loadout while preserving its paired items', () => {
    const { store, craft } = createStore();
    const input = configureCraftingLoadoutSchema.parse({
      expectedRevision: configurationRevision(store.getState(), 'crafting'),
      name: 'Alchemy',
      techniques: [craft.name],
    });
    expect(configureGame(store, { kind: 'configureCraftingLoadout', input }).isError).toBe(false);
    expect(store.dispatch).toHaveBeenCalledTimes(1);
    expect(store.getState().player.player.currentCraftingLoadout).toMatchObject({
      name: 'Alchemy',
      loadout: [craft.name],
      craftingAutoUseLoadoutId: 'craft-pills',
    });
  });
});

it('reads current combat buff mechanics and live values through expandable paths', () => {
  const { store } = createStore();
  const base = store.getState();
  const entity = createPlayerCombatEntity(base.player.player, base.breakthrough, {});
  const payload = {
    ...base.combat,
    enemies: [],
    player: base.player.player,
    breakthrough: base.breakthrough,
    playerState: entity,
    enemyState: entity,
  };
  const combat = initCombat(payload, {}, []);
  if (!combat.playerState) throw new Error('Combat fixture unavailable');
  combat.playerState.buffs = [{ ...blackCovenantBuff, stacks: 3, internalState: { counter: 7 } }];
  updateCurrentCombatState(combat);
  const state = { ...base, combat: payload };
  const query = gameQuerySchema.parse({
    section: 'combat',
    detail: true,
    path: ['player', 'buffs', '0', 'mechanics', 'internalState'],
  });
  expect(JSON.parse(readGameState(state, query).text).data).toEqual({ counter: 7 });
  const details = readGameState(state, { ...query, path: ['player', 'buffs', '0', 'mechanics'] });
  expect(details.text).toContain('damageInterceptorEffects');
  expect(details.text).not.toContain('applicationEntity');
  const hp = readGameState(state, { ...query, path: ['player', 'effectiveStats', 'hp'] });
  expect(JSON.parse(hp.text).data).toBe(combat.playerState.stats.hp);

  combat.combatState = 'defeat';
  combat.roundNum = 2;
  const failedCast: CombatLogEntry = {
    path: 'combat.technique.failed',
    entity: combat.playerState.entityType,
    message: 'Qi was insufficient',
    meta: { failed: true, techniqueName: 'Heavy Strike', failedResource: 'Qi' },
    state: {
      player: { hp: 42, maxHp: 100, barrier: 12, stance: 'Guard' },
      enemy: { hp: 70, maxHp: 100, barrier: 4, stance: 'Assault' },
    },
  };
  const endRound: CombatLogEntry = {
    path: 'combat.round.end',
    entity: 'System',
    message: 'Round Ended',
    meta: { roundEnd: true },
    state: {
      player: { hp: 25, maxHp: 100, barrier: 3, stance: 'Guard' },
      enemy: { hp: 40, maxHp: 100, barrier: 0, stance: 'Assault' },
    },
  };
  const fatalHit: CombatLogEntry = {
    path: 'combat.damage',
    entity: combat.enemyState?.entityType ?? 'Enemy',
    message: 'Fatal strike',
    meta: { techniqueName: 'Fatal Strike' },
    state: {
      player: { hp: 0, maxHp: 100, barrier: 0, stance: 'Guard' },
      enemy: { hp: 40, maxHp: 100, barrier: 0, stance: 'Assault' },
    },
  };
  updateCompletedCombatSummary(combat, [
    failedCast,
    { ...failedCast, meta: { puppetDeath: 'Iron Guardian' } },
    endRound,
    fatalHit,
  ]);
  const summary = JSON.parse(
    readGameState(state, gameQuerySchema.parse({ section: 'combatSummary' })).text,
  ).data;
  expect(summary).toMatchObject({
    outcome: 'defeat',
    rounds: 2,
    puppetDeaths: { 0: 'Iron Guardian' },
    castFailures: { 0: { round: 1, technique: 'Heavy Strike', resource: 'Qi' } },
    fatalHit: { round: 2, technique: 'Fatal Strike', message: 'Fatal strike' },
    perRound: {
      0: { round: 1, stance: 'Guard', minHp: 25, minBarrier: 3 },
      1: { round: 2, stance: 'Guard', minHp: 0, minBarrier: 0 },
    },
  });
});
