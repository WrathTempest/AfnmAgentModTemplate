import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useScreenShake } from './useScreenShake';

const IDENTITY = 'translate3d(0, 0, 0)';

/** Keep frame-by-frame shake state outside the combat screen's render tree. */
export function CombatShake({
  trigger,
  config,
  children,
}: {
  trigger: boolean;
  config: Parameters<typeof useScreenShake>[1];
  children: ReactNode;
}) {
  const { transform } = useScreenShake(trigger, config);
  const element = useRef<HTMLDivElement>(null);
  const active = useRef<{ animation: Animation; effect: KeyframeEffect } | undefined>(undefined);
  const settling = useRef<Animation | undefined>(undefined);
  const previous = useRef(IDENTITY);
  useLayoutEffect(() => {
    const node = element.current;
    if (!node) return;
    if (!node.animate || typeof KeyframeEffect === 'undefined') {
      node.style.transform = transform;
      return;
    }
    if (transform === IDENTITY) {
      active.current?.animation.cancel();
      active.current = undefined;
      settling.current?.cancel();
      settling.current =
        previous.current !== IDENTITY
          ? node.animate([{ transform: previous.current }, { transform: IDENTITY }], {
              duration: 100,
              easing: 'ease-out',
            })
          : undefined;
    } else {
      settling.current?.cancel();
      settling.current = undefined;
      if (active.current) active.current.effect.setKeyframes([{ transform }]);
      else {
        const animation = node.animate([{ transform }], { duration: 1, fill: 'both' });
        if (animation.effect instanceof KeyframeEffect)
          active.current = { animation, effect: animation.effect };
        else {
          animation.cancel();
          node.style.transform = transform;
        }
      }
    }
    previous.current = transform;
  }, [transform]);
  useLayoutEffect(
    () => () => {
      active.current?.animation.cancel();
      settling.current?.cancel();
    },
    [],
  );
  return (
    <div
      ref={element}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        transformOrigin: 'center center',
        transition: transform === IDENTITY ? 'transform 0.1s ease-out' : 'none',
        transform: IDENTITY,
      }}
    >
      {children}
    </div>
  );
}
