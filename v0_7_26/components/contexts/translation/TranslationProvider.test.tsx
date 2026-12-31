// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useContext } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UIRefreshWrapper } from '../../uiRefresh/UIRefreshWrapper';
import { __resetStickyStateForTesting } from '../../../util/stickyState';
import { setGlobalLanguage, setGlobalTranslations, t } from '../../../util/translation';
import { TranslationContext } from './translationContext';
import { TranslationProvider } from './TranslationProvider';
import { useT } from './useTranslation';

const Menu = () => {
  const t = useT();
  return <div data-testid="reactive-menu">{t('Settings')}</div>;
};

const GlobalMenu = () => <div data-testid="global-menu">{t('Settings')}</div>;

const LanguageSwitcher = () => {
  const { setLanguageManual } = useContext(TranslationContext);
  return (
    <>
      <button onClick={() => setLanguageManual('en')}>English</button>
      <button onClick={() => setLanguageManual('ru')}>Russian</button>
    </>
  );
};

describe('TranslationProvider', () => {
  beforeEach(() => {
    __resetStickyStateForTesting();
    localStorage.clear();
    localStorage.setItem('GameLanguage', JSON.stringify('ru'));
  });

  afterEach(() => {
    cleanup();
    __resetStickyStateForTesting();
    setGlobalTranslations({});
    setGlobalLanguage('en');
    localStorage.clear();
  });

  it('does not mount the menu before the selected language is loaded', async () => {
    render(
      <TranslationProvider>
        <Menu />
      </TranslationProvider>,
    );

    expect(screen.queryByTestId('reactive-menu')).toBeNull();

    expect(
      (await screen.findByTestId('reactive-menu', undefined, { timeout: 10_000 })).textContent,
    ).toBe('Настройки');
    expect(screen.queryByText('Settings')).toBeNull();
  }, 15_000);

  it('refreshes reactive and global translation consumers when the language changes', async () => {
    render(
      <TranslationProvider>
        <LanguageSwitcher />
        <Menu />
        <UIRefreshWrapper>
          <GlobalMenu />
        </UIRefreshWrapper>
      </TranslationProvider>,
    );

    expect(
      (await screen.findByTestId('reactive-menu', undefined, { timeout: 10_000 })).textContent,
    ).toBe('Настройки');
    expect(screen.getByTestId('global-menu').textContent).toBe('Настройки');

    fireEvent.click(screen.getByText('English'));
    await screen.findAllByText('Settings', undefined, { timeout: 10_000 });
    expect(screen.getByTestId('reactive-menu').textContent).toBe('Settings');
    expect(screen.getByTestId('global-menu').textContent).toBe('Settings');

    fireEvent.click(screen.getByText('Russian'));
    await screen.findAllByText('Настройки', undefined, { timeout: 10_000 });
    expect(screen.getByTestId('reactive-menu').textContent).toBe('Настройки');
    expect(screen.getByTestId('global-menu').textContent).toBe('Настройки');
  }, 20_000);
});
