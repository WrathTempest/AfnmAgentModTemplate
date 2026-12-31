// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MissionHallScreen } from './MissionHallScreen';
import { VfxContext } from '../components/contexts/vfx/vfxContext';
import { removeMoney } from '../store/slices/inventorySlice';
import { updateBuildingState } from '../store/slices/locationSlice';
import type { CraftingMission, SectMission } from '../types/location';
import { questMap } from '../data/quests/quests';
import { t } from '../util/translation';

const guidanceOfferMock = vi.hoisted(() => vi.fn());

vi.mock('../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement(
      'div',
      { 'data-testid': 'mission-hall', role: 'dialog', 'aria-labelledby': 'mission-hall-title' },
      children,
    ),
}));

vi.mock('../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../components/game/FancyBorder', () => ({
  FancyBorder: () => null,
}));

vi.mock('../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('./CraftingMissionCards', () => ({
  CraftingMissionCard: () => null,
  CraftingMissionQuestCard: () => null,
}));

vi.mock('./acceptMissionRequest', () => ({
  acceptMissionRequest: () => {},
  isMissionAcceptTutorialStep: () => false,
}));

vi.mock('../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    disabled,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => createElement('button', { onClick, disabled }, children),
}));

vi.mock('../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../components/game/QuestCard', () => ({
  QuestCard: ({ title }: { title: string }) => createElement('div', null, title),
}));

vi.mock('../components/game/QuestStepList', () => ({
  QuestStepList: () => null,
}));

vi.mock('../components/game/PlayerComponent', () => ({
  default: () => null,
}));

const useSelectorMock = vi.fn();
const useDispatchMock = vi.fn();
const useKeybindingMock = vi.fn();
const craftingMissions: CraftingMission[] = [];
const inventory = { money: 0, recipes: Array<{ name: string }>() };
const savedMissions: SectMission[] = [];
const savedAccepted: SectMission[] = [];
vi.mock('../components/hooks/keybinding/useKeybinding', () => ({
  useKeybinding: (...args: unknown[]) => useKeybindingMock(...args),
}));
vi.mock('./discipleGuidance/guidanceMission', () => ({
  getGuidanceMissionOffer: (...args: unknown[]) => guidanceOfferMock(...args),
  acceptGuidanceQuest: (mission: SectMission) => ({ type: 'acceptGuidanceQuest', payload: mission }),
}));
vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => useSelectorMock(selector),
  useDispatch: () => useDispatchMock(),
}));

const TAB_HEIGHT = 48;
const TABS_ROOT_STRETCHED_HEIGHT = 240;

const tabRectFor = (topOffset: number): DOMRect => ({
  x: 0,
  y: topOffset,
  top: topOffset,
  left: 0,
  right: 100,
  bottom: topOffset + TAB_HEIGHT,
  width: 100,
  height: TAB_HEIGHT,
  toJSON: () => ({}),
} as DOMRect);

const tabsBoxHeight = (host: HTMLElement): number => {
  if (host.style.alignSelf === 'flex-start') {
    return TAB_HEIGHT;
  }
  return TABS_ROOT_STRETCHED_HEIGHT;
};

const stubLayout = () => {
  Element.prototype.getBoundingClientRect = function (): DOMRect {
    if (this.classList?.contains('MuiTab-root')) {
      return tabRectFor(0);
    }
    if (this.classList?.contains('MuiTabs-indicator')) {
      const tabsRoot = this.closest('.MuiTabs-root') as HTMLElement | null;
      const height = tabsRoot?.offsetHeight ?? TABS_ROOT_STRETCHED_HEIGHT;
      return {
        x: 0,
        y: height - 2,
        top: height - 2,
        left: 0,
        right: 100,
        bottom: height,
        width: 100,
        height: 2,
        toJSON: () => ({}),
      } as DOMRect;
    }
    if (this.classList?.contains('MuiTabs-root')) {
      const host = (this as HTMLElement).parentElement;
      const height = host ? tabsBoxHeight(host) : TAB_HEIGHT;
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 100,
        bottom: height,
        width: 100,
        height,
        toJSON: () => ({}),
      } as DOMRect;
    }
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      toJSON: () => ({}),
    } as DOMRect;
  };

  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: function (this: HTMLElement): number {
      if (this.classList?.contains('MuiTab-root')) {
        return TAB_HEIGHT;
      }
      if (this.classList?.contains('MuiTabs-root')) {
        const host = this.parentElement;
        return host ? tabsBoxHeight(host) : TAB_HEIGHT;
      }
      return 0;
    },
  });
};

