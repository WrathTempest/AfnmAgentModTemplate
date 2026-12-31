// @vitest-environment jsdom
import React, { type PropsWithChildren } from 'react';
import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ReduxActionLogContext } from '../components/contexts/redux/ReduxActionLogContext';
import { createNamedSectDisciple } from '../screens/challengeBoard/sectSparringDisciple';
import type { DiagnosticValue } from '../util/gameActionDiagnostics';
import { store, useSaveReducer } from './index';
import { cleanupCombat, initCombat } from './slices/combatSlice';

it('keeps crash context after a rematch without holding on to the combatants', () => {
  const logRef = { current: new Array<DiagnosticValue>() };
  const wrapper = ({ children }: PropsWithChildren) => (
    <ReduxActionLogContext.Provider value={{ logRef }}>{children}</ReduxActionLogContext.Provider>
  );
  const { result } = renderHook(() => useSaveReducer(undefined), { wrapper });
  for (const name of ['First challenger', 'Second challenger']) {
    const enemies = [createNamedSectDisciple(name)];
    result.current.store.dispatch(
      initCombat({ ...store.getState().combat, enemies, isSpar: true }),
    );
    result.current.store.dispatch(cleanupCombat());
  }
  expect(logRef.current.filter((_, i) => i % 2 === 0)).toEqual([
    { type: 'combat/initCombat', payload: { enemies: '[Array(1)]', isSpar: true } },
    { type: 'combat/initCombat', payload: { enemies: '[Array(1)]', isSpar: true } },
  ]);
});
