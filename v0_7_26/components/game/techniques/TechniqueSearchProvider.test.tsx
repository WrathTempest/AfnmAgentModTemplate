// @vitest-environment jsdom
import { useContext, type PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { rootReducer } from '../../../store';
import { techniqueMap } from '../../../data/techniques/techniques';
import { TechniqueSearchProvider } from './TechniqueSearchProvider';
import { TechniqueSearchContext } from './TechniqueSearchIndex';

it('prepares searchable tooltip text for the complete technique catalogue', () => {
  vi.useFakeTimers();
  try {
    const store = configureStore({ reducer: rootReducer });
    const wrapper = ({ children }: PropsWithChildren) => (
      <Provider store={store}>
        <TechniqueSearchProvider>{children}</TechniqueSearchProvider>
      </Provider>
    );
    const { result } = renderHook(() => useContext(TechniqueSearchContext), { wrapper });
    act(() => vi.runAllTimers());
    const missing = Object.keys(techniqueMap).filter(
      (name) => !result.current?.get({ name }, false),
    );
    expect(missing).toEqual([]);
  } finally {
    vi.useRealTimers();
  }
}, 60000);
