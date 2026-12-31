// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import type { DualCultivationReceiving } from '../../types/dualCultivation';
import PartnerAvatarComponent from './PartnerAvatarComponent';
import PlayerAvatarComponent from './PlayerAvatarComponent';

vi.mock('../../components/game/AvatarCanvas', () => ({
  AvatarCanvas: ({
    currentImage,
    fadeDurationMs,
  }: {
    currentImage: string;
    fadeDurationMs: number;
  }) => <img alt="Partner pose" src={currentImage} data-fade-ms={fadeDurationMs} />,
}));

vi.mock('../../components/tutorial/TutorialWrapper', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('crossfades to pain only when both meters rise and returns to the latest idle art', () => {
  vi.useFakeTimers();
  const store = configureStore({ reducer: (state = {}) => state });
  const receivingImages = { satisfaction: 'satisfaction.png', pain: 'pain.png' };
  const turn: DualCultivationReceiving[] = ['satisfaction', 'pain'];
  const avatar = (image: string, receiving?: DualCultivationReceiving[]) => (
    <Provider store={store}>
      <PartnerAvatarComponent
        image={image}
        allReceivingImages={Object.values(receivingImages)}
        receiving={receiving}
        receivingImages={receivingImages}
        animations=""
        traits={[]}
      />
    </Provider>
  );
  const pose = () => screen.getByRole('img', { name: 'Partner pose' });
  const { rerender } = render(avatar('idle.png'));

  rerender(avatar('idle.png', turn));
  expect(pose().getAttribute('src')).toBe('pain.png');
  expect(pose().getAttribute('data-fade-ms')).toBe('300');

  act(() => vi.advanceTimersByTime(250));
  rerender(avatar('new-idle.png', turn));
  expect(pose().getAttribute('src')).toBe('pain.png');

  act(() => vi.advanceTimersByTime(250));
  expect(pose().getAttribute('src')).toBe('new-idle.png');

  rerender(avatar('new-idle.png', ['satisfaction']));
  act(() => vi.advanceTimersByTime(250));
  rerender(avatar('new-idle.png', ['satisfaction']));
  act(() => vi.advanceTimersByTime(250));
  expect(pose().getAttribute('src')).toBe('satisfaction.png');
  act(() => vi.advanceTimersByTime(250));
  expect(pose().getAttribute('src')).toBe('new-idle.png');
});

it('shows the player giving the selected effect, with pain taking priority even when its art is absent', () => {
  vi.useFakeTimers();
  const store = configureStore({ reducer: (state = {}) => state });
  const images = { pain: 'giving-pain.png', satisfaction: 'giving-pleasure.png' };
  const avatar = (giving: DualCultivationReceiving[], givingImages: Partial<typeof images> = images) => (
    <Provider store={store}>
      <PlayerAvatarComponent
        playerRef={{ current: undefined }}
        image="private-idle.png"
        animations=""
        giving={giving}
        givingImages={givingImages}
        allGivingImages={Object.values(images)}
        getPosition={() => undefined}
      />
    </Provider>
  );
  const pose = () => screen.getByRole('img').getAttribute('src');
  const { rerender } = render(avatar(['satisfaction']));
  expect(pose()).toBe(images.satisfaction);
  rerender(avatar(['satisfaction', 'pain']));
  expect(pose()).toBe(images.pain);
  act(() => vi.advanceTimersByTime(500));
  expect(pose()).toBe('private-idle.png');
  rerender(avatar(['satisfaction', 'pain'], { satisfaction: images.satisfaction }));
  expect(pose()).toBe('private-idle.png');
});
