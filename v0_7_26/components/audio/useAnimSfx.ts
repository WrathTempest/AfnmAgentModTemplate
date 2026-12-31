import { useEffect } from 'react';
import { playSfxFn } from './usePlaySfx';
import { SoundEffectName } from '../../types/audio';

export const useAnimSfx = (
  sfx: SoundEffectName,
  shouldPlay: boolean,
  playSfx: playSfxFn,
  delay?: number,
) => {
  useEffect(() => {
    if (shouldPlay) {
      playSfx(sfx, delay);
    }
  }, [shouldPlay]);
};
