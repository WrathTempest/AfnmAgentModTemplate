// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { IsDebugContext } from '../../components/contexts/isDebug/IsDebugContext';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { TooltipSystemContext } from '../../components/tooltip/TooltipSystemContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { MemoCombatEntityComponent } from './CombatEntityComponent';
import type { RenderBounds } from './RenderBounds';
import type { CombatEntity } from '../../types/entity';
import { combatStatistics } from '../../types/stat';

vi.mock('../../components/audio/useAnimSfx', () => ({ useAnimSfx: () => {} }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/hooks/useMobileLayout', () => ({ useMobileLayout: () => false }));
vi.mock('./useCombatEntry', () => ({
  characterEntryMotion: () => ({ initial: {}, animate: {}, transition: {} }),
}));
vi.mock('./combatBoundsRegistry', () => ({
  registerCombatBounds: () => () => {},
}));
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...rest }: { children?: React.ReactNode }) =>
      createElement('div', rest, children),
  },
}));
vi.mock('./BuffImages', () => ({ MemoBuffImages: () => null }));
vi.mock('./AvatarComponent', () => ({ MemoAvatarComponent: () => null }));
vi.mock('./ArtefactComponent', () => ({ MemoArtefactComponent: () => null }));
vi.mock('./BuffCompanion', () => ({ BuffCompanion: () => null }));
vi.mock('./BuffGuardian', () => ({ default: () => null }));
vi.mock('./ExtraHealthOrbs', () => ({ default: () => null }));
vi.mock('./BuffArcPlacer', () => ({ default: () => null }));
vi.mock('./BuffHaloPlacer', () => ({ default: () => null }));
vi.mock('./BuffGroundPlacer', () => ({ default: () => null }));

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {
      ...Object.fromEntries(combatStatistics.map((s) => [s, 0])),
      hp: 800,
      maxhp: 800,
      barrier: 0,
      maxbarrier: 0,
      temphp: 0,
      power: 42,
    } as unknown as CombatEntity['stats'],
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
    party: [],
  }) as unknown as CombatEntity;

const baseCombatContext = {
  speed: 'Normal',
  setSpeed: () => {},
  previousSpeed: 'Normal',
  speedMult: 1,
  openBuffPanelKeys: [],
  buffPanelPositions: {},
  toggleBuffPanel: () => {},
  closeBuffPanel: () => {},
  moveBuffPanel: () => {},
  bringBuffPanelToFront: () => {},
} as unknown as React.ContextType<typeof CombatContext>;

const baseVfxContext = {
  quality: 'high' as const,
  setQuality: () => {},
  accessibilityMode: false,
  setAccessibilityMode: () => {},
} as unknown as React.ContextType<typeof VfxContext>;

const baseUiVisibility = {
  hideUI: false,
  setHideUI: () => {},
  toggleHideUI: () => {},
} as unknown as React.ContextType<typeof UIVisibilityContext>;

const baseKeyState = { keyDown: {} as Record<string, boolean> } as unknown as React.ContextType<
  typeof KeyStateContext
>;

const activeIds = new Set<string>();

const renderEntityInDebug = () => {
  const entity = makeEntity();
  const boundsRef = {
    current: { hp: undefined, buff: undefined, technique: undefined },
  } as React.MutableRefObject<RenderBounds>;
  const enemyBoundsRef = {
    current: { hp: undefined, buff: undefined, technique: undefined },
  } as React.MutableRefObject<RenderBounds>;
  const opponentRef = {
    current: entity,
  } as React.MutableRefObject<CombatEntity>;

  const mainSlotRef: React.MutableRefObject<HTMLDivElement | null> = { current: null };
  const auxSlotRef: React.MutableRefObject<HTMLDivElement | null> = { current: null };

  const tooltipSystem = {
    getSlotRefs: () => ({ main: mainSlotRef, aux: auxSlotRef }),
    isLocked: false,
    activeTooltipIds: activeIds,
    onTooltipActive: () => {},
    onTooltipInactive: () => {},
  } as unknown as React.ContextType<typeof TooltipSystemContext>;

  const SlotFiller = () => (
    <>
      <div ref={(el) => { mainSlotRef.current = el; }} data-testid="tooltip-slot-main" />
      <div ref={(el) => { auxSlotRef.current = el; }} data-testid="tooltip-slot-aux" />
    </>
  );

  return {
    ...render(
      <CombatContext.Provider value={baseCombatContext}>
        <UIVisibilityContext.Provider value={baseUiVisibility}>
          <KeyStateContext.Provider value={baseKeyState}>
            <IsDebugContext.Provider value={{ isDebug: true, isDebugOverride: false }}>
              <VfxContext.Provider value={baseVfxContext}>
                <GameSettings.Provider
                  value={
                    {
                      enableStancePreview: false,
                      setEnableStancePreview: () => {},
                      hideCombatAvatars: false,
                      setHideCombatAvatars: () => {},
                    } as unknown as React.ContextType<typeof GameSettings>
                  }
                >
                  <TooltipSystemContext.Provider value={tooltipSystem}>
                    <SlotFiller />
                    <MemoCombatEntityComponent
                      left
                      dead={false}
                      entity={entity}
                      opponent={opponentRef}
                      boundsRef={boundsRef}
                      roundTechniques={undefined}
                      usedTechniques={undefined}
                      artefactRoundState={undefined}
                      enemyBounds={enemyBoundsRef}
                      backgroundImage="bg"
                    />
                  </TooltipSystemContext.Provider>
                </GameSettings.Provider>
              </VfxContext.Provider>
            </IsDebugContext.Provider>
          </KeyStateContext.Provider>
        </UIVisibilityContext.Provider>
      </CombatContext.Provider>,
    ),
    entity,
  };
};

const findInfoBadge = (container: HTMLElement): SVGElement => {
  const svgs = Array.from(container.querySelectorAll('svg'));
  const infoSvg = svgs.find((svg) => {
    const d = svg.querySelector('path')?.getAttribute('d') ?? '';
    return d.startsWith('M11 7');
  });
  if (infoSvg) {
    return infoSvg;
  }
  const positioned = svgs.find((svg) => {
    const cs = window.getComputedStyle(svg);
    return cs.position === 'absolute' && cs.zIndex === '100';
  });
  if (positioned) {
    return positioned;
  }
  throw new Error('InfoRounded debug badge did not render');
};

beforeEach(() => {
  activeIds.clear();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CombatEntityComponent entity-flag debug tooltip (issue #10943)', () => {
  it('shows real variable names (maxhp, power) instead of crashing when hovered', () => {
    const { container } = renderEntityInDebug();
    const badge = findInfoBadge(container);

    expect(() => {
      act(() => {
        fireEvent.mouseEnter(badge);
      });
    }).not.toThrow();

    const slot = container.querySelector('[data-testid="tooltip-slot-main"]');
    expect(slot).not.toBeNull();
    expect(slot?.textContent ?? '').toMatch(/maxhp/);
    expect(slot?.textContent ?? '').toMatch(/power/);
  });
});