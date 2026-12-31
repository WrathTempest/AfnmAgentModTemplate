import { useContext, useEffect, useRef, useState } from 'react';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';
import { useT } from '../../components/contexts/translation/useTranslation';
import './ProgenitorChorus.css';

export function ProgenitorChorus({ url, subtitleUrl }: { url: string; subtitleUrl: string }) {
  const t = useT();
  const { getBgmPosition } = useContext(MusicManagerContext);
  const trackRef = useRef<HTMLTrackElement>(null);
  const [cue, setCue] = useState<VTTCue>();

  useEffect(() => {
    const element = trackRef.current;
    if (!element) return;
    // Chromium loads and parses the subtitle file. The existing Web Audio source owns playback.
    element.track.mode = 'hidden';
    const sync = () => {
      const time = getBgmPosition?.(url);
      const cues = element.track.cues;
      if (time !== undefined && cues) {
        for (let i = 0; i < cues.length; i++) {
          const candidate = cues[i];
          if (candidate.startTime > time) break;
          if (time < candidate.endTime && candidate instanceof VTTCue) {
            setCue(candidate);
            return;
          }
        }
      }
      setCue(undefined);
    };
    sync();
    const timer = window.setInterval(sync, 80);
    return () => window.clearInterval(timer);
  }, [getBgmPosition, url, subtitleUrl]);

  return (
    <>
      <audio hidden>
        <track ref={trackRef} kind="subtitles" srcLang="en" src={subtitleUrl} />
      </audio>
      {cue && (
        <div className="progenitor-chorus" key={cue.startTime}>
          <div className="progenitor-chorus-verse">
            <span aria-hidden="true">♪ </span>
            {t(cue.text)}
          </div>
          <div className="progenitor-chorus-answer" aria-hidden="true">
            ♫
          </div>
        </div>
      )}
    </>
  );
}
