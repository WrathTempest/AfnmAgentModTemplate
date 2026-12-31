// @vitest-environment node
import '../../test/worldShapingMap';
import { configureStore } from '@reduxjs/toolkit';
import { expect, it } from 'vitest';
import { enhancedReducer, rootReducer } from '..';
import { firmament } from '../../data/worldShaping/firmament';
import { familyLoadouts, worldPopulation } from '../../data/worldShaping/population';
import { createProvinces } from '../../screens/worldShaping/map/provinces';
import type { QitherSkill, WorldDevelopment } from '../../types/worldShaping';
import { createNewFigment, manifestFigment, setWorldAspect } from './breakthroughSlice';
import { advanceDays } from './calendarSlice';
import { setFlag } from './gameDataSlice';
import { updatePlayer } from './playerSlice';
import {
  canChallengeFirmament,
  canCleanseProvince,
  claimProvince,
  currentFirmament,
  meditateAtPillar,
  reshapeProvince,
  setWorldDevelopment,
  shapingCap,
  shapingPerMonth,
  unlockQitherSkill,
  winWorldShapingBattle,
} from './worldShapingSlice';

const tree = createProvinces();

function campaign(primary = 'Fateling') {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ immutableCheck: false, serializableCheck: false }),
  });
  const { dispatch } = store;
  dispatch(setWorldAspect('fate'));
  dispatch(createNewFigment({ primary }));
  const figmentId = store.getState().breakthrough.lifeFlourishing?.evokedFigmentId;
  if (!figmentId) throw Error('Missing figment');
  dispatch(manifestFigment({ figmentId, name: 'Test', year: 1066, month: 1, locationName: '' }));
  dispatch(updatePlayer({ ...store.getState().player.player, realm: 'worldShaping' }));
  const world = () => store.getState().worldShaping;
  const cleanse = (provinceId: string) =>
    dispatch(winWorldShapingBattle({ kind: 'province', provinceId }));
  const claim = (id: string) => {
    cleanse(id);
    dispatch(claimProvince(id));
  };
  return { store, world, dispatch, claim, cleanse };
}

it('assigns a starting sect from the manifested family and the pillar aspect', () => {
  const { world } = campaign();
  const [loadout] = familyLoadouts(worldPopulation('Fateling').families);
  expect(world().provinces.home).toEqual({
    status: 'claimed',
    aspectId: 'fate',
    development: { kind: 'sect', loadoutName: loadout.name },
  });
});

it('initialises old saves and round trips only campaign progress through the root reducer', () => {
  const { store, claim, dispatch, world } = campaign();
  const { worldShaping: initial, ...legacy } = store.getState();
  expect(
    enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: legacy }).worldShaping,
  ).toEqual(initial);
  dispatch(reshapeProvince({ provinceId: tree.pillar.id, aspectId: 'ice' }));
  dispatch(setWorldDevelopment({ provinceId: 'home' }));
  claim('bank');
  expect(world().provinces.bank).toMatchObject({ aspectId: 'fate' });
  dispatch(setWorldDevelopment({ provinceId: 'bank', development: { kind: 'shrine' } }));
  dispatch(reshapeProvince({ provinceId: 'bank', aspectId: 'ice' }));
  const payload: unknown = JSON.parse(JSON.stringify(store.getState()));
  const restored = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload });
  expect(restored.worldShaping).toEqual(world());
  expect(restored.worldShaping.pillarAspectId).toBe('ice');
  expect(restored.worldShaping.provinces.home).toEqual({ status: 'claimed', aspectId: 'fate' });
  expect(restored.worldShaping.provinces.bank).toEqual({
    status: 'claimed',
    aspectId: 'ice',
    development: { kind: 'shrine' },
  });
  expect(restored.worldShaping.shaping).toBe(shapingCap - firmament[0].claimCost);
  const migrated = enhancedReducer(undefined, {
    type: 'RESTORE_STATE',
    payload: {
      ...legacy,
      worldShaping: { ...world(), provinces: { bank: world().provinces.bank } },
    },
  });
  expect(migrated.worldShaping.provinces.bank).toEqual(world().provinces.bank);
  expect(migrated.worldShaping.provinces.home).toMatchObject({
    status: 'claimed',
    aspectId: 'ice',
    development: { kind: 'sect' },
  });
  expect(migrated.worldShaping.shaping).toBe(shapingCap - firmament[0].claimCost);
  expect(campaign().world()).toEqual(initial);
});

it('requires cleansing before a claim and inherits the adjacent aspect', () => {
  const { dispatch, world, cleanse } = campaign();
  dispatch(claimProvince('bank'));
  expect(world().provinces.bank).toBeUndefined();
  cleanse('bank');
  expect(world().provinces.bank).toEqual({ status: 'cleansed' });
  dispatch(reshapeProvince({ provinceId: 'home', aspectId: 'ice' }));
  dispatch(claimProvince('bank'));
  expect(world().provinces.bank).toEqual({ status: 'claimed', aspectId: 'ice' });
  dispatch(claimProvince('bank'));
  expect(world().shaping).toBe(shapingCap - firmament[0].claimCost);
});

