import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import type { CancelSound } from '../../types/combatAudio';
import opening from '../../assets/soundEffect/cultivation/meridian-opening.ogg';
import forging from '../../assets/soundEffect/cultivation/body-forging.ogg';
import awakening from '../../assets/soundEffect/cultivation/awakening.ogg';

const recordings = { opening, forging, awakening };
const files = Object.values(recordings);

/** One predecoded recording per animation keeps its buildup, release and decay on one clock. */
export function useCultivationAudio() {
  const { prepareSfx, retainSfx, playSfx } = useContext(SfxManagerContext);
  const [ready, setReady] = useState(!prepareSfx);
  const active = useRef<CancelSound | void>(undefined);
  useEffect(() => {
    let disposed = false;
    const release = retainSfx?.(files);
    void (prepareSfx?.(files) ?? Promise.resolve())
      .catch((error: unknown) => console.warn('Cultivation audio preparation failed', error))
      .then(() => {
        if (!disposed) setReady(true);
      });
    return () => {
      disposed = true;
      active.current?.();
      release?.();
    };
  }, [prepareSfx, retainSfx]);

  const play = useCallback(
    (cue: keyof typeof recordings) => {
      active.current?.();
      // No pitch randomisation: the authored release must stay on the visual flash.
      active.current = playSfx(recordings[cue], false, 1);
    },
    [playSfx],
  );
  return { ready, play };
}
