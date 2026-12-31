/** Run variable keyframe offsets without inserting data-dependent stylesheet rules. */
export function inlineKeyframeAnimation(
  frames: Record<string, Keyframe>,
  options: KeyframeAnimationOptions,
): (element: HTMLElement | null) => (() => void) | undefined {
  const keyframes = Object.entries(frames)
    .flatMap(([percentages, frame]) =>
      percentages.split(',').map((percentage) => {
        const { animationTimingFunction, ...properties } = frame;
        return {
          ...properties,
          ...(typeof animationTimingFunction === 'string'
            ? { easing: animationTimingFunction }
            : {}),
          offset: Number.parseFloat(percentage) / 100,
        };
      }),
    )
    .sort((a, b) => a.offset - b.offset);

  return (element) => {
    if (!element) return;
    const animation = element.animate(keyframes, options);
    return () => animation.cancel();
  };
}
