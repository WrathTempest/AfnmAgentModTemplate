import { getEffectivePhysicalStats } from '../../../util/getEffectivePhysicalStats';
import { Box, Modal } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { useCultivationAudio } from '../useCultivationAudio';
import { useKeybinding } from '../../../components/hooks/keybinding/useKeybinding';
import type { PhysicalStatistic } from '../../../types/stat';
import { getForgedStatName } from '../../../util/getForgedStatName';
import { t } from '../../../util/translation';
import { forgingArtworkBounds, forgingImages } from './bodyForgingLayout';
import { ForgeRevealShader } from './ForgeRevealShader';
import './forgeReveal.css';

interface Props {
  stat: PhysicalStatistic;
  animate: boolean;
  onCommit: () => void;
  onComplete: () => void;
}

/** Commit while the screen is still dark, just before the finished body is revealed. */
export const ForgeReveal = ({ stat, animate, onCommit, onComplete }: Props) => {
  const statValue = useSelector(
    (state: RootState) =>
      getEffectivePhysicalStats(state.player.player.physicalStats, state.breakthrough)[stat],
  );
  const forgedName = getForgedStatName(stat, statValue);
  const { ready: audioReady, play: playAudio } = useCultivationAudio();
  const [started, setStarted] = useState(!animate);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;
  useKeybinding(1000, { Escape: () => {}, Enter: () => {}, ' ': () => {} });

  useEffect(() => {
    if (!started || !audioReady) return;
    playAudio(animate ? 'forging' : 'awakening');
    const timers: number[] = [];
    timers.push(window.setTimeout(() => commitRef.current(), animate ? 3500 : 1400));
    timers.push(window.setTimeout(() => completeRef.current(), animate ? 4600 : 1800));
    return () => timers.forEach(window.clearTimeout);
  }, [animate, started, audioReady, playAudio]);

  const [imageWidth, imageHeight, x, y, width, height] = forgingArtworkBounds[stat];
  const scale = 88 / Math.max(width, height);
  return (
    <Modal open hideBackdrop sx={{ zIndex: (theme) => theme.zIndex.modal + 100 }}>
      <Box
        role="status"
        aria-label={t(forgedName)}
        aria-live="polite"
        tabIndex={-1}
        data-forge-reveal={stat}
        className={`forge-reveal${started ? ' forge-reveal--ready' : ''}`}
      >
        <div className="forge-reveal__fallback" aria-hidden>
          <div className="forge-reveal__title">{t(forgedName)}</div>
          <div className="forge-reveal__center">
            <img
              src={forgingImages[stat]}
              alt=""
              className="forge-reveal__artwork"
              style={{
                width: `${imageWidth * scale}%`,
                height: `${imageHeight * scale}%`,
                left: `${50 - (x + width / 2) * scale}%`,
                top: `${50 - (y + height / 2) * scale}%`,
              }}
            />
          </div>
        </div>
        {animate && audioReady && (
          <ForgeRevealShader
            stat={stat}
            forgedName={forgedName}
            onStarted={() => setStarted(true)}
          />
        )}
      </Box>
    </Modal>
  );
};
