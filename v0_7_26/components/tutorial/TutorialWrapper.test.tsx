// @vitest-environment jsdom
import React from 'react';
import { Box } from '@mui/material';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TutorialWrapper from './TutorialWrapper';

const tutorialMock = vi.hoisted(() => {
  const state: { kind: 'click' | 'describe' | 'wait'; dispatch: ReturnType<typeof vi.fn> } = {
    kind: 'click',
    dispatch: vi.fn(),
  };
  return state;
});

vi.mock('react-redux', () => ({
  useSelector: () => ({
    currentStep: 0,
    currentTutorial: {
      name: 'style regression',
      steps: [{ kind: tutorialMock.kind, elementId: 'hpBar', description: 'Exploration progress' }],
    },
  }),
  useDispatch: () => tutorialMock.dispatch,
}));
vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../util/translation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/translation')>();
  return { ...actual, t: (text: string) => text };
});

afterEach(() => {
  cleanup();
  tutorialMock.kind = 'click';
  tutorialMock.dispatch.mockClear();
});

it('preserves the HP slot geometry when the tutorial is inactive or disabled', () => {
  const view = (elementId: string, enabled?: boolean) => (
    <TutorialWrapper elementId={elementId} enabled={enabled}>
      <Box
        data-testid="hp-slot"
        style={{ position: 'absolute', left: '4%', top: '25%', width: '90%', height: '20%' }}
        sx={{ overflow: 'hidden' }}
      />
    </TutorialWrapper>
  );
  const { getByTestId, rerender } = render(view('different-tutorial'));
  const slot = getByTestId('hp-slot');
  const styles = slot.getAttribute('style');
  expect(slot.style.position).toBe('absolute');
  expect(slot.style.width).toBe('90%');
  expect(getComputedStyle(slot).overflow).toBe('hidden');
  rerender(view('hpBar', false));
  expect(slot.getAttribute('style')).toBe(styles);
  rerender(view('hpBar', true));
  expect(slot.style.position).toBe('absolute');
  expect(slot.style.width).toBe('90%');
  expect(slot.style.zIndex).not.toBe('');
  rerender(view('hpBar', false));
  expect(slot.getAttribute('style')).toBe(styles);
});

it('advances description overlays without selecting an enclosing location', () => {
  tutorialMock.kind = 'describe';
  const selectLocation = vi.fn();
  render(
    <Box onClick={selectLocation}>
      <TutorialWrapper elementId="hpBar">
        <Box>Exploration percentage</Box>
      </TutorialWrapper>
    </Box>,
  );

  const overlays = Array.from(document.body.querySelectorAll<HTMLElement>('*')).filter(
    (element) =>
      getComputedStyle(element).position === 'fixed' && element.style.pointerEvents === 'all',
  );
  expect(overlays).toHaveLength(5);
  for (const overlay of overlays) {
    fireEvent.click(overlay);
  }
  expect(tutorialMock.dispatch).toHaveBeenCalledTimes(5);
  expect(selectLocation).not.toHaveBeenCalled();
});
