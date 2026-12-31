// @vitest-environment jsdom

import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import '../../mod/registerModComponents';

import {
  KeybindingContext,
  KeybindingContextProps,
} from '../hooks/keybinding/KeybindingContext';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { TooltipSystemContext } from '../tooltip/TooltipSystemContext';
import { TooltipDepthContext } from '../tooltip/TooltipDepthContext';
import PlayerComponent from './PlayerComponent';

import { piLip } from '../../data/characters/piLip/piLip';
import { piLipName } from '../../data/characters/piLip/piLipFlags';
import { piLipPartner } from '../../data/characters/piLip/relationship/piLipPartner';
import { expeditionExplainedFlag } from '../../util/isExpeditionRoleVisible';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';

const EXPEDITION_LINE_FRAGMENT = 'expedition team';

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('./BuffIcon', () => ({ BuffIcon: () => null }));
vi.mock('./CalendarComponent', () => ({ CalendarComponent: () => null }));
vi.mock('./HealthBar', () => ({ HealthBar: () => null }));
vi.mock('./InventoryComponent', () => ({ InventoryComponent: () => null }));
vi.mock('./JournalComponent', () => ({ JournalComponent: () => null }));
vi.mock('./QiBar', () => ({ QiBar: () => null }));
vi.mock('./PlayerImageComponent', () => ({ default: () => null }));
vi.mock('./SettingsComponent', () => ({ SettingsComponent: () => null }));
vi.mock('./StatisticsComponent', () => ({ StatisticsComponent: () => null }));
vi.mock('./techniques/TechniquesComponent', () => ({ TechniquesComponent: () => null }));
vi.mock('../mui/GameBadge', () => ({ GameBadge: () => null }));
vi.mock('../mui/PlayerButton', () => ({ PlayerButton: () => null }));
vi.mock('../tooltip/BuffTooltip', () => ({ BuffTooltip: () => null }));
vi.mock('../tooltip/CraftingBuffTooltip', () => ({ CraftingBuffTooltip: () => null }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));

const buildKeybindings = (): KeybindingContextProps => ({
  registerScope: () => 'scope',
  unregisterScope: () => {},
  printScopes: () => {},
});

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
    preloadedState: {
      characters: {
        characterData: {
          [piLipName]: {
            defIndex: 0,
            locationCycleIndex: 0,
            locationCountdown: 0,
            didEncounter: false,
            beaten: false,
            doneBreakthroughEncounter: false,
            doneBreakthroughInteraction: false,
            encounterCooldowns: {},
            sparCooldown: 0,
            approval: piLipPartner.requiredApproval,
            relationshipIndex: 0,
            relationshipPath: 'lovers',
            seenRelationshipProgressEvent: false,
            giftedKeys: [],
            followCooldown: 0,
            challengeCooldown: 0,
            patrolCooldown: 0,
            tradeCooldown: 0,
            customCooldowns: {},
            aidBreakthroughCooldown: 0,
            dualCultivationCooldown: 0,
          },
        },
        characterNotifications: [],
        globalEncounterCooldown: 0,
        followingCharacter: piLipName,
        followingRemainingMonths: 6,
      },
    } as never,
  });

const renderAt = (flags: Record<string, number>): string => {
  const store = buildStore();
  const container = document.createElement('div');
  document.body.appendChild(container);

  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(GameFlagsContext.Provider, {
        value: { get: () => ({ flags, flagsJSON: '' }) },
        children: createElement(KeybindingContext.Provider, {
          value: buildKeybindings(),
          children: createElement(
            VfxContext.Provider,
            {
              value: {
                quality: 'high',
                setQuality: () => {},
                accessibilityMode: true,
                setAccessibilityMode: () => {},
              },
              children: createElement(TooltipSystemContext.Provider, {
                value: {
                  getSlotRefs: () => ({
                    main: { current: null },
                    aux: { current: null },
                  }),
                  isLocked: false,
                  activeTooltipIds: new Set<string>(),
                  onTooltipActive: () => {},
                  onTooltipInactive: () => {},
                },
                children: createElement(TooltipDepthContext.Provider, {
                  value: 0,
                  children: createElement(PlayerComponent, { keybindingPriority: 0 }),
                }),
              }),
            },
          ),
        }),
      })),
    ),
    { container },
  );

  return container.innerHTML;
};

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('PlayerComponent expedition-role tooltip gating (issue #10245)', () => {
  it('hides the "They will join your expedition team..." line before expeditions are unlocked', () => {
    expect(piLipPartner.followCharacter?.expeditionRole, 'test fixture sanity check').toBeDefined();
    expect(piLip.relationshipPaths?.lovers[0]).toBe(piLipPartner);

    const html = renderAt({});

    expect(
      html.includes(EXPEDITION_LINE_FRAGMENT),
      'Expedition tooltip must be hidden until the Heavenly Sword explanation event has started',
    ).toBe(false);
  });

  it('shows the "They will join your expedition team..." line once expeditions are unlocked', () => {
    const html = renderAt({ [expeditionExplainedFlag]: 1 });
    expect(
      html.includes(EXPEDITION_LINE_FRAGMENT),
      'Expedition tooltip must be visible once the Heavenly Sword explanation event has started',
    ).toBe(true);
  });
});
