import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { useStickyState } from '../hooks/useStickyState';
import { VolumeManagerContext, VolumeManagerContextProps } from './AudioManagerContext';
import MusicManager from './MusicManager';
import SfxManager from './SfxManager';

export const AudioManager: React.FC<PropsWithChildren> = (props) => {
  const [masterVolume, setMasterVolume] = useStickyState<number>(1, 'masterVolume');
  const [bgmVolume, setBgmVolume] = useStickyState<number>(0.3, 'bgmVolume');
  const [ambienceVolume, setAmbienceVolume] = useStickyState<number>(1, 'ambienceVolume');
  const [fxVolume, setFxVolume] = useStickyState<number>(1, 'fxVolume');
  const [muteWhenUnfocused, setMuteWhenUnfocused] = useStickyState<boolean>(
    false,
    'muteWhenUnfocused',
  );
  const [muteItemSounds, setMuteItemSounds] = useStickyState<boolean>(
    false,
    'muteItemSounds',
  );

  const [focusVolume, setFocusVolume] = useState<number>(1);
  const [musicDucked, setMusicDucked] = useState<boolean>(false);

  useEffect(() => {
    const onFocus = () => setFocusVolume(1);
    const onBlur = () => setFocusVolume(muteWhenUnfocused ? 0 : 1);

    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
    };
  }, [muteWhenUnfocused]);

  const contextValue = useMemo<VolumeManagerContextProps>(
    () => ({
      masterVolume,
      setMasterVolume,
      bgmVolume,
      setBgmVolume,
      ambienceVolume,
      setAmbienceVolume,
      fxVolume,
      setFxVolume,
      muteWhenUnfocused,
      setMuteWhenUnfocused,
      muteItemSounds,
      setMuteItemSounds,
      musicDucked,
      setMusicDucked,
    }),
    [
      masterVolume,
      bgmVolume,
      ambienceVolume,
      fxVolume,
      muteWhenUnfocused,
      muteItemSounds,
      musicDucked,
    ],
  );

  return (
    <VolumeManagerContext.Provider value={contextValue}>
      <MusicManager
        bgmVolume={bgmVolume * masterVolume * focusVolume * (musicDucked ? 0 : 1)}
        ambienceVolume={ambienceVolume * masterVolume * focusVolume}
      >
        <SfxManager fxVolume={fxVolume * masterVolume * focusVolume}>{props.children}</SfxManager>
      </MusicManager>
    </VolumeManagerContext.Provider>
  );
};