beforeEach(() => {
  stubLayout();
  craftingMissions.length = 0;
  inventory.money = 0;
  inventory.recipes.length = 0;
  savedMissions.length = 0;
  savedAccepted.length = 0;
  guidanceOfferMock.mockReset();
  useSelectorMock.mockImplementation((selector: (state: unknown) => unknown) => {
    const current = craftingMissions.length ? 'Third Mountain' : 'Nine Mountain Sect';
    const state = {
      location: {
        current,
        locations: {
          [current]: {
            buildingState: {
              mission: {
                kind: 'mission',
                missions: savedMissions,
                accepted: savedAccepted,
                craftingMissions,
                craftingAccepted: [],
              },
            },
          },
        },
      },
      quests: { quests: [] },
      calendar: { year: 1, month: 1, day: 1 },
      month: { monthEnd: false },
      gameEvent: { gameEvent: undefined },
      sect: { rank: 'coreDisciple', disciples: [] },
      inventory,
      gameData: { flags: {} },
    };
    return selector(state);
  });
  useDispatchMock.mockReturnValue(vi.fn(() => true));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const findActiveTab = (root: HTMLElement): HTMLElement | null => {
  const tabs = Array.from(root.querySelectorAll<HTMLElement>('.MuiTab-root'));
  return tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? null;
};

const renderMissionHall = (accessibilityMode: boolean) =>
  render(
    <VfxContext.Provider
      value={{
        quality: 'high',
        setQuality: () => {},
        accessibilityMode,
        setAccessibilityMode: () => {},
      }}
    >
      <MissionHallScreen />
    </VfxContext.Provider>,
  );

describe('MissionHallScreen vault tab indicator (issue #11050)', () => {
  it('keeps the active-tab indicator vertically adjacent to the vault tab label', () => {
    const { container, baseElement } = render(<MissionHallScreen />);

    fireEvent.click(screen.getByText('Vault Mission'));

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    const indicator = baseElement.querySelector('.MuiTabs-indicator') as HTMLElement | null;
    const activeTab = findActiveTab(container);
    expect(indicator).not.toBeNull();
    expect(activeTab).not.toBeNull();

    const indicatorBottom = indicator!.getBoundingClientRect().bottom;
    const activeTabBottom = activeTab!.getBoundingClientRect().bottom;
    expect(Math.abs(indicatorBottom - activeTabBottom)).toBeLessThanOrEqual(8);
  });
});

describe('MissionHallScreen saved mission references', () => {
  it('skips missing quests on both boards while keeping registered missions visible', () => {
    const quest = questMap['Beast Suppression (Core Formation)'];
    expect(quest).toBeDefined();
    if (!quest.missionOffer) throw new Error('Missing vault mission offer');
    savedMissions.push(
      {
        quest: 'Removed regular mission',
        realm: 'coreFormation',
        rarity: 'empowered',
        condition: '1',
      },
      {
        quest: 'Removed vault mission',
        realm: 'coreFormation',
        rarity: 'empowered',
        condition: '1',
        missionType: 'slipBattle',
      },
      { ...quest.missionOffer, quest: quest.name },
    );

    renderMissionHall(false);
    expect(screen.queryByText('Removed regular mission')).toBeNull();
    fireEvent.click(screen.getByText('Vault Mission'));
    expect(screen.queryByText('Removed vault mission')).toBeNull();
    expect(screen.getAllByText(t(quest.displayName ?? quest.name)).length).toBeGreaterThan(0);
  });
});

describe('MissionHallScreen current-rank vault acceptance', () => {
  it('keeps the current-rank action available for an unaccepted Disciple Guidance request', () => {
    const coreMission: SectMission = {
      quest: 'The Upper Shelf',
      realm: 'coreFormation',
      rarity: 'incandescent',
      condition: '1',
      missionType: 'slipCombat',
    };
    const guidanceMission: SectMission = {
      quest: 'Disciple Guidance (Meridian Opening)',
      realm: 'meridianOpening',
      rarity: 'incandescent',
      condition: '1',
      missionType: 'slipGuidance',
      discipleId: 'guidance-disciple',
    };
    savedMissions.push(coreMission);
    savedAccepted.push(coreMission);
    guidanceOfferMock.mockReturnValue(guidanceMission);
    const dispatch = vi.fn(() => true);
    useDispatchMock.mockReturnValue(dispatch);

    renderMissionHall(false);
    fireEvent.click(screen.getByText('Vault Mission'));

    const acceptCurrentRank = screen.getByRole('button', { name: 'Accept Current Rank' });
    expect(acceptCurrentRank.hasAttribute('disabled')).toBe(false);
    fireEvent.click(acceptCurrentRank);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'acceptGuidanceQuest',
      payload: guidanceMission,
    });
  });
});

