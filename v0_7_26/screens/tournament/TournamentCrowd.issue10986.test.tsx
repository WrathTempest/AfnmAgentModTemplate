// @vitest-environment jsdom
/** Regression test for issue #10986: tournament crowd chatter with the
 *  {fighter} placeholder was not translated. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { render, cleanup, act } from '@testing-library/react';

import { setGlobalTranslations, t } from '../../util/translation';
import { TournamentCrowd } from './TournamentCrowd';
import type { PlayerEntity, Sex } from '../../types/entity';

const { mockState } = vi.hoisted(() => {
  const mockState: {
    player: { player: Pick<PlayerEntity, 'sex' | 'forename' | 'surname'> };
    gameData: { flags: Record<string, number> };
  } = {
    player: { player: { sex: 'male', forename: 'Wei', surname: 'Chen' } },
    gameData: { flags: {} },
  };
  return { mockState };
});

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: typeof mockState) => unknown) => selector(mockState),
}));

vi.mock('./useTournament', () => ({
  useTournamentConfig: () => undefined,
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => undefined,
}));

vi.mock('../../data/tournament/tournamentCrowdChatter', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../data/tournament/tournamentCrowdChatter')>();
  return {
    ...actual,
    CROWD_CHATTER_FIGHTER: ['I could watch {fighter} fight all day.'],
  };
});

const FIGHTER_TEMPLATE = 'I could watch {fighter} fight all day.';
const KOREAN_TRANSLATION = '{fighter}이/가 싸우는 모습은 하루 종일이라도 볼 수 있겠어.';
const FIGHTER_NAME = 'Sangchu';
const EXPECTED_TRANSLATED = 'Sangchu이/가 싸우는 모습은 하루 종일이라도 볼 수 있겠어.';

describe('TournamentCrowd (regression #10986): {fighter} placeholder chatter is translated', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockState.player.player.sex = 'male';
    setGlobalTranslations({ [FIGHTER_TEMPLATE]: KOREAN_TRANSLATION });
  });

  afterEach(() => {
    vi.useRealTimers();
    setGlobalTranslations({});
    cleanup();
    vi.restoreAllMocks();
  });

  it('the post-fix pattern (t() with template + variable) produces the Korean translation', () => {
    const result = t(FIGHTER_TEMPLATE, { fighter: FIGHTER_NAME });
    expect(result).toBe(EXPECTED_TRANSLATED);
  });

  it('the pre-fix pattern (substitute then t()) leaves the chatter untranslated', () => {
    const substituted = FIGHTER_TEMPLATE.replaceAll('{fighter}', FIGHTER_NAME);
    const result = t(substituted);
    expect(result).toBe('I could watch Sangchu fight all day.');
    expect(result).not.toBe(EXPECTED_TRANSLATED);
  });

  it('idle chatter bubbles contain the Korean translation, not English', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.3);

    render(<TournamentCrowd enableChatter fighterNames={[FIGHTER_NAME]} hasAnnouncer={false} />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const text = document.body.textContent ?? '';
    expect(text).toContain(EXPECTED_TRANSLATED);
    expect(text).not.toContain('I could watch Sangchu fight all day.');
  });

  it.each<{ sex: Sex; expected: string }>([
    { sex: 'male', expected: 'Espero que él se quede.' },
    { sex: 'female', expected: 'Espero que ella se quede.' },
  ])('expands translated gender placeholders for a $sex player', ({ sex, expected }) => {
    mockState.player.player.sex = sex;
    setGlobalTranslations({
      'I hope they stay to watch.': 'Espero que {él/ella} se quede.',
    });
    vi.spyOn(Math, 'random').mockReturnValue(0.3);
    render(
      <TournamentCrowd getIdleChatter={() => 'I hope they stay to watch.'} hasAnnouncer={false} />,
    );
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(document.body.textContent).toContain(expected);
    expect(document.body.textContent).not.toContain('{él/ella}');
  });

  it('expands gender placeholders in reactive hype chatter', () => {
    mockState.player.player.sex = 'female';
    setGlobalTranslations({ 'Well done!': '¡Bien {hecho/hecha}!' });
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    const { rerender } = render(
      <TournamentCrowd announcerKey={0} hypeLines={['Well done!']} hasAnnouncer={false} />,
    );
    rerender(<TournamentCrowd announcerKey={1} hypeLines={['Well done!']} hasAnnouncer={false} />);
    expect(document.body.textContent).toContain('¡Bien hecha!');
    expect(document.body.textContent).not.toContain('{hecho/hecha}');
  });
});
