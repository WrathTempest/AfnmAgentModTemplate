// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import React, { useState } from 'react';
import { useScrollToEndOnAdd } from './useScrollToEndOnAdd';

/**
 * jsdom performs no layout, so the container's scrollHeight is stubbed as an
 * INPUT (a list taller than its box) and scrollTop is made writable so the
 * hook's own write can be read back. Everything asserted is what the hook does.
 */
const stubScrollable = (element: HTMLElement, scrollHeight: number): void => {
  Object.defineProperty(element, 'scrollHeight', { value: scrollHeight, configurable: true });
  let scrollTop = 0;
  Object.defineProperty(element, 'scrollTop', {
    configurable: true,
    get: () => scrollTop,
    set: (value: number) => {
      scrollTop = value;
    },
  });
};

const List: React.FC = () => {
  const [rows, setRows] = useState(['a', 'b']);
  const { ref, requestScrollToEnd } = useScrollToEndOnAdd(rows.length);

  return (
    <>
      <div ref={ref} data-testid="list">
        {rows.map((row) => (
          <div key={row}>{row}</div>
        ))}
      </div>
      <button
        onClick={() => {
          setRows((current) => [...current, `row-${current.length}`]);
          requestScrollToEnd();
        }}
      >
        add
      </button>
      <button onClick={() => setRows((current) => [...current, `quiet-${current.length}`])}>
        add quietly
      </button>
    </>
  );
};

describe('useScrollToEndOnAdd', () => {
  it('scrolls the container to the end after a requested row is added', () => {
    render(<List />);
    const list = screen.getByTestId('list');
    stubScrollable(list, 800);

    expect(list.scrollTop).toBe(0);

    fireEvent.click(screen.getByText('add'));

    expect(list.scrollTop).toBe(800);
  });

  it('leaves the scroll position alone when no scroll was requested', () => {
    render(<List />);
    const list = screen.getByTestId('list');
    stubScrollable(list, 800);

    fireEvent.click(screen.getByText('add quietly'));

    expect(list.scrollTop).toBe(0);
  });

  it('does not scroll again on the next render after a request is served', () => {
    render(<List />);
    const list = screen.getByTestId('list');
    stubScrollable(list, 800);

    fireEvent.click(screen.getByText('add'));
    expect(list.scrollTop).toBe(800);

    list.scrollTop = 120;
    fireEvent.click(screen.getByText('add quietly'));

    expect(list.scrollTop).toBe(120);
  });
});