describe('MissionHallScreen crafting missions', () => {
  it('hides the unknown recipe action when every offered recipe is known', () => {
    const quest = Object.values(questMap).find((entry) => entry.category === 'craftingMission');
    const recipe = quest?.rewards.find((reward) => reward.kind === 'item')?.item;
    if (!quest || !recipe) throw new Error('Missing crafting recipe reward');
    inventory.recipes.push({ name: recipe.name });
    craftingMissions.push({
      quest: quest.name,
      realm: 'coreFormation',
      rarity: 'mundane',
      condition: '1',
    });

    renderMissionHall(false);
    fireEvent.click(screen.getByText('Crafting Missions'));
    expect(screen.getByRole('button', { name: /Accept All/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Accept Unknown Recipes/ })).toBeNull();
  });

  it('accepts only unknown recipes when the player can afford just those missions', () => {
    const [known, first, second] = Object.values(questMap).filter(
      (quest) => quest.category === 'craftingMission' && (quest.cost ?? 0) > 0,
    );
    const recipe = known.rewards.find((reward) => reward.kind === 'item')?.item;
    if (!recipe) throw new Error('Missing crafting recipe reward');
    inventory.recipes.push({ name: recipe.name });
    inventory.money = (first.cost ?? 0) + (second.cost ?? 0);
    for (const quest of [known, first, second]) {
      craftingMissions.push({
        quest: quest.name,
        realm: 'coreFormation',
        rarity: 'mundane',
        condition: '1',
      });
    }
    const dispatch = vi.fn(() => true);
    useDispatchMock.mockReturnValue(dispatch);
    renderMissionHall(false);
    fireEvent.click(screen.getByText('Crafting Missions'));
    expect(screen.getByRole('button', { name: /Accept All/ }).hasAttribute('disabled')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Accept Unknown Recipes/ }));
    expect(dispatch).toHaveBeenCalledWith(removeMoney(inventory.money));
    expect(dispatch).toHaveBeenCalledWith(
      updateBuildingState({
        location: 'Third Mountain',
        building: 'mission',
        state: {
          kind: 'mission',
          missions: [],
          accepted: [],
          craftingMissions,
          craftingAccepted: craftingMissions.slice(1),
        },
      }),
    );
  });
});

describe('MissionHallScreen keyboard navigation in Screen Reader Mode', () => {
  it('leaves Tab available for focus traversal and disables category cycling', () => {
    renderMissionHall(true);

    const dialog = screen.getByTestId('mission-hall');
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    dialog.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(useKeybindingMock).toHaveBeenCalledWith(1, undefined);
  });

  it('keeps category cycling and Tab interception outside Screen Reader Mode', () => {
    renderMissionHall(false);

    const dialog = screen.getByTestId('mission-hall');
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    dialog.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(useKeybindingMock).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ Tab: expect.any(Function), 'Shift+Tab': expect.any(Function) }),
    );
  });
});
