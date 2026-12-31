import React from 'react';
import type { ScreenEffectType } from '../../types/ScreenEffectType';

export interface BackgroundContextProps {
  currentBackground: React.MutableRefObject<string>;
  // Optional notifier so a persistent root-level background can always paint the
  // last rendered image (and its screen effect), ensuring the game never shows a
  // black void or drops the ambient effect between screens. When this is provided
  // the per-screen BackgroundImage registers here instead of rendering its own
  // visual, so the root owns a single background that survives screen swaps.
  setBackground?: (image: string, screenEffect?: ScreenEffectType) => void;
}

export const BackgroundContext = React.createContext<BackgroundContextProps>(
  {} as BackgroundContextProps,
);
