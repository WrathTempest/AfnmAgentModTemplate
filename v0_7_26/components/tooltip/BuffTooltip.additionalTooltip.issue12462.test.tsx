// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { altarRuin3 } from '../../data/locations/coreFormation/altarRuin3';
import { blizzardAspect } from '../../data/techniques/cloud/cloud';
import inventoryReducer from '../../store/slices/inventorySlice';
import { flattenTranslations } from '../../../shared/translations/format';
import { loadTranslationFile } from '../../util/translationFiles';
import type { Buff } from '../../types/buff';
import type { Translatable } from '../../types/translatable';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { setGlobalLanguage, setGlobalTranslations, tr } from '../../util/translation';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipContext } from './tooltipContext';

let translations: Record<string, string> = {};
beforeAll(async () => {
  translations = flattenTranslations(await loadTranslationFile('ru'));
}, 15_000);

function renderTooltip(buff: Buff, additionalTooltip?: Translatable) {
  const mainContainer = document.createElement('div');
  const auxContainer = document.createElement('div');
  document.body.append(mainContainer, auxContainer);
  const store = configureStore({ reducer: { inventory: inventoryReducer } });
  render(
    <Provider store={store}>
      <KeyStateContext.Provider value={{ keyDown: {} }}>
        <GameTooltipContext.Provider
          value={{ mainContainer, auxContainer, secondaryContainer: undefined }}
        >
          <BuffTooltip
            buff={buff}
            entity={createDefaultEntity()}
            additionalTooltip={additionalTooltip}
          />
        </GameTooltipContext.Provider>
      </KeyStateContext.Provider>
    </Provider>,
  );
  return { mainContainer, auxContainer };
}

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('altar contextual tooltip translation (issue #12462)', () => {
  it('translates the effects and explanation into separate main tooltip boxes', () => {
    const altar = altarRuin3.buildings?.find((building) => building.kind === 'altar');
    expect(altar).toBeDefined();
    if (!altar) throw new Error('Beast-Filled Ruin altar is missing');
    const explanation = tr(
      'This is a buff carried by the <name>Unformed Core</name> when you compress your core at this altar',
    );
    setGlobalLanguage('ru');
    setGlobalTranslations(translations);

    const { mainContainer, auxContainer } = renderTooltip(altar.buff, explanation);
    const boxes = mainContainer.querySelectorAll(':scope > .MuiPaper-root');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].textContent).toContain('В начале каждого раунда');
    expect(boxes[0].textContent).not.toContain('At the start of each round');
    expect(boxes[0].textContent).not.toContain('Этот бафф');
    expect(boxes[1].textContent).toContain('Этот бафф получает');
    expect(boxes[1].textContent).toContain('Несформированное ядро');
    expect(auxContainer.textContent).not.toContain('Этот бафф');
  });

  it('preserves the existing combined Blizzard translation without an extra box', () => {
    setGlobalLanguage('ru');
    setGlobalTranslations(translations);

    const { mainContainer } = renderTooltip(blizzardAspect);
    expect(mainContainer.querySelectorAll(':scope > .MuiPaper-root')).toHaveLength(1);
    expect(mainContainer.textContent).toContain('В начале каждого раунда');
    expect(mainContainer.textContent).not.toContain('At the start of each round');
    expect(mainContainer.textContent).toContain('Аспект Бури');
  });
});
