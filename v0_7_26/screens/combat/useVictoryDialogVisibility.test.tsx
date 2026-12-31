// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { useVictoryDialogVisibility } from './useVictoryDialogVisibility';

afterEach(cleanup);

function Harness({ onClaim }: { onClaim: () => void }) {
  const { hidden, hide } = useVictoryDialogVisibility();
  return (
    <div data-testid="dialog" data-hidden={hidden}>
      <button onClick={hide}>Hide</button>
      <button onClick={onClaim}>Claim</button>
    </div>
  );
}

describe('victory screenshot visibility', () => {
  it('blocks hover handlers while hidden and enables them again after restoration', () => {
    const onHover = vi.fn();
    const view = render(
      <div onMouseEnter={onHover} onMouseMove={onHover} onPointerEnter={onHover}>
        <Harness onClaim={vi.fn()} />
      </div>,
    );
    fireEvent.click(view.getByText('Hide'));
    fireEvent.mouseOver(view.getByText('Claim'));
    fireEvent.mouseMove(view.getByText('Claim'));
    fireEvent.pointerOver(view.getByText('Claim'));
    expect(onHover).not.toHaveBeenCalled();
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');

    fireEvent.click(view.getByText('Claim'));
    fireEvent.mouseOver(view.getByText('Claim'));
    expect(onHover).toHaveBeenCalled();
  });

  it.each(['click', 'auxclick', 'touchend'])('consumes %s without claiming rewards', (name) => {
    const claim = vi.fn();
    const view = render(<Harness onClaim={claim} />);
    fireEvent.click(view.getByText('Hide'));
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');
    fireEvent.mouseDown(view.getByText('Claim'));
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');
    fireEvent(view.getByText('Claim'), new Event(name, { bubbles: true, cancelable: true }));
    expect(view.getByTestId('dialog').dataset.hidden).toBe('false');
    expect(claim).not.toHaveBeenCalled();
  });

  it('keeps the dialog hidden and blocks keyboard activation', () => {
    const view = render(<Harness onClaim={vi.fn()} />);
    fireEvent.click(view.getByText('Hide'));
    fireEvent.keyUp(window, { key: 'Enter' });
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');
    expect(fireEvent.keyDown(window, { key: 'Escape' })).toBe(false);
    expect(fireEvent.keyUp(window, { key: 'Escape' })).toBe(false);
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');
  });

  it.each([
    { key: 'PrintScreen' },
    { key: 'F12' },
    { key: 's', metaKey: true, shiftKey: true },
    { key: '3', metaKey: true, shiftKey: true },
    { key: '4', metaKey: true, shiftKey: true },
  ])('keeps the dialog hidden for screenshot shortcut $key', (shortcut) => {
    const view = render(<Harness onClaim={vi.fn()} />);
    fireEvent.click(view.getByText('Hide'));
    expect(fireEvent.keyDown(window, shortcut)).toBe(true);
    expect(fireEvent.keyUp(window, shortcut)).toBe(true);
    expect(view.getByTestId('dialog').dataset.hidden).toBe('true');
  });

  it('blocks stick input and consumes any new controller button before restoring', () => {
    const view = render(<Harness onClaim={vi.fn()} />);
    fireEvent.click(view.getByText('Hide'));
    for (const buttonPressed of [false, true]) {
      act(() => {
        expect(
          window.dispatchEvent(
            new CustomEvent('controllerinput', {
              cancelable: true,
              detail: { buttonPressed },
            }),
          ),
        ).toBe(false);
      });
      expect(view.getByTestId('dialog').dataset.hidden).toBe(String(!buttonPressed));
    }
  });
});
