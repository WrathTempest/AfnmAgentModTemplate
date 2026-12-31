// @vitest-environment jsdom
import React, { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { GameTooltip } from './GameTooltip';
import { ControllerContext } from '../controller/ControllerContext';
import { VfxContext } from '../contexts/vfx/vfxContext';
import type {
  ControllerContextValue,
  ControllerTooltipSource,
} from '../controller/controllerTypes';

function context(sources: ControllerTooltipSource[]): ControllerContextValue {
  return {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: () => () => {},
    registerTooltip: (source) => {
      sources.push(source);
      return () => {
        const index = sources.indexOf(source);
        if (index >= 0) sources.splice(index, 1);
      };
    },
  };
}
afterEach(cleanup);

function TooltipContent({ children }: React.PropsWithChildren<{ equipped?: string }>) {
  return <span>{children}</span>;
}

describe('controller tooltip registration', () => {
  it('keeps screen-reader names and descriptions ready before focus without a second provider call', () => {
    const provider = vi.fn(() => <span>Item details</span>);
    const view = render(
      <VfxContext.Provider
        value={{
          quality: 'off',
          setQuality: () => {},
          accessibilityMode: true,
          setAccessibilityMode: () => {},
        }}
      >
        <GameTooltip provider={provider}>
          <button />
        </GameTooltip>
      </VfxContext.Provider>,
    );
    expect(view.getByRole('button', { name: 'Item details' })).toBeDefined();
    expect(view.getByRole('tooltip').textContent).toBe('Item details');
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it('does not build providers during navigation and resolves inspection metadata lazily', () => {
    const sources: ControllerTooltipSource[] = [];
    const controller = context(sources);
    let equipped: string | undefined = 'Clothing';
    const provider = vi.fn(() => <TooltipContent equipped={equipped}>Details</TooltipContent>);
    const trigger = <button>Item</button>;
    const content = () => (
      <ControllerContext.Provider value={controller}>
        <GameTooltip provider={provider}>{trigger}</GameTooltip>
      </ControllerContext.Provider>
    );
    const view = render(content());
    expect(provider).not.toHaveBeenCalled();
    expect(sources).toHaveLength(1);
    const source = sources[0];
    for (let frame = 0; frame < 120; frame++) {
      expect(source.label()).toBe('Item');
      expect(source.comparison()).toBe(false);
    }
    expect(provider).not.toHaveBeenCalled();
    expect(source.comparison(true)).toBe(true);
    expect(provider).toHaveBeenCalledTimes(1);

    // Opening inspection always calls the current provider, even if its identity
    // is stable and it reads updated data without a parent render.
    equipped = undefined;
    expect(source.content()).toEqual(<TooltipContent>Details</TooltipContent>);
    expect(source.content()).toEqual(<TooltipContent>Details</TooltipContent>);
    expect(provider).toHaveBeenCalledTimes(3);

    view.rerender(content());
    for (let frame = 0; frame < 120; frame++) expect(source.comparison()).toBe(false);
    expect(provider).toHaveBeenCalledTimes(3);
    expect(source.comparison(true)).toBe(false);
    expect(provider).toHaveBeenCalledTimes(4);
  });

  it('uses explicit labels and comparison flags without building the provider', () => {
    const sources: ControllerTooltipSource[] = [];
    const provider = vi.fn(() => <TooltipContent equipped="Clothing">Item details</TooltipContent>);
    render(
      <ControllerContext.Provider value={context(sources)}>
        <GameTooltip provider={provider} controllerLabel="Item details" controllerComparison>
          <div />
        </GameTooltip>
      </ControllerContext.Provider>,
    );
    expect(sources).toHaveLength(1);
    for (let frame = 0; frame < 120; frame++) {
      expect(sources[0].label()).toBe('Item details');
      expect(sources[0].comparison()).toBe(true);
    }
    expect(provider).not.toHaveBeenCalled();
  });

  it('defers content-derived labels and comparison until inspection is requested', () => {
    const sources: ControllerTooltipSource[] = [];
    const provider = vi.fn(() => <TooltipContent equipped="Clothing">Item details</TooltipContent>);
    render(
      <ControllerContext.Provider value={context(sources)}>
        <GameTooltip provider={provider}>
          <div />
        </GameTooltip>
      </ControllerContext.Provider>,
    );
    const source = sources[0];
    for (let frame = 0; frame < 120; frame++) {
      expect(source.label()).toBe('Details');
      expect(source.comparison()).toBe(false);
    }
    expect(provider).not.toHaveBeenCalled();
    expect(source.label(true)).toBe('Item details');
    expect(source.comparison(true)).toBe(true);
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it('updates controller hints when a pooled item changes its provider', () => {
    const sources: ControllerTooltipSource[] = [];
    const controller = context(sources);
    const trigger = <button>Item slot</button>;
    const original = vi.fn(() => <TooltipContent equipped="Clothing">First item</TooltipContent>);
    const replacement = vi.fn(() => <TooltipContent>Second item</TooltipContent>);
    const content = (provider: () => React.ReactNode) => (
      <ControllerContext.Provider value={controller}>
        <GameTooltip provider={provider}>{trigger}</GameTooltip>
      </ControllerContext.Provider>
    );
    const view = render(content(original));
    const source = sources[0];
    expect(source.comparison()).toBe(false);
    expect(original).not.toHaveBeenCalled();
    expect(source.comparison(true)).toBe(true);
    view.rerender(content(replacement));
    for (let frame = 0; frame < 120; frame++) expect(source.comparison()).toBe(false);
    expect(original).toHaveBeenCalledTimes(1);
    expect(replacement).not.toHaveBeenCalled();
    expect(source.comparison(true)).toBe(false);
    expect(replacement).toHaveBeenCalledTimes(1);
  });

  it('refreshes visible tooltip content while the cursor stays on its trigger', () => {
    const content = (text: string) => (
      <GameTooltip provider={() => <span>{text}</span>}>
        <button>Item</button>
      </GameTooltip>
    );
    const view = render(content('First stance'));
    fireEvent.mouseEnter(view.getByRole('button'));
    expect(view.queryByText('First stance')).not.toBeNull();
    view.rerender(content('Second stance'));
    expect(view.queryByText('First stance')).toBeNull();
    expect(view.queryByText('Second stance')).not.toBeNull();
  });

  it('registers a stance inspection on its containing row without replacing its ref or child tooltips', () => {
    const sources: ControllerTooltipSource[] = [];
    function Stance() {
      const row = useRef<HTMLDivElement>(null);
      return (
        <div ref={row} aria-label="Stance" data-controller-focusable>
          <GameTooltip controllerTarget={row} provider={() => <span>Stance inspection</span>}>
            <div>
              <GameTooltip provider={() => <span>Technique details</span>}>
                <button>Technique</button>
              </GameTooltip>
            </div>
          </GameTooltip>
        </div>
      );
    }
    const view = render(
      <ControllerContext.Provider value={context(sources)}>
        <Stance />
      </ControllerContext.Provider>,
    );
    const stance = view.getByLabelText('Stance');
    expect(sources).toHaveLength(2);
    expect(sources.find((source) => source.element === stance)?.id).toBe(
      stance.getAttribute('data-controller-inspect'),
    );
    expect(sources.find((source) => source.element === view.getByRole('button'))?.label()).toBe(
      'Technique',
    );
    view.unmount();
    expect(sources).toHaveLength(0);
  });
  it('makes a standalone SVG tooltip inspectable and unregisters it on removal', () => {
    const sources: ControllerTooltipSource[] = [];
    const view = render(
      <ControllerContext.Provider value={context(sources)}>
        <GameTooltip provider={() => <span>Original help</span>}>
          <svg aria-label="Help">
            <circle cx="10" cy="10" r="8" />
          </svg>
        </GameTooltip>
      </ControllerContext.Provider>,
    );
    expect(sources).toHaveLength(1);
    expect(sources[0].element).toBeInstanceOf(HTMLElement);
    expect(sources[0].element.querySelector('svg')).not.toBeNull();
    expect(sources[0].label()).toBe('Help');
    view.unmount();
    expect(sources).toHaveLength(0);
  });
  it('registers the existing button around an SVG without adding another focus stop', () => {
    const sources: ControllerTooltipSource[] = [];
    const view = render(
      <ControllerContext.Provider value={context(sources)}>
        <button aria-label="Action">
          <GameTooltip provider={() => <span>Help</span>}>
            <svg />
          </GameTooltip>
        </button>
      </ControllerContext.Provider>,
    );
    expect(sources).toHaveLength(1);
    expect(sources[0].element).toBe(view.getByRole('button'));
    expect(view.container.querySelectorAll('[data-controller-inspect]')).toHaveLength(1);
  });
});
