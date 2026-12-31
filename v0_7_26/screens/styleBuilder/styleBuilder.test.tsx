// @vitest-environment jsdom
import React from 'react';
import { useSelector } from 'react-redux';
import { rootReducer, type RootState } from '../../store';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  allStyleRequests,
  progenitorRequests,
  progenitorDropletTechniqueNames,
  sectVaultTechniqueNames,
  styleRequests,
} from '../../data/styleBuilder/styleRequests';
import {
  createBuilderCombat,
  createBuilderDisciple,
  createBuilderProfile,
  isBuilderStyleValid,
  makeBuilderFighter,
} from './styleBuilderData';
import { puppetTypes } from '../trainingGround/puppetData';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import { getBuilderPuppets } from './styleBuilderData';
import { techniques } from '../../data/techniques/techniques';
import { manualTechniqueNames } from '../../data/techniques/manualTechniques';
import { realms } from '../../types/realm';
import { mortalCondensationArt } from '../../data/items/condensationArt/mortalCondensation';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import { initCombat, beginRound, advanceRoundBurst } from '../../combat/combatActions';
import {
  buildProgenitor,
  measureProgenitor,
  measureProgenitorReferences,
} from './progenitorBalance';
import { StyleBuilderDialog } from './StyleBuilderDialog';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { VictoryDialog } from '../combat/VictoryDialog';
import type { CurrentCombatState } from '../../types/combat';
import { styleStarCount } from '../../../firebase/functions/src/styleBuildModel';

const savedVote = vi.hoisted(() => ({ starred: false, stars: 0, fail: false }));
const savedBuild = vi.hoisted(() => ({ deleted: false, deleteFail: false }));
const showToast = vi.hoisted(() => vi.fn());
vi.mock('../../components/game/useToast', () => ({ useToast: () => ({ showToast }) }));

vi.mock('../../util/patreonMode', () => ({ isPatreonBuild: true }));
vi.mock('./styleBuilderApi', () => ({
  fetchStyleCounts: async () => ({ 'Wound Gathering': 4, 'Sacrificial Ward': 0 }),
  submitStyle: async () => ({ count: 5, duplicate: false }),
  fetchSubmittedStyles: async (technique: string) => {
    const request = allStyleRequests.find((entry) => entry.technique === technique)!;
    const profile = createBuilderProfile(request);
    return {
      builds: savedBuild.deleted
        ? []
        : [
            {
              id: 'a'.repeat(64),
              owned: true,
              stars: savedVote.stars,
              starred: savedVote.starred,
              build: {
                realm: request.realm,
                school: request.school,
                knownTechniques: profile.knownTechniques,
                style: { ...profile.style, name: 'Community Style' },
              },
            },
          ],
      nextCursor: null,
    };
  },
  deleteSubmittedStyle: async () => {
    if (savedBuild.deleteFail) throw new Error('Delete failed');
    savedBuild.deleted = true;
    return { deleted: true, count: 0 };
  },
  setStyleStar: async (_id: string, starred: boolean) => {
    if (savedVote.fail) throw new Error('Vote failed');
    savedVote.stars = styleStarCount(savedVote.stars, savedVote.starred, starred);
    savedVote.starred = starred;
    return { stars: savedVote.stars, starred: savedVote.starred };
  },
}));
vi.mock('../../components/mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupCounts,
    groupContent,
    itemContent,
  }: {
    groupCounts: number[];
    groupContent: (index: number) => React.ReactNode;
    itemContent: (index: number, group: number) => React.ReactNode;
  }) => (
    <>
      {groupCounts.map((count, group) => (
        <section key={group}>
          {groupContent(group)}
          {Array.from({ length: count }, (_, row) => (
            <div key={row}>
              {itemContent(
                groupCounts.slice(0, group).reduce((sum, value) => sum + value, 0) + row,
                group,
              )}
            </div>
          ))}
        </section>
      ))}
    </>
  ),
}));
vi.mock('../combat/CombatScreen', () => ({
  CombatScreen: () => {
    const combat = useSelector((state: RootState) => state.combat);
    const [finished, setFinished] = React.useState(false);
    const result = React.useMemo<CurrentCombatState>(
      () => ({
        ...initCombat(combat, {}, []),
        combatState: 'victory',
        kills: combat.enemies.map((enemy) => ({ name: enemy.name })),
      }),
      [combat],
    );
    return (
      <section aria-label="Combat Screen">
        <BackgroundImage image={combat.background} screenEffect={combat.screenEffect} />
        <span>{combat.enemies[0].name}</span>
        <button onClick={() => setFinished(true)}>Finish trial</button>
        {finished && <VictoryDialog combatState={result} combatLog={result.combatLog} />}
      </section>
    );
  },
}));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/effects/ScreenEffect', () => ({ default: () => null }));
vi.mock('../../components/mui/ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({
    children,
    onClose,
    title,
  }: {
    children: React.ReactNode;
    onClose: () => void;
    title?: string;
  }) => (
    <section role="dialog" aria-label={title}>
      <button onClick={onClose}>Close dialog</button>
      {children}
    </section>
  ),
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

beforeAll(() => {
  // jsdom does not implement element scrolling used by the combat log.
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', { value: () => {}, configurable: true });
});
afterAll(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo');
});
afterEach(() => {
  showToast.mockClear();
  vi.unstubAllGlobals();
  savedVote.starred = false;
  savedVote.stars = 0;
  savedVote.fail = false;
  savedBuild.deleted = false;
  savedBuild.deleteFail = false;
  cleanup();
  localStorage.clear();
});

describe('style builder', () => {
  it('counts each user star once and allows removing it without affecting other votes', () => {
    expect(styleStarCount(3, false, true)).toBe(4);
    expect(styleStarCount(4, true, true)).toBe(4);
    expect(styleStarCount(4, true, false)).toBe(3);
    expect(styleStarCount(3, false, false)).toBe(3);
  });

  it('shows saved stars in the Vote tab and lets the user uncheck them', async () => {
    render(<StyleBuilderDialog onClose={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Wound Gathering' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Vote' }));
    expect(await screen.findByText('Community Style')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Star build' }));
    expect(await screen.findByRole('button', { name: 'Remove star' })).toBeTruthy();
    expect(screen.getByLabelText('1 stars')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Create' }));
    expect(screen.getByText('Submit Style')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Vote' }));
    expect(
      (await screen.findByRole('button', { name: 'Remove star' })).getAttribute('aria-pressed'),
    ).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Remove star' }));
    expect(await screen.findByRole('button', { name: 'Star build' })).toBeTruthy();
    expect(screen.getByLabelText('0 stars')).toBeTruthy();
    savedVote.fail = true;
    fireEvent.click(screen.getByRole('button', { name: 'Star build' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Star build' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('lets the owner delete a submitted build from the Vote tab', async () => {
    render(<StyleBuilderDialog onClose={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Wound Gathering' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Vote' }));
    expect(await screen.findByText('Community Style')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete your build' }));
    expect(await screen.findByText('No styles submitted yet.')).toBeTruthy();
    expect(screen.queryByText('Community Style')).toBeNull();
  });

  it.each(progenitorRequests)(
    'opens $technique with its authored stances and combat order',
    (request) => {
      const echo = request.echo!;
      const { style } = createBuilderProfile(request);
      expect(style.stances.map(({ name, techniques }) => ({ name, techniques }))).toEqual(
        echo.stances.map((stance) => ({
          name: stance.name,
          techniques: stance.techniques.map((technique) => technique.name),
        })),
      );
      for (const [position, rule] of echo.rotationOverrides.entries()) {
        expect(style.stances.find((stance) => stance.name === rule.stance)?.stanceRule).toEqual({
          kind: 'opener',
          position,
        });
      }
      for (const [position, rule] of echo.stanceRotation.entries()) {
        expect(rule.kind).toBe('single');
        if (rule.kind === 'single')
          expect(style.stances.find((stance) => stance.name === rule.stance)?.stanceRule).toEqual({
            kind: 'rotation',
            position,
          });
      }
      expect(isBuilderStyleValid(request, style)).toBe(true);
    },
  );
  it('shows one portrait per progenitor in the selected realm and keeps manuals together', async () => {
    render(<StyleBuilderDialog onClose={() => {}} />);
    expect(
      progenitorRequests.every((request) =>
        isBuilderStyleValid(request, createBuilderProfile(request).style),
      ),
    ).toBe(true);
    expect(screen.queryByRole('button', { name: /Echo of/ })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Progenitor Builds' }));
    expect(screen.getAllByRole('button', { name: /Echo of/ })).toHaveLength(6);
    expect(screen.queryByRole('button', { name: 'Wound Gathering' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Life Flourishing' }));
    expect(screen.getAllByRole('button', { name: /Echo of/ })).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: /Echo of Te Jinshu/ }));
    expect(await screen.findByText(/Life Flourishing.*Weapon/)).toBeTruthy();
  });

  it('opens the progenitor equipment editor and saves direct mastery selections in its own draft', async () => {
    render(<StyleBuilderDialog onClose={() => {}} />);
    const request = progenitorRequests.find((entry) => entry.school === 'weapon')!;
    fireEvent.click(screen.getByRole('tab', { name: 'Progenitor Builds' }));
    fireEvent.click(await screen.findByRole('button', { name: /Echo of Te Jinshu/ }));
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Equipment' }));
      expect(screen.getByRole('dialog', { name: 'Equipment' })).toBeTruthy();
    });
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Equipment' })).getByText('Close dialog'),
    );
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Technique Mastery' }));
      expect(screen.getByRole('dialog', { name: 'Technique Mastery' })).toBeTruthy();
    });
    const picker = within(screen.getByRole('dialog', { name: 'Technique Mastery' }));
    const choices = () => within(picker.getByRole('group', { name: 'Mastery choices' }));
    expect(choices().getAllByRole('button').length).toBeGreaterThan(0);
    fireEvent.click(picker.getByRole('button', { name: 'Repair Puppets' }));
    expect(picker.getByRole('heading', { name: 'Repair Puppets' })).toBeTruthy();
    await waitFor(() => {
      fireEvent.click(choices().getAllByRole('button')[0]);
      expect(picker.getByRole('tab', { name: 'Meridian Opening' })).toBeTruthy();
    });
    const draft = JSON.parse(
      localStorage.getItem('afnm-style-builder-drafts-' + request.technique) ?? 'null',
    );
    expect(draft.knownTechniques).toEqual([
      { name: 'Repair Puppets', mastery: [{ name: expect.any(String), tier: expect.any(String) }] },
    ]);
  });

  it('persists independent HP and power slider settings for the selected echo', async () => {
    const request = progenitorRequests.find((entry) => entry.school === 'weapon')!;
    const open = async () => {
      render(<StyleBuilderDialog onClose={() => {}} />);
      fireEvent.click(screen.getByRole('tab', { name: 'Progenitor Builds' }));
      await waitFor(() => {
        fireEvent.click(screen.getByRole('button', { name: /Echo of Te Jinshu/ }));
        expect(screen.getByRole('button', { name: 'Adjust base stats' })).toBeTruthy();
      });
      await waitFor(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Adjust base stats' }));
        expect(screen.getByRole('slider', { name: 'Base power' })).toBeTruthy();
      });
    };
    await open();
    expect(screen.getByRole('slider', { name: 'Base health' }).getAttribute('aria-valuenow')).toBe(
      '100',
    );
    fireEvent.change(screen.getByRole('slider', { name: 'Base power' }), {
      target: { value: '135' },
    });
    const draft = JSON.parse(
      localStorage.getItem('afnm-style-builder-drafts-' + request.technique) ?? 'null',
    );
    expect(draft.balance).toEqual({ hp: 1, power: 1.35 });
    cleanup();
    await open();
    expect(screen.getByRole('slider', { name: 'Base power' }).getAttribute('aria-valuenow')).toBe(
      '135',
    );
  });

  it('sustains the Pillar Creation Diao Gian rotation through combat', async () => {
    const request = progenitorRequests.find(
      (entry) => entry.school === 'cloud' && entry.realm === 'pillarCreation',
    );
    if (!request?.echo) throw new Error('Missing Pillar Creation Diao Gian');
    expect(isBuilderStyleValid(request, createBuilderProfile(request).style)).toBe(true);
    const result = await measureProgenitor(request.echo, new AbortController().signal);
    expect(result.ttk).toBeGreaterThanOrEqual(5);
    expect(result.validationErrors).toEqual([]);
    expect(result.techniqueErrors).toEqual([]);
  }, 90000);

  it('benchmarks a mastered, equipped echo and fields it on either side with its resistance', async () => {
    const request = progenitorRequests.find((entry) => entry.school === 'weapon')!;
    const profile = createBuilderProfile(request);
    profile.style.stances[0].techniques[0] = 'Repair Puppets';
    profile.knownTechniques = [
      { name: 'Repair Puppets', mastery: [{ name: 'heal', tier: 'transcendent' }] },
    ];
    profile.equipment = { talismans: request.echo!.talismans ?? [], artefacts: [] };
    const build = { ...profile, school: request.school };
    const balance = { hp: 1.1, power: 1.25 };
    const signal = new AbortController().signal;
    const result = await measureProgenitor(
      buildProgenitor(request.echo!, { ...build, balance }),
      signal,
    );
    const references = await measureProgenitorReferences(request.realm, signal);
    expect(references).toHaveLength(6);
    for (const row of [result, ...references]) {
      expect(row.ttk).toBeGreaterThan(0);
      expect(Number.isFinite(row.damage)).toBe(true);
      expect(Number.isFinite(row.dpr)).toBe(true);
    }
    const puppet = puppetTypes[0];
    const attacking = createBuilderCombat(request, profile, puppet, balance);
    const other = createBuilderCombat(
      styleRequests[0],
      createBuilderProfile(styleRequests[0]),
      puppet,
    );
    const defending = createBuilderCombat(request, profile, puppet, balance, {
      player: other.player,
      breakthrough: other.breakthrough,
      flags: {},
    });
    expect(defending.player).toBe(other.player);
    expect(attacking.player.realm).not.toBe(defending.player.realm);
    expect(defending.enemies[0].talismans).toEqual(profile.equipment.talismans);
    for (const echo of [attacking.playerState, defending.enemyState]) {
      expect(echo.buffs.find((buff) => buff.name === 'Progenitor Resistance')?.stacks).toBe(3);
      expect(echo.stance.techniques[0].mastery).toHaveLength(1);
      expect(echo.stance.techniques[1].name).toBe('Wait');
      expect(echo.stats.power).toBe(attacking.playerState.stats.power);
    }
  }, 90000);

  it('opens a community echo trial with a character from another realm without writing the save', async () => {
    const request = styleRequests[0];
    const player = makeBuilderFighter(
      createBuilderDisciple(request),
      createBuilderProfile(request),
    );
    const initial = rootReducer(undefined, { type: 'init' });
    const record = JSON.stringify({
      ...initial,
      player: { ...initial.player, player },
      gameData: { ...initial.gameData, flags: {} },
      newGame: { ...initial.newGame, characterCreated: true },
    });
    const save = {
      dbName: 'second-slot',
      playerName: 'Second character',
      realm: player.realm,
      realmProgress: 'Late',
      icon: '',
      age: 20,
      createdAt: 0,
      playtime: 1,
      version: 'test',
      mods: [],
    };
    const readSave = vi.fn(async () => record);
    const writeSave = vi.fn();
    vi.stubGlobal('myFS', { readSave, writeSave });
    render(<StyleBuilderDialog saves={[save]} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Progenitor Builds' }));
    fireEvent.click(await screen.findByRole('button', { name: /Echo of Te Jinshu/ }));
    fireEvent.mouseDown(screen.getByRole('combobox', { name: /Trial fighter/ }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Second character/ }));
    fireEvent.click(screen.getByRole('tab', { name: 'Vote' }));
    await screen.findByText('Community Style');
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Test Style' }));
      expect(screen.getByRole('region', { name: 'Combat Screen' })).toBeTruthy();
    });
    expect(readSave).toHaveBeenCalledWith(save.dbName);
    expect(screen.getByText('Echo of Te Jinshu')).toBeTruthy();
    expect(writeSave).not.toHaveBeenCalled();
  });

  it('gives each target the complete eligible school pool', () => {
    for (const request of styleRequests) {
      const allowedManuals =
        request.technique === 'Heaven-Piercing Rods'
          ? ['Celestial Rod', 'Heaven-Piercing Rods']
          : [request.technique];
      const expected = techniques.filter(
        (entry) =>
          entry.realm &&
          realms.indexOf(entry.realm) <= realms.indexOf(request.realm) &&
          !sectVaultTechniqueNames.has(entry.name) &&
          (allowedManuals.includes(entry.name) ||
            (!manualTechniqueNames.has(entry.name) &&
              !progenitorDropletTechniqueNames.has(entry.name))) &&
          entry.type === request.school,
      );
      expect(request.techniques.map((entry) => entry.name)).toEqual(
        expected.map((entry) => entry.name),
      );
      expect(
        request.techniques
          .filter((entry) => manualTechniqueNames.has(entry.name))
          .map((entry) => entry.name),
      ).toEqual(allowedManuals);
      expect(
        request.techniques
          .filter(
            (entry) =>
              entry.name !== request.technique && progenitorDropletTechniqueNames.has(entry.name),
          )
          .map((entry) => entry.name),
      ).toEqual([]);
      expect(
        isBuilderStyleValid(request, createBuilderProfile(request).style),
        request.technique,
      ).toBe(true);
    }
    const bloodRequest = styleRequests.find(
      (request) => request.school === 'blood' && request.realm === 'lifeFlourishing',
    );
    expect(bloodRequest?.techniques.some((entry) => entry.name === 'Bloody End')).toBe(true);
  });

  it('allows Heaven-Piercing Rods to be built with Celestial Rod', () => {
    const request = styleRequests.find((entry) => entry.technique === 'Heaven-Piercing Rods')!;
    const profile = createBuilderProfile(request);
    profile.style.stances[0].techniques[1] = 'Celestial Rod';
    expect(profile.knownTechniques.some((entry) => entry.name === 'Celestial Rod')).toBe(true);
    expect(isBuilderStyleValid(request, profile.style)).toBe(true);
    profile.style.stances[0].techniques[1] = 'Lunar Regalia';
    expect(isBuilderStyleValid(request, profile.style)).toBe(false);
  });

  it('excludes sect vault techniques and rejects submissions that use them', () => {
    const vaultTechniques = [
      'Resurrection Mark',
      'Seed Cycle',
      'Feilian Stance',
      'Zephyr Ward',
      'Reflective Reforging',
      'Endless Dark',
    ];
    for (const name of vaultTechniques) {
      const technique = techniques.find((entry) => entry.name === name)!;
      const request = styleRequests.find(
        (entry) => entry.school === technique.type && entry.realm === technique.realm,
      )!;
      const profile = createBuilderProfile(request);
      expect(profile.knownTechniques.some((entry) => entry.name === name)).toBe(false);
      profile.style.stances[0].techniques[1] = name;
      expect(isBuilderStyleValid(request, profile.style)).toBe(false);
    }
  });

  it('rejects styles without the core, from another school, or with illegal slots', () => {
    const request = styleRequests[0];
    const profile = createBuilderProfile(request);
    profile.style.stances[0].techniques.fill('');
    expect(isBuilderStyleValid(request, profile.style)).toBe(false);
    profile.style.stances[0].techniques[0] = request.technique;
    profile.style.stances[0].techniques[1] = styleRequests.find(
      (entry) => entry.school !== request.school,
    )!.technique;
    expect(isBuilderStyleValid(request, profile.style)).toBe(false);
    profile.style.stances[0].techniques[1] = styleRequests.find(
      (entry) =>
        entry.school === request.school &&
        entry.realm === request.realm &&
        entry.technique !== request.technique,
    )!.technique;
    expect(isBuilderStyleValid(request, profile.style)).toBe(false);
    profile.style.stances[0].techniques = Array<string>(request.slots + 1).fill(request.technique);
    expect(isBuilderStyleValid(request, profile.style)).toBe(false);
  });

  it('uses Mortal Condensation Art and starts CF trials with 99 droplets', () => {
    for (const realm of ['qiCondensation', 'coreFormation', 'pillarCreation', 'lifeFlourishing']) {
      const request = styleRequests.find((entry) => entry.realm === realm)!;
      const initial = createBuilderCombat(request, createBuilderProfile(request), puppetTypes[0]);
      const combat = initCombat(initial, {}, []);
      if (realm === 'qiCondensation') {
        expect(initial.player?.qiDroplets).toBeLessThan(99);
        expect(initial.breakthrough?.qiCondensation?.art).toBeUndefined();
      } else {
        expect(initial.breakthrough?.qiCondensation?.art?.name).toBe(mortalCondensationArt.name);
        expect(initial.player?.qiDroplets).toBe(99);
        expect(combat.playerState?.stats.qiDroplets).toBe(99);
        expect(combat.playerState?.maxqiDroplets).toBe(99);
      }
    }
  });

  it("gives each sample cultivator the previous realm's maximum spirit roots", () => {
    const requestsByRealm = new Map(styleRequests.map((request) => [request.realm, request]));
    for (const realm of realms) {
      const request = requestsByRealm.get(realm);
      if (!request) continue;
      const fighter = makeBuilderFighter(
        createBuilderDisciple(request),
        createBuilderProfile(request),
      );
      const previousRealm = realms[Math.max(0, realms.indexOf(realm) - 1)];
      const spiritRoot = maxRealmAffinity[previousRealm];
      expect(fighter.affinities).toEqual({
        blood: spiritRoot,
        blossom: spiritRoot,
        fist: spiritRoot,
        cloud: spiritRoot,
        weapon: spiritRoot,
        celestial: spiritRoot,
        none: 0,
      });
    }
  });

  it('runs the real combat engine without changing the edited style', () => {
    const request = styleRequests[0];
    const profile = createBuilderProfile(request);
    const before = JSON.stringify(profile);
    const opponents = getBuilderPuppets(request.realm);
    expect(opponents).toEqual([
      ...puppetTypes,
      ...beastPuppetTypes.filter((entry) => entry.baseRealm === request.realm),
    ]);
    const initial = createBuilderCombat(request, profile, opponents[0]);
    expect(initial.enemies[0].realm).toBe(request.realm);
    const combat = advanceRoundBurst(beginRound(initCombat(initial, {}, [])));
    expect(combat.roundNum).toBeGreaterThan(0);
    expect(combat.combatLog.length).toBeGreaterThan(0);
    expect(JSON.stringify(profile)).toBe(before);
  });

  it('opens without a saved game, displays counts, filters targets and submits', async () => {
    const onClose = vi.fn();
    render(<StyleBuilderDialog onClose={onClose} />);
    expect(await screen.findByLabelText('4 styles submitted')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Community Style Builder' })).toBeTruthy();
    expect(screen.queryByText('Submit Style')).toBeNull();
    expect(screen.getByLabelText('0 styles submitted')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Blossom' }));
    expect(screen.queryByRole('button', { name: 'Wound Gathering' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Blood' }));
    fireEvent.click(screen.getByRole('button', { name: 'Wound Gathering' }));
    expect(screen.queryByRole('tab', { name: 'Blood' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Wound Gathering' })).toBeTruthy();
    const startAuth = vi.fn(async () => ({
      authorized: true,
      needsLogin: false,
      username: 'Designer',
      userId: '123',
    }));
    vi.stubGlobal('discordAPI', { startAuth, checkAuth: async () => ({ username: 'Designer' }) });
    fireEvent.click(screen.getByText('Connect Discord'));
    expect(
      await screen.findByText(
        'Connected as Designer. Your submissions will be credited for Build Design.',
      ),
    ).toBeTruthy();
    expect(startAuth).toHaveBeenCalledOnce();
    expect(screen.queryByLabelText('Test Opponent')).toBeNull();
    const beast = beastPuppetTypes.find((entry) => entry.baseRealm === 'bodyForging')!;
    fireEvent.click(screen.getByRole('button', { name: beast.name }));
    expect(screen.getByRole('button', { name: beast.name }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Submit Style' }));
      expect(screen.getByText('Empty stance slots: 2. Submit this style anyway?')).toBeTruthy();
    });
    const confirmation = screen.getByRole('dialog', { name: 'Empty Stance Slots' });
    await waitFor(() => {
      fireEvent.click(within(confirmation).getByRole('button', { name: 'Submit Style' }));
      expect(showToast).toHaveBeenCalledWith('Style submitted. Thank you!', 4000, 'success');
    });
    expect(screen.queryByText('Style submitted. Thank you!')).toBeNull();
    // GameButton has a shared 300 ms click cooldown.
    await waitFor(() => {
      if (!screen.queryByRole('region', { name: 'Combat Screen' }))
        fireEvent.click(screen.getByText('Test Style'));
      expect(screen.getByRole('region', { name: 'Combat Screen' })).toBeTruthy();
    });
    expect(screen.queryByText('Submit Style')).toBeNull();
    expect(screen.getByText(`${beast.name} Puppet (Tier 1)`)).toBeTruthy();
    fireEvent.click(screen.getByText('Finish trial'));
    await waitFor(() => {
      if (screen.queryByText('Return')) fireEvent.click(screen.getByText('Return'));
      expect(screen.getByRole('heading', { name: 'Wound Gathering' })).toBeTruthy();
    });
    expect(screen.queryByText('All Techniques')).toBeNull();
    fireEvent.click(screen.getByText('Close dialog'));
    expect(screen.getByLabelText('5 styles submitted')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Close dialog'));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
