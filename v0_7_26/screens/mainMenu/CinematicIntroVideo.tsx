import React, {
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import cinematicPoster from '../../assets/video/CinematicTrailer-poster.webp';
import cinematicSubtitles from '../../assets/video/CinematicTrailer.en.vtt?raw';
import { observeVideoDiagnostics } from '../../util/videoDiagnostics';
import { createCinematicPlayback, type CinematicPlayback } from './cinematicVideoPlayback';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { useTranslation } from '../../components/contexts/translation/useTranslation';

interface CinematicIntroVideoProps {
  active: boolean;
  onComplete: () => void;
}

const SKIP_ARM_MS = 3000;

export interface CinematicIntroVideoHandle {
  play: () => void;
}

const rootStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 20000,
  background: '#000',
  overflow: 'hidden',
  cursor: 'pointer',
};

const videoStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  background: '#000',
};

const localizeVtt = (source: string, translate: (english: string) => string): string => {
  const blocks = source
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split(/\n\s*\n/);

  return blocks
    .map((block) => {
      const lines = block.split('\n');
      const timingIndex = lines.findIndex((line) => line.includes('-->'));
      if (timingIndex === -1) {
        return block;
      }

      const english = lines
        .slice(timingIndex + 1)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .trim();

      if (!english) {
        return block;
      }

      return [...lines.slice(0, timingIndex + 1), translate(english)].join('\n');
    })
    .join('\n\n');
};

/**
 * The opening cinematic stays mounted while the main menu is visible so the
 * browser can select and preload a supported codec before New Game is clicked.
 * After startup, Chromium owns playback without polling or catch-up seeking.
 */
export const CinematicIntroVideo = React.forwardRef<
  CinematicIntroVideoHandle,
  CinematicIntroVideoProps
>(({ active, onComplete }, ref) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playbackRef = useRef<CinematicPlayback | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  const skipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [skipArmed, setSkipArmed] = useState(false);
  const [subtitleUrl, setSubtitleUrl] = useState<string | null>(null);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    playbackRef.current?.stop();
    if (skipTimerRef.current) {
      clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const stopDiagnostics = observeVideoDiagnostics(video);
    const playback = createCinematicPlayback(video, complete);
    playbackRef.current = playback;
    return () => {
      playback.dispose();
      playbackRef.current = null;
      stopDiagnostics();
    };
  }, [complete]);
  const { masterVolume, setMusicDucked } = useContext(VolumeManagerContext);
  const { language, t, translationVersion } = useTranslation();
  const localizedSubtitles = useMemo(
    () => localizeVtt(cinematicSubtitles, t),
    [t, translationVersion],
  );

  useEffect(() => {
    const url = URL.createObjectURL(new Blob([localizedSubtitles], { type: 'text/vtt' }));
    setSubtitleUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [localizedSubtitles]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = masterVolume;
    }
  }, [masterVolume]);

  useEffect(() => {
    if (!active) {
      completedRef.current = false;
      return;
    }
    completedRef.current = false;
    setMusicDucked(true);
    return () => setMusicDucked(false);
  }, [active, setMusicDucked]);

  useEffect(
    () => () => {
      if (skipTimerRef.current) {
        clearTimeout(skipTimerRef.current);
      }
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        completedRef.current = false;
        playbackRef.current?.play();
      },
    }),
    [],
  );

  const handleClick = () => {
    if (skipArmed) {
      complete();
      return;
    }

    setSkipArmed(true);
    if (skipTimerRef.current) {
      clearTimeout(skipTimerRef.current);
    }
    skipTimerRef.current = setTimeout(() => {
      skipTimerRef.current = null;
      setSkipArmed(false);
    }, SKIP_ARM_MS);
  };

  return (
    <div
      aria-hidden={!active}
      data-active={active}
      data-controller-modal={active ? 'cinematic' : undefined}
      role="button"
      tabIndex={active ? 0 : -1}
      aria-label={skipArmed ? t('Skip video') : t('Continue')}
      onClick={handleClick}
      style={{
        ...rootStyle,
        visibility: active ? 'visible' : 'hidden',
        pointerEvents: active ? 'auto' : 'none',
      }}
    >
      <style>{`
        .cinematic-intro-video::cue {
          color: #fff;
          background: rgba(0, 0, 0, 0.62);
          font-family: normalFont, serif;
          font-size: clamp(28px, 3.2vw, 56px);
          font-weight: 600;
          line-height: 1.3;
          text-shadow: 0 2px 4px #000, 0 0 12px #000;
        }
      `}</style>
      <video
        ref={videoRef}
        aria-label="Opening cinematic"
        className="cinematic-intro-video"
        poster={cinematicPoster}
        preload="auto"
        playsInline
        disablePictureInPicture
        controls={false}
        onEnded={complete}
        style={videoStyle}
      >
        {subtitleUrl && (
          <track
            key={subtitleUrl}
            src={subtitleUrl}
            kind="subtitles"
            srcLang={language}
            label="Subtitles"
            default
            onLoad={(event) => {
              event.currentTarget.track.mode = 'showing';
            }}
          />
        )}
      </video>
      <div
        style={{
          position: 'absolute',
          right: 36,
          bottom: 28,
          color: '#fff',
          fontFamily: 'normalFont, serif',
          fontSize: '110%',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          opacity: skipArmed ? 1 : 0,
          transition: 'opacity 0.6s ease-in-out',
          pointerEvents: 'none',
        }}
      >
        {t('Click again to skip')}
      </div>
    </div>
  );
});

CinematicIntroVideo.displayName = 'CinematicIntroVideo';
