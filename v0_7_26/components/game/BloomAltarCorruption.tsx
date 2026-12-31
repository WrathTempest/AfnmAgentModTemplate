import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import type { Item } from '../../types/item';
import { t } from '../../util/translation';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { RelicAppraisalCanvas } from './RelicAppraisalCanvas';
import {
  APPRAISAL_CHARGE_MS,
  APPRAISAL_HOLD_MS,
  APPRAISAL_FADE_MS,
  appraisalRevealEnd,
} from './relicAppraisalShader';
import './RelicIdentificationBurst.css';

const colours = { charge: '#73bb92', reveal: '#cc83e4' };
const cleansingColours = { charge: '#cc83e4', reveal: '#73bb92' };

export function BloomAltarCorruption({
  before,
  after,
  onComplete,
  cleansing = false,
}: {
  cleansing?: boolean;
  before: Item;
  after: Item;
  onComplete: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const playSfx = usePlaySfx();
  const [startedAt, setStartedAt] = useState<number>();
  const [phase, setPhase] = useState<'charging' | 'revealing' | 'holding' | 'leaving'>('charging');
  const callbacks = useRef({ onComplete, playSfx });
  callbacks.current = { onComplete, playSfx };
  const finished = useRef(false);
  const pairs = useMemo(() => [{ shard: before, drop: after }], [before, after]);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    callbacks.current.onComplete();
  }, []);
  const ready = useCallback(() => setStartedAt(performance.now()), []);
  useKeybinding(2, { Escape: finish, Enter: finish });

  useEffect(() => {
    if (!reducedMotion) return;
    const timer = setTimeout(finish, 0);
    return () => clearTimeout(timer);
  }, [reducedMotion, finish]);

  useEffect(() => {
    if (startedAt === undefined || reducedMotion) return;
    const schedule = (delay: number, action: () => void) =>
      setTimeout(
        () => {
          if (!finished.current) action();
        },
        Math.max(0, startedAt + delay - performance.now()),
      );
    const revealedAt = appraisalRevealEnd(1);
    const timers = [
      schedule(0, () => callbacks.current.playSfx('Destiny')),
      schedule(APPRAISAL_CHARGE_MS, () => {
        setPhase('revealing');
        callbacks.current.playSfx('MasteryUnveil');
      }),
      schedule(revealedAt, () => setPhase('holding')),
      schedule(revealedAt + APPRAISAL_HOLD_MS, () => setPhase('leaving')),
      schedule(revealedAt + APPRAISAL_HOLD_MS + APPRAISAL_FADE_MS, finish),
    ];
    return () => timers.forEach(clearTimeout);
  }, [startedAt, reducedMotion, finish]);

  return createPortal(
    <div
      className={`relic-appraisal${phase === 'leaving' ? ' is-leaving' : ''}`}
      style={{ background: '#000' }}
      role="dialog"
      aria-modal="true"
      aria-label={cleansing ? t('Bloom Cleansing') : t('Bloom Corruption', undefined, 'screen')}
      onClick={finish}
    >
      {!reducedMotion && (
        <RelicAppraisalCanvas
          pairs={pairs}
          colours={cleansing ? cleansingColours : colours}
          startedAt={startedAt}
          onReady={ready}
          onUnavailable={finish}
        />
      )}
      <div className="relic-appraisal-heading" aria-live="polite">
        <h2>{cleansing ? t('Bloom Cleansing') : t('Bloom Corruption', undefined, 'screen')}</h2>
      </div>
    </div>,
    document.body,
  );
}