it('requires a claimed rim before breaching and ignores repeated victories', () => {
  const { dispatch, claim, world } = campaign();
  const push = () =>
    dispatch(winWorldShapingBattle({ kind: 'firmament', stratum: firmament[0].stratum }));
  push();
  expect(world().breachedStrata).toEqual([]);
  claim('gate');
  expect(canChallengeFirmament(world())).toBe(true);
  push();
  expect(currentFirmament(world())).toBe(firmament[1]);
  const breached = world();
  push();
  expect(world()).toBe(breached);
});

it('requires claiming the approach even when the keystone is visible, and rewards it once', () => {
  const { claim, cleanse, world } = campaign();
  const shelf = tree.get('shelf');
  claim('bank');
  cleanse('gate');
  claim(shelf.id);
  expect(world().provinces[shelf.id]).toBeUndefined();
  claim('gate');
  expect(canCleanseProvince(world(), shelf)).toBe(true);
  const points = world().qitherPoints;
  claim(shelf.id);
  expect(world().provinces[shelf.id]?.status).toBe('claimed');
  expect(world().qitherPoints - points).toBe(shelf.keystone?.qitherPoints);
  const claimed = world();
  claim(shelf.id);
  expect(world()).toBe(claimed);
});

it('replenishes Shaping once per calendar rollover, including skipped months', () => {
  const { dispatch, claim, world } = campaign();
  dispatch(setFlag({ flag: 'month', value: 0 }));
  claim('bank');
  const balance = world().shaping;
  dispatch(advanceDays(29));
  expect(world().shaping).toBe(balance);
  dispatch(advanceDays(1));
  expect(world().shaping).toBe(balance + shapingPerMonth);
  dispatch(advanceDays(60));
  expect(world().shaping).toBe(balance + 3 * shapingPerMonth);
  dispatch(advanceDays(30));
  expect(world().shaping).toBe(shapingCap);
});

it('indexes developments by assignment and aspect as regions join and split', () => {
  const { store, dispatch, claim } = campaign();
  dispatch(setWorldDevelopment({ provinceId: 'home' }));
  dispatch(reshapeProvince({ provinceId: 'home', aspectId: 'heartland' }));
  const bonuses = () => store.getState().breakthrough.worldShaping?.bonuses;
  const sect = { kind: 'sect', loadoutName: 'Scholar' } satisfies WorldDevelopment;
  for (const provinceId of ['bank', 'gate']) {
    claim(provinceId);
    dispatch(reshapeProvince({ provinceId, aspectId: 'fate' }));
    dispatch(setWorldDevelopment({ provinceId, development: sect }));
  }
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 2 } });
  claim('linkA');
  claim('linkB');
  for (const provinceId of ['linkA', 'linkB'])
    dispatch(reshapeProvince({ provinceId, aspectId: 'fate' }));
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 8 } });
  dispatch(reshapeProvince({ provinceId: 'linkA', aspectId: 'ice' }));
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 3 } });
  dispatch(reshapeProvince({ provinceId: 'bank', aspectId: 'ice' }));
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 2, ice: 2 } });

  const provinceId = 'bank';
  dispatch(
    setWorldDevelopment({ provinceId, development: { kind: 'sect', loadoutName: 'Guard' } }),
  );
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 2 }, Guard: { ice: 2 } });
  dispatch(
    setWorldDevelopment({ provinceId, development: { kind: 'workshop', treasureName: 'Bell' } }),
  );
  expect(bonuses()?.workshop).toEqual({ Bell: { ice: 2 } });
  expect(bonuses()?.sect).toEqual({ Scholar: { fate: 2 } });
  dispatch(setWorldDevelopment({ provinceId }));
  expect(bonuses()?.workshop).toEqual({});
  const before = bonuses();
  dispatch(meditateAtPillar());
  expect(bonuses()).toBe(before);
});

it('sums sites under a shared key per kind and rebuilds stale bonuses on load', () => {
  const { store, dispatch, claim } = campaign();
  const stale = store.getState().breakthrough;
  const sites = ['bank', 'gate'];
  for (const id of sites) claim(id);
  for (const kind of ['city', 'shrine', 'altar'] as const) {
    for (const provinceId of sites)
      dispatch(setWorldDevelopment({ provinceId, development: { kind } }));
    const expected = { all: { fate: 6 } };
    expect(store.getState().breakthrough.worldShaping?.bonuses[kind]).toEqual(expected);
    const restored = enhancedReducer(undefined, {
      type: 'RESTORE_STATE',
      payload: { ...store.getState(), breakthrough: stale },
    });
    expect(restored.breakthrough.worldShaping?.bonuses[kind]).toEqual(expected);
  }
});

it('charges only for newly unlocked skills whose prerequisites are met', () => {
  const { dispatch, claim, world } = campaign();
  claim('gate');
  claim('shelf');
  const balance = world().qitherPoints;
  const root: QitherSkill = {
    id: 'origin',
    displayName: 'Origin',
    description: '',
    icon: '',
    cost: 1,
    effect: { kind: 'originTechniques' },
  };
  const child: QitherSkill = {
    ...root,
    id: 'higher',
    cost: 2,
    parent: root,
    effect: { kind: 'unitRealm', realm: 'meridianOpening' },
  };
  for (const skill of [child, root, root, child, child]) dispatch(unlockQitherSkill(skill));
  expect(world().unlockedSkillIds).toEqual([root.id, child.id]);
  expect(world().qitherPoints).toBe(balance - root.cost - child.cost);
});
