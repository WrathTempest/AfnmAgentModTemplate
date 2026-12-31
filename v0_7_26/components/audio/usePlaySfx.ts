import { useCallback, useContext } from 'react';
import { soundEffectMap } from '../../data/audio/soundEffects';
import { SoundEffectName } from '../../types/audio';
import { SfxManagerContext } from './AudioManagerContext';

const lastVariant = new Map<SoundEffectName, number>();

export const usePlaySfx = () => {
  const audioManager = useContext(SfxManagerContext);

  /**
   * `volumeScale` multiplies the effect's authored volume for this one call, for a sound that
   * belongs further back in the mix than usual: the same blow heard from the stands rather than
   * from inside the fight. The catalogue entry stays the reference level everywhere else.
   */
  const playSfx = useCallback(
    (sfx: SoundEffectName, delay?: number, volumeScale?: number) => {
      const sfxDesc = soundEffectMap[sfx];
      const volume = sfxDesc.volume * (volumeScale ?? 1);
      const variants = sfxDesc.variants;
      let file = sfxDesc.file;
      if (variants?.length) {
        let index = Math.floor(Math.random() * variants.length);
        if (variants.length > 1 && lastVariant.get(sfx) === index)
          index = (index + 1 + Math.floor(Math.random() * (variants.length - 1))) % variants.length;
        file = variants[index] ?? file;
        lastVariant.set(sfx, index);
      }
      if (delay) {
        setTimeout(() => {
          audioManager.playSfx(file, sfxDesc.randomiseRate, volume, sfxDesc.playback);
        }, delay);
      } else {
        audioManager.playSfx(file, sfxDesc.randomiseRate, volume, sfxDesc.playback);
      }
    },
    [audioManager.playSfx],
  );

  return playSfx;
};

export type playSfxFn = ReturnType<typeof usePlaySfx>;
