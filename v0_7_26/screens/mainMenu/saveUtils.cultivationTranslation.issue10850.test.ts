import { afterEach, describe, expect, test } from 'vitest';
import { setGlobalLanguage, setGlobalTranslations } from '../../util/translation';
import { getScreenDisplayName } from './saveUtils';

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('getScreenDisplayName: cultivation screen label (issue #10850)', () => {
  test('returns the Korean translation after Korean translations are loaded', () => {
    setGlobalTranslations({
      'Cultivation:screenLabel': '수련',
    });
    setGlobalLanguage('ko');

    const displayName = getScreenDisplayName('cultivation');

    expect(displayName).toBe('수련');
  });

  test('falls back to the English key when no translations are loaded', () => {
    setGlobalTranslations({});

    const displayName = getScreenDisplayName('cultivation');

    expect(displayName).toBe('Cultivation');
  });
});
