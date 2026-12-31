import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react';

interface AnimatedBarFillProps extends ComponentPropsWithoutRef<'div'> {
  percentage: number;
  duration?: number;
  easing?: string;
  left?: boolean;
}

/** Animate the composited fill, leaving layout and React idle between value changes. */
export function AnimatedBarFill({
  percentage: rawPercentage,
  duration = 300,
  easing = 'ease-out',
  left = true,
  style,
  ...props
}: AnimatedBarFillProps) {
  const percentage = Math.max(0, rawPercentage);
  const basis = percentage || 100;
  const element = useRef<HTMLDivElement>(null);
  const previous = useRef<{
    from: number;
    to: number;
    animation?: Animation;
  }>({ from: percentage, to: percentage });

  useLayoutEffect(() => {
    const node = element.current;
    const prior = previous.current;
    if (!node || prior.to === percentage) return;
    // The browser exposes eased progress without a synchronous style/layout read.
    // Preserve the visible fill when a second hit interrupts the first animation.
    const progress = prior.animation
      ? (prior.animation.effect?.getComputedTiming().progress ??
        (prior.animation.playState === 'finished' ? 1 : 0))
      : 1;
    const from = prior.from + (prior.to - prior.from) * progress;
    prior.animation?.cancel();
    const animation = node.animate?.(
      [{ transform: `scaleX(${from / basis})` }, { transform: `scaleX(${percentage / basis})` }],
      { duration, easing, fill: 'both' },
    );
    const next = { from, to: percentage, animation };
    previous.current = next;
    if (animation) {
      node.style.willChange = 'transform';
      animation.onfinish = () => {
        if (previous.current !== next) return;
        // The settled CSS transform is already correct. Release the animation
        // and its compositing hint instead of retaining a filled effect forever.
        previous.current = { from: percentage, to: percentage };
        animation.cancel();
        node.style.willChange = '';
      };
    }
  }, [percentage, basis, duration, easing]);

  useLayoutEffect(() => () => previous.current.animation?.cancel(), []);

  return (
    <div
      {...props}
      ref={element}
      style={{
        ...style,
        // Size artwork at its settled width, preserving its gradient and texture.
        width: `${basis}%`,
        // Scaling a narrow fill back up to its previous width also scales its
        // borders. Keep those borders inside the fill width so they cannot
        // expand far beyond the health bar during a large hit.
        boxSizing: 'border-box',
        transform: `scaleX(${percentage / basis})`,
        transformOrigin: left ? 'left center' : 'right center',
      }}
    />
  );
}
