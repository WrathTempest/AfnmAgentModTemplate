// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store';
import { listGameFlows, runGameFlow } from '../../mcp/gameFlows';
import { gameFlowQuerySchema } from '../../../shared/gameMcp';
import {
  addQuest,
  completeGuidance,
  removeQuest,
  saveGuidanceStyles,
} from '../../store/slices/questSlice';
import { navigateToGuidance } from '../../store/slices/screenSlice';
import { markGuidanceUnavailable, replaceSectState } from '../../store/slices/sectSlice';
import { acceptGuidanceQuest, getGuidanceMissionOffer } from './guidanceMission';
import {
  buyGuidanceOffer,
  guidanceAllowance,
  guidanceOffers,
  refundGuidancePurchase,
  remainingFavour,
} from './guidanceStore';
import { clearGuidanceLoadout } from './guidanceReference';
import { setFlag } from '../../store/slices/gameDataSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { cleanupCombat, finishGuidanceTrial, initCombat } from '../../store/slices/combatSlice';
import type { SectDisciple } from '../../types/sect';
import type { StanceRowProps } from '../../components/game/techniques/StanceRow';
import type { EditStanceProps } from '../../components/game/techniques/EditStance';
import { elderGuidanceSlipMissions, guidanceSlipMissions } from '../../data/quests/sectLocations/slipMissions';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import {
  guidanceCalibrationVersion,
  makeGuidanceCombat,
  makeGuidanceFighter,
  prepareDiscipleGuidance,
} from './guidanceData';
import { ManageStances } from '../../components/game/techniques/ManageStances';
import { DiscipleGuidanceScreen } from './DiscipleGuidanceScreen';
import { itemMap } from '../../data/items/items';
import { techniqueMap } from '../../data/techniques/techniques';
import { t } from '../../util/translation';
import { groupItemsGrid, groupTechniquesGrid } from '../../util/groupItems';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { EquipmentComponent } from '../../components/game/EquipmentComponent';
import { addItemBatch } from '../../store/slices/inventorySlice';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../../components/mui/ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));
vi.mock('../../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({
    title,
    children,
    onClose,
  }: {
    title?: string;
    children?: React.ReactNode;
    onClose?: () => void;
  }) => (
    <section aria-label={title}>
      <button onClick={onClose}>Close</button>
      {children}
    </section>
  ),
}));
vi.mock('../../components/game/techniques/EditStance', () => ({
  EditStance: ({ index, stance, realm, availableTechniques, onModifyStance }: EditStanceProps) => (
    <section aria-label="Stance Editor">
      <span>{realm}</span>
      <button
        onClick={() =>
          onModifyStance(index, {
            ...stance,
            techniques: [availableTechniques[availableTechniques.length - 1].name],
          })
        }
      >
        Save Technique
      </button>
    </section>
  ),
}));
vi.mock('../../components/game/techniques/StanceRow', () => ({
  StanceRow: ({
    stance,
    index,
    combatEntity,
    getTechnique,
    onRuleChange,
    onEdit,
    onDelete,
    deleteDisabled,
  }: StanceRowProps) => (
    <div role="group" aria-label={stance.name}>
      <span>{combatEntity.realm}</span>
      <span>{getTechnique(stance.techniques[0])?.name}</span>
      <button onClick={() => onRuleChange({ kind: 'opener', position: 0 })}>Set Opener</button>
      <button onClick={() => onEdit(index)}>Edit</button>
      <button onClick={() => onDelete(index)} disabled={deleteDisabled}>
        Delete
      </button>
    </div>
  ),
}));

const disciple: SectDisciple = {
  memberType: 'generated',
  id: 'guidance-test',
  forename: 'Test',
  surname: 'Disciple',
  sex: 'female',
  visualId: 'femaleI',
  rank: 'outerDisciple',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  ageMonths: 240,
  aptitude: 0.5,
  coreCompressions: 0,
  monthsAtProgress: 0,
  monthsRequiredForProgress: 12,
  school: 'fist',
  inductedAt: { year: 1, month: 1, day: 1 },
  rankedAt: { year: 1, month: 1, day: 1 },
};
const questName = guidanceSlipMissions[0].name;
const makeStore = (legacyTrial = false) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === disciple.realm);
  if (!puppet) throw new Error('Missing Meridian Opening beast puppet');
  const guidance = prepareDiscipleGuidance(disciple);
  // Editor tests use stable names independently of the selected authored build.
  guidance.style.stances = guidance.style.stances.slice(0, 2).map((stance, index) => ({
    ...stance,
    name: index === 0 ? 'Foundation' : 'Pressure',
  }));
  store.dispatch(
    replaceSectState({
      ...store.getState().sect,
      disciples: [{ ...disciple, guidance }],
    }),
  );
  store.dispatch(
    addQuest(questName, {
      guidance: {
        discipleId: disciple.id,
        puppetId: puppet.id,
        targetTier: 2,
        calibrationVersion: legacyTrial ? undefined : guidanceCalibrationVersion,
        completed: false,
      },
    }),
  );
  store.dispatch(navigateToGuidance(questName));
  return store;
};

