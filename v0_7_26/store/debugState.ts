import { createAction } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const commitDebugState = createAction<RootState>('debug/commitState');