afterEach(cleanup);

describe('disciple guidance editor', () => {
  it('spends one disciple allowance across both store tabs and refunds unused purchases', async () => {
    // GameButton shares a 300 ms cooldown across the dialog.
    const click = async (button: HTMLElement) => {
      await new Promise((resolve) => setTimeout(resolve, 310));
      fireEvent.click(button);
    };
    const store = makeStore();
    const before = store.getState();
    const initial = before.sect.disciples[0].guidance;
    if (!initial) throw new Error('Missing guidance');
    const offers = guidanceOffers(disciple, initial);
    const technique = offers.find((entry) => entry.kind === 'technique');
    const gear = offers.find((entry) => entry.kind === 'equipment');
    if (!technique || !gear) throw new Error('Missing guidance stock');
    const techniqueLabel = t(techniqueMap[technique.name].displayName ?? technique.name);
    const gearLabel = t(itemMap[gear.name].displayName ?? gear.name);
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    await click(screen.getByRole('button', { name: /Store.*favour/ }));
    const dialog = within(screen.getByRole('region', { name: 'Disciple Store' }));
    const visibleOffers = () =>
      dialog.getAllByLabelText(/^Buy /).map((button) => button.getAttribute('aria-label'));
    const techniques = offers
      .filter((offer) => offer.kind === 'technique')
      .map((offer) => techniqueMap[offer.name]);
    expect(visibleOffers()).toEqual(
      groupTechniquesGrid(techniques, 6, () => true)
        .rows.flat()
        .map((entry) => 'Buy ' + t(entry.displayName ?? entry.name)),
    );
    const selectTab = (name: string) => fireEvent.click(dialog.getByRole('tab', { name }));
    selectTab('Blood');
    const blood = techniques.filter((entry) => getTechniqueTypes(entry).includes('blood'));
    expect(visibleOffers()).toEqual(
      blood.map((entry) => 'Buy ' + t(entry.displayName ?? entry.name)),
    );
    const search = dialog.getByRole('textbox');
    fireEvent.change(search, { target: { value: 'Meridian Opening' } });
    expect(visibleOffers()).toEqual(
      blood
        .filter((entry) => entry.realm === 'meridianOpening')
        .map((entry) => 'Buy ' + t(entry.displayName ?? entry.name)),
    );
    fireEvent.change(search, { target: { value: '' } });
    selectTab('All');
    await click(dialog.getByLabelText('Buy ' + techniqueLabel));
    fireEvent.click(dialog.getByRole('tab', { name: 'Equipment' }));
    const equipment = offers
      .filter((offer) => offer.kind === 'equipment')
      .map((offer) => itemMap[offer.name]);
    expect(visibleOffers()).toEqual(
      groupItemsGrid(equipment, 6, disciple.realm, 'all')
        .rows.flat()
        .map((entry) => 'Buy ' + t(entry.displayName ?? entry.name)),
    );
    selectTab('Talismans');
    expect(visibleOffers()).toEqual(
      equipment
        .filter((entry) => entry.kind === 'talisman')
        .map((entry) => 'Buy ' + t(entry.displayName ?? entry.name)),
    );
    selectTab('Techniques');
    expect(dialog.getByRole('tab', { name: 'All', selected: true })).toBeTruthy();
    selectTab('Equipment');
    expect(dialog.getByRole('tab', { name: 'Talismans', selected: true })).toBeTruthy();
    selectTab('All');
    await click(dialog.getByLabelText('Buy ' + gearLabel));
    const updated = store.getState().sect.disciples[0].guidance;
    if (!updated) throw new Error('Missing purchased guidance');
    expect(remainingFavour(updated)).toBe(guidanceAllowance - technique.cost - gear.cost);
    expect(makeGuidanceFighter(disciple, updated).knownTechniques).toContainEqual({
      name: technique.name,
    });
    expect(updated.equipmentPool).toContainEqual({ name: gear.name });
    expect(store.getState().player).toBe(before.player);
    expect(store.getState().inventory).toBe(before.inventory);
    expect(dialog.getByText('Purchases')).toBeTruthy();
    expect(dialog.getByText(remainingFavour(updated) + ' / 12 favour')).toBeTruthy();
    await click(dialog.getByLabelText('Refund ' + gearLabel));
    await click(dialog.getByLabelText('Refund ' + techniqueLabel));
    expect(store.getState().sect.disciples[0].guidance).toEqual({
      ...initial,
      favourPurchases: [],
    });
  }, 15000);

  it('guards the budget and saved styles across retries and resets on a new request', () => {
    const initial = prepareDiscipleGuidance(disciple);
    const offers = guidanceOffers(disciple, initial).filter((entry) => entry.kind === 'technique');
    let profile = buyGuidanceOffer(disciple, initial, offers[0]);
    expect(buyGuidanceOffer(disciple, profile, offers[0])).toBe(profile);
    const purchase = profile.favourPurchases?.[0];
    if (!purchase) throw new Error('Missing purchase');
    const style = {
      ...initial.style,
      stances: [{ ...initial.style.stances[0], techniques: [purchase.name] }],
    };
    expect(refundGuidancePurchase(profile, [style], purchase)).toBe(profile);
    for (const entry of offers.slice(1, 8)) {
      profile = buyGuidanceOffer(disciple, profile, entry);
    }
    expect(remainingFavour(profile)).toBeGreaterThanOrEqual(0);
    expect(remainingFavour(profile)).toBeLessThan(offers[8].cost);
    expect(buyGuidanceOffer(disciple, profile, offers[8])).toBe(profile);
    const pupil = { ...disciple, guidance: { ...profile, style } };
    const retry = prepareDiscipleGuidance(pupil, { newRequest: false });
    expect(remainingFavour(retry)).toBe(remainingFavour(profile));
    expect(retry.style).toEqual(style);
    const next = prepareDiscipleGuidance(pupil);
    expect(remainingFavour(next)).toBe(guidanceAllowance);
    expect(next.knownTechniques).toEqual(
      prepareDiscipleGuidance({ ...disciple, guidance: initial }).knownTechniques,
    );
  });

  it('offers the reward variant for the guiding player rank', () => {
    const store = makeStore();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'meridianOpening' }));
    const flags = Object.fromEntries(beastPuppetTypes.map((puppet) => [`kill${puppet.name}`, 1]));
    store.dispatch(replaceSectState({ ...store.getState().sect, rank: 'coreDisciple', disciples: [disciple] }));
    expect(getGuidanceMissionOffer(store.getState(), flags)?.quest).toBe(guidanceSlipMissions[0].name);
    store.dispatch(replaceSectState({ ...store.getState().sect, rank: 'elder' }));
    expect(getGuidanceMissionOffer(store.getState(), flags)?.quest).toBe(elderGuidanceSlipMissions[0].name);
  });

  it('accepts a proven request with an empty loadout and no solution preset', () => {
    const store = makeStore();
    store.dispatch(removeQuest(questName));
    for (const puppet of beastPuppetTypes)
      store.dispatch(setFlag({ flag: `kill${puppet.name}`, value: 1 }));
    const before = store.getState().sect.disciples[0].guidance;
    const accepted = store.dispatch(
      acceptGuidanceQuest(
        {
          realm: disciple.realm,
          rarity: 'incandescent',
          quest: questName,
          condition: '1',
          missionType: 'slipGuidance',
          discipleId: disciple.id,
        },
        3,
      ),
    );
    expect(accepted).toBe(true);
    const profile = store.getState().sect.disciples[0].guidance;
    expect(profile?.requests).toBe((before?.requests ?? 0) + 1);
    expect(profile?.equipment).toEqual({ talismans: [], artefacts: [] });
    expect(
      profile?.style.stances.flatMap((stance) => stance.techniques).every((name) => !name),
    ).toBe(true);
    const target = store
      .getState()
      .quests.quests.find((quest) => quest.name === questName)?.guidance;
    expect(target?.weakeningFactor).toBeGreaterThan(0);
    expect(target?.storedStyles).toBeUndefined();
  }, 30000);

  it('can equip empty artefact and mount slots without leaving holes in the loadout', () => {
    const store = makeStore();
    const profile = store.getState().sect.disciples[0].guidance;
    if (!profile) throw new Error('Missing profile');
    const mount = Object.values(itemMap).find((item) => item.kind === 'mount');
    const artefact = profile.equipmentPool?.find((item) => itemMap[item.name].kind === 'artefact');
    if (!mount || !artefact) throw new Error('Missing equipment fixtures');
    const blank = clearGuidanceLoadout(
      {
        ...profile,
        equipmentSlots: { talismans: 2, artefacts: 2 },
        equipmentPool: [...(profile.equipmentPool ?? []), { name: mount.name }],
      },
      disciple,
    );
    store.dispatch(
      replaceSectState({ ...store.getState().sect, disciples: [{ ...disciple, guidance: blank }] }),
    );
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const slots = screen.getAllByRole('button', { name: 'Empty Artefact slot' });
    expect(slots).toHaveLength(2);
    fireEvent.click(slots[1]);
    const choice = screen
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-label')?.includes(artefact.name));
    if (!choice) throw new Error('Missing artefact option');
    fireEvent.click(choice);
    expect(store.getState().sect.disciples[0].guidance?.equipment?.artefacts).toEqual([artefact]);
    fireEvent.click(screen.getByRole('button', { name: 'Empty Mount slot' }));
    const mountChoice = screen
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-label')?.includes(mount.name));
    if (!mountChoice) throw new Error('Missing mount option');
    fireEvent.click(mountChoice);
    expect(store.getState().sect.disciples[0].guidance?.equipment?.mount).toEqual({
      name: mount.name,
    });
    const equipped = screen.getAllByRole('button').find((button) => button.getAttribute('aria-label')?.includes(artefact.name));
    if (!equipped) throw new Error('Missing equipped artefact');
    fireEvent.click(equipped);
    fireEvent.click(screen.getByRole('button', { name: 'Empty Artefact slot' }));
    expect(store.getState().sect.disciples[0].guidance?.equipment?.artefacts).toEqual([]);
    expect(screen.getAllByRole('button', { name: 'Empty Artefact slot' })).toHaveLength(2);

  });

  it('offers another disciple after rejecting a trial and retries them next quarter', () => {
    const store = makeStore();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'meridianOpening' }));
    store.dispatch(
      replaceSectState({
        ...store.getState().sect,
        rank: 'coreDisciple',
        disciples: [disciple, { ...disciple, id: 'second-disciple' }],
      }),
    );
    const flags = Object.fromEntries(beastPuppetTypes.map((puppet) => [`kill${puppet.name}`, 1]));
    const first = getGuidanceMissionOffer(store.getState(), flags);
    if (!first?.discipleId) throw new Error('Missing first offer');
    const calendar = store.getState().calendar;
    const quarter = Math.floor((calendar.year * 12 + calendar.month - 1) / 3);
    store.dispatch(markGuidanceUnavailable({ quarter, discipleId: first.discipleId }));
    const second = getGuidanceMissionOffer(store.getState(), flags);
    expect(second?.discipleId).toBeDefined();
    expect(second?.discipleId).not.toBe(first.discipleId);
    if (!second?.discipleId) throw new Error('Missing second offer');
    store.dispatch(markGuidanceUnavailable({ quarter, discipleId: second.discipleId }));
    expect(getGuidanceMissionOffer(store.getState(), flags)).toBeUndefined();
    expect(
      getGuidanceMissionOffer(
        {
          ...store.getState(),
          calendar: { ...calendar, year: calendar.year + 1 },
        },
        flags,
      ),
    ).toBeDefined();
  });
  it('continues using the standard equipment picker for the player inventory', () => {
    const store = makeStore();
    const profile = store.getState().sect.disciples[0].guidance;
    if (!profile?.equipment?.clothing) throw new Error('Missing guidance equipment');
    const replacement = profile.equipmentPool?.find(
      (item) =>
        itemMap[item.name].kind === 'clothing' && item.name !== profile.equipment?.clothing?.name,
    );
    if (!replacement) throw new Error('Missing replacement');
    store.dispatch(updatePlayer(makeGuidanceFighter(disciple, profile)));
    store.dispatch(addItemBatch([{ ...replacement, stacks: 1 }]));
    const sectBefore = store.getState().sect;
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <EquipmentComponent />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const slot = screen
      .getAllByRole('button')
      .find((button) =>
        button.getAttribute('aria-label')?.includes(profile.equipment?.clothing?.name ?? 'missing'),
      );
    if (!slot) throw new Error('Missing player clothing slot');
    fireEvent.click(slot);
    const choice = screen
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-label')?.includes(replacement.name));
    if (!choice) throw new Error('Missing inventory option');
    fireEvent.click(choice);
    expect(store.getState().player.player.clothing?.name).toBe(replacement.name);
    expect(store.getState().sect).toBe(sectBefore);
  });
  it('equips gear from the disciple pool and uses it in combat without changing player items', () => {
    const store = makeStore();
    const playerBefore = store.getState().player.player;
    const inventoryBefore = store.getState().inventory;
    const guidance = store.getState().sect.disciples[0].guidance;
    const replacement = guidance?.equipmentPool?.find(
      (item) =>
        itemMap[item.name].kind === 'clothing' && item.name !== guidance.equipment?.clothing?.name,
    );
    if (!replacement) throw new Error('Missing replacement clothing');
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const clothing = guidance?.equipment?.clothing;
    if (!clothing) throw new Error('Missing equipped clothing');
    const slot = screen
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-label')?.includes(clothing.name));
    if (!slot) throw new Error('Equipped clothing was not rendered');
    fireEvent.click(slot);
    const choice = screen
      .getAllByRole('button')
      .find((button) => button.getAttribute('aria-label')?.includes(replacement.name));
    if (!choice) throw new Error('Missing pool option');
    fireEvent.click(choice);
    const updated = store.getState().sect.disciples[0].guidance;
    expect(updated?.equipment?.clothing).toEqual(replacement);
    if (!updated) throw new Error('Missing updated guidance');
    const fighter = makeGuidanceFighter(disciple, updated);
    expect(fighter.clothing).toEqual(replacement);
    expect(store.getState().player.player).toBe(playerBefore);
    expect(store.getState().inventory).toBe(inventoryBefore);
    expect(
      screen
        .getAllByRole('button')
        .some((button) => button.getAttribute('aria-label')?.includes(replacement.name)),
    ).toBe(true);
  });
  it('stores the complete pool once for an existing session and preserves styles and requests', () => {
    const store = makeStore(true);
    const pupil = store.getState().sect.disciples[0];
    if (!pupil.guidance) throw new Error('Missing guidance');
    const old = {
      ...pupil.guidance,
      techniquePoolVersion: undefined,
      knownTechniques: pupil.guidance.knownTechniques.slice(0, 3),
    };
    store.dispatch(
      replaceSectState({ ...store.getState().sect, disciples: [{ ...pupil, guidance: old }] }),
    );
    store.dispatch(saveGuidanceStyles({ questName, styles: [old.style] }));
    const view = render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const updated = store.getState().sect.disciples[0].guidance;
    expect(updated?.knownTechniques.length).toBeGreaterThan(old.knownTechniques.length);
    expect(updated?.requests).toBe(old.requests);
    expect(updated?.style).toEqual(old.style);
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toEqual([old.style]);
    const calibrated = store.getState().quests.quests[0].guidance;
    expect(calibrated?.weakeningFactor).toBeUndefined();
    expect(calibrated?.targetTier).toBeGreaterThanOrEqual(1);
    view.unmount();
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(store.getState().sect.disciples[0].guidance).toBe(updated);
    expect(store.getState().quests.quests[0].guidance).toBe(calibrated);
  }, 30000);

  it('creates and equips a separate disciple style through the screen flow', () => {
    Object.defineProperty(HTMLElement.prototype, 'checkVisibility', { configurable: true, value: () => true });
    const store = makeStore();
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider><DiscipleGuidanceScreen /></PlayerEntitiesProvider>
      </Provider>,
    );
    const original = store.getState().sect.disciples[0].guidance?.style;
    if (!original) throw new Error('Missing disciple style');
    const list = listGameFlows(gameFlowQuerySchema.parse({ query: 'configure_disciple_style' }));
    const id = JSON.parse(list.text).data['0'].id;
    const inspected = listGameFlows(gameFlowQuerySchema.parse({ id, target: 'schema' }));
    const revision = JSON.parse(inspected.text).revision;
    const input = { createNew: true, name: 'Second style', stances: [
      { name: 'Opening', techniques: [original.stances[0].techniques[0]] },
    ] };
    const before = store.getState();
    expect(runGameFlow({ id, revision, input, dryRun: true }).isError).not.toBe(true);
    expect(store.getState()).toBe(before);
    act(() => {
      expect(runGameFlow({ id, revision, input, dryRun: false }).isError).not.toBe(true);
    });
    const active = store.getState().sect.disciples[0].guidance?.style;
    expect(active).toMatchObject({ name: input.name, stances: input.stances });
    expect(active?.id).not.toBe(original.id);
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toEqual([original, active]);
  });

  it('saves, edits and switches guidance styles without changing player presets', () => {
    const store = makeStore();
    const playerBefore = store.getState().player.player;
    const original = store.getState().sect.disciples[0].guidance?.style;
    if (!original) throw new Error('Missing initial style');
    const view = render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const duplicate = screen.getByTestId('ContentCopyIcon').closest('button');
    if (!duplicate) throw new Error('Missing duplicate style button');
    fireEvent.click(duplicate);
    const copied = store.getState().sect.disciples[0].guidance?.style;
    expect(copied?.id).not.toBe(original.id);
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toHaveLength(2);

    fireEvent.click(
      within(screen.getByRole('group', { name: 'Foundation' })).getByRole('button', {
        name: 'Edit',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save Technique' }));
    const saved = store.getState().quests.quests[0].guidance?.storedStyles;
    expect(saved?.find((style) => style.id === original.id)).toEqual(original);
    expect(saved?.find((style) => style.id === copied?.id)).toEqual(
      store.getState().sect.disciples[0].guidance?.style,
    );
    const change = screen.getByTestId('AutorenewOutlinedIcon').closest('button');
    if (!change) throw new Error('Missing change style button');
    fireEvent.click(change);
    // Duplicating a style preserves its name. The original is the first menu entry.
    fireEvent.click(screen.getAllByRole('button', { name: 'Disciple Style' })[0]);
    expect(store.getState().sect.disciples[0].guidance?.style).toEqual(original);
    expect(store.getState().player.player).toBe(playerBefore);
    view.unmount();
    store.dispatch(cleanupCombat());
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toHaveLength(2);
    expect(screen.getByText('Disciple Style')).toBeTruthy();
  });

  it('clears session presets on completion and starts the next mission without them', () => {
    const store = makeStore();
    const style = store.getState().sect.disciples[0].guidance?.style;
    const guidance = store.getState().quests.quests[0].guidance;
    if (!style || !guidance) throw new Error('Missing guidance setup');
    store.dispatch(saveGuidanceStyles({ questName, styles: [style] }));
    store.dispatch(completeGuidance(questName));
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toBeUndefined();
    store.dispatch(saveGuidanceStyles({ questName, styles: [style] }));
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toBeUndefined();
    store.dispatch(removeQuest(questName));
    store.dispatch(addQuest(questName, { guidance: { ...guidance, storedStyles: undefined } }));
    expect(store.getState().quests.quests[0].guidance?.storedStyles).toBeUndefined();
  });

  it.each([false, true])('keeps the last trial stats after combat cleanup, victory: %s', (won) => {
    const store = makeStore();
    const pupil = store.getState().sect.disciples[0];
    const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === pupil.realm);
    if (!puppet || !pupil.guidance) throw new Error('Missing trial setup');
    const combat = makeGuidanceCombat(pupil, pupil.guidance, puppet, 2, {});
    store.dispatch(initCombat({ ...combat, pendingGuidanceTrial: { questName } }));
    store.dispatch(
      finishGuidanceTrial({
        won,
        performance: { rounds: 6, bossHp: won ? 0 : 300, bossMaxHp: 1000 },
      }),
    );
    store.dispatch(cleanupCombat());
    if (won) store.dispatch(completeGuidance(questName));
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const summary = within(screen.getByRole('region', { name: 'Last Trial' }));
    const summaryElement = screen.getByRole('region', { name: 'Last Trial' });
    const bossImage = screen.getByAltText(puppet.name);
    expect(window.getComputedStyle(bossImage).filter).toContain('grayscale(1)');
    expect(
      summaryElement.compareDocumentPosition(bossImage) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByAltText('Test Disciple').compareDocumentPosition(summaryElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(summary.getByText('Rounds Survived')).toBeTruthy();
    expect(summary.getByText('6')).toBeTruthy();
    expect(summary.getByText('Boss Health Remaining')).toBeTruthy();
    expect(summary.getByText(won ? '0%' : '30%')).toBeTruthy();
    expect(summary.getByRole('status', { name: 'Health' }).textContent).toBe(
      won ? '0 / 1K' : '300 / 1K',
    );

    if (!won) {
      const actions = within(screen.getByRole('group', { name: 'Trial Actions' }));
      expect(actions.getByRole('button', { name: 'Try Again' })).toBeTruthy();
      expect(actions.getByRole('button', { name: 'Create Stance' })).toBeTruthy();
      expect(actions.getByRole('button', { name: 'Give Up' })).toBeTruthy();
      act(() => store.dispatch(initCombat({ ...combat, pendingGuidanceTrial: { questName } })));
      expect(screen.queryByRole('region', { name: 'Last Trial' })).toBeNull();
    }
  });

  it('saves normal stance-rule changes to the disciple without changing the player style', () => {
    const store = makeStore();
    const playerBefore = store.getState().player.player;
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const foundation = screen.getByRole('group', { name: 'Foundation' });
    expect(within(foundation).getByText('meridianOpening')).toBeTruthy();
    const technique = store.getState().sect.disciples[0].guidance?.style.stances[0].techniques[0];
    if (!technique) throw new Error('Missing initial disciple technique');
    expect(within(foundation).getByText(technique)).toBeTruthy();
    fireEvent.click(within(foundation).getByRole('button', { name: 'Set Opener' }));
    const stances = store.getState().sect.disciples[0].guidance?.style.stances;
    expect(stances?.[0].stanceRule).toEqual({ kind: 'opener', position: 0 });
    expect(stances?.[1].stanceRule).toEqual({ kind: 'rotation', position: 0 });
    expect(store.getState().player.player).toBe(playerBefore);
  });

  it('keeps rotation positions contiguous when a stance is deleted', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Foundation' })).getByRole('button', {
        name: 'Delete',
      }),
    );
    const stances = store.getState().sect.disciples[0].guidance?.style.stances;
    expect(stances).toHaveLength(1);
    expect(stances?.[0].stanceRule).toEqual({ kind: 'rotation', position: 0 });
    expect(
      within(screen.getByRole('group', { name: 'Pressure' })).getByRole('button', {
        name: 'Delete',
      }),
    ).toHaveProperty('disabled', true);
  });

  it('opens the normal stance editor and saves its technique changes to the disciple', () => {
    const store = makeStore();
    const playerBefore = store.getState().player.player;
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Foundation' })).getByRole('button', {
        name: 'Edit',
      }),
    );
    expect(
      within(screen.getByRole('region', { name: 'Stance Editor' })).getByText(disciple.realm),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save Technique' }));
    const guidance = store.getState().sect.disciples[0].guidance;
    expect(guidance?.style.stances[0].techniques).toEqual([guidance?.knownTechniques.at(-1)?.name]);
    expect(store.getState().player.player).toBe(playerBefore);
  });

  it('uses the normal create icon and persists a new stance only when edited', () => {
    const store = makeStore();
    const playerBefore = store.getState().player.player;
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Pressure' })).getByRole('button', {
        name: 'Delete',
      }),
    );
    expect(screen.queryByRole('button', { name: 'Add Stance' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Create Stance' }));
    expect(store.getState().sect.disciples[0].guidance?.style.stances).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Save Technique' }));
    expect(store.getState().sect.disciples[0].guidance?.style.stances).toHaveLength(2);
    expect(store.getState().player.player).toBe(playerBefore);
  });

  it('continues saving the regular editor to the player when no disciple is supplied', () => {
    const store = makeStore();
    const guidance = store.getState().sect.disciples[0].guidance;
    if (!guidance) throw new Error('Missing guidance profile');
    store.dispatch(updatePlayer(makeGuidanceFighter(disciple, guidance)));
    const sectBefore = store.getState().sect;
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <ManageStances />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Foundation' })).getByRole('button', {
        name: 'Edit',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save Technique' }));
    expect(store.getState().player.player.stances[0].techniques).toEqual([
      guidance.knownTechniques.at(-1)?.name,
    ]);
    expect(store.getState().sect).toBe(sectBefore);
  });

  it('shows the target tier and returns completed trials to the location', () => {
    const store = makeStore();
    store.dispatch(completeGuidance(questName));
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <DiscipleGuidanceScreen />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(screen.getByText('Beast puppet trial · Tier 2')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start Trial' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Return' }));
    expect(store.getState().screen.screen).toBe('location');
  });
});
