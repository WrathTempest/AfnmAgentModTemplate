import { motion, PanInfo } from 'motion/react';
import { GroupedVirtuoso, GroupedVirtuosoHandle, GroupedVirtuosoProps } from 'react-virtuoso';
import { forwardRef, useRef, useState, useEffect, CSSProperties, useCallback } from 'react';

interface GestureGroupedVirtuosoProps<D, C> extends GroupedVirtuosoProps<D, C> {
  // Styling
  height?: string | number;
  width?: string | number;
  className?: string;
  style?: CSSProperties;

  // Gesture props
  direction?: 'x' | 'y' | boolean;
  dragElasticValue?: number;
  controllerRegion?: string;
  controllerAxis?: 'vertical';
  controllerContainHorizontal?: boolean;
}

const GestureGroupedVirtuoso = forwardRef<
  GroupedVirtuosoHandle,
  GestureGroupedVirtuosoProps<unknown, unknown>
>(
  (
    {
      height = '100%',
      width = '100%',
      className = '',
      style = {},
      direction = 'y',
      dragElasticValue: _dragElasticValue = 0.1,
      controllerRegion = 'virtual-list',
      controllerAxis,
      controllerContainHorizontal = true,
      ...props
    },
    virtuosoRef,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollerRef = useRef<HTMLDivElement>(null);
    const [scrollParent, setScrollParent] = useState<HTMLDivElement | undefined>(undefined);
    const lastScrollY = useRef(0);
    const isDragging = useRef(false);

    // Set scroll parent once the component mounts and ref is available
    useEffect(() => {
      if (scrollerRef.current) {
        setScrollParent(scrollerRef.current);

        // Add passive event listeners for better scroll performance
        const scroller = scrollerRef.current;
        const passiveOptions = { passive: true };

        const preventNonPassive = (_e: Event) => {
          // This allows the browser to optimize scroll events
        };

        scroller.addEventListener('scroll', preventNonPassive, passiveOptions);
        scroller.addEventListener('touchstart', preventNonPassive, passiveOptions);
        scroller.addEventListener('touchmove', preventNonPassive, passiveOptions);

        return () => {
          scroller.removeEventListener('scroll', preventNonPassive);
          scroller.removeEventListener('touchstart', preventNonPassive);
          scroller.removeEventListener('touchmove', preventNonPassive);
        };
      }
    }, []);

    // Handle drag start
    const handleDragStart = useCallback(
      (_event: MouseEvent | TouchEvent | PointerEvent, _info: PanInfo) => {
        if (scrollerRef.current) {
          // Save the current scroll position when drag starts
          lastScrollY.current = scrollerRef.current.scrollTop;
          isDragging.current = true;
        }
      },
      [],
    );

    // Handle drag movement
    const handleDrag = useCallback(
      (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (scrollerRef.current && isDragging.current) {
          // Calculate new scroll position by taking the initial position and subtracting the drag delta
          // (negative because dragging down should scroll up)
          const newScrollY = lastScrollY.current - info.offset.y;

          // Apply the new scroll position
          scrollerRef.current.scrollTop = newScrollY;
        }
      },
      [],
    );

    // Handle drag end
    const handleDragEnd = useCallback(
      (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        isDragging.current = false;

        // Apply momentum scrolling based on velocity
        if (scrollerRef.current && Math.abs(info.velocity.y) > 200) {
          const momentumDistance =
            Math.sign(-info.velocity.y) * Math.min(Math.abs(info.velocity.y) * 0.5, 1000);
          const currentScroll = scrollerRef.current.scrollTop;
          const targetScroll = currentScroll + momentumDistance;

          // Animate to the target position
          const startTime = performance.now();
          const duration = 500; // ms

          const animateScroll = (time: number) => {
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Use easeOutQuad for natural deceleration
            const easeProgress = 1 - (1 - progress) * (1 - progress);

            if (scrollerRef.current) {
              scrollerRef.current.scrollTop =
                currentScroll + (targetScroll - currentScroll) * easeProgress;
            }

            if (progress < 1) {
              requestAnimationFrame(animateScroll);
            }
          };

          requestAnimationFrame(animateScroll);
        }
      },
      [],
    );

    // Determine touch action based on scroll direction
    const touchAction = direction === 'y' ? 'pan-y' : direction === 'x' ? 'pan-x' : 'none';
    return (
      <div
        ref={containerRef}
        className={`${className} virtuoso-container`}
        style={{
          overflow: 'hidden',
          width,
          height,
          position: 'relative',
          ...style,
        }}
      >
        <motion.div
          data-controller-grid={controllerContainHorizontal ? '' : undefined}
          data-controller-region={controllerRegion}
          data-controller-axis={controllerAxis}
          ref={scrollerRef}
          drag={direction}
          dragConstraints={containerRef}
          dragElastic={0}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          style={{
            height: '100%',
            width: '100%',
            overflow: 'auto',
            touchAction,
            overscrollBehavior: 'contain',
            // DOM Performance optimizations
            willChange: 'scroll-position',
            backfaceVisibility: 'hidden',
            perspective: 1000,
            transform: 'translateZ(0)', // Force GPU acceleration            WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
          }}
        >
          <GroupedVirtuoso
            {...props}
            ref={virtuosoRef}
            customScrollParent={scrollParent}
            style={{
              height: '100%',
              // Additional performance optimizations
              containIntrinsicSize: '1px 1000px', // Improve layout performance
              isolation: 'isolate',
              willChange: 'scroll-position',
              backfaceVisibility: 'hidden',
              transform: 'translateZ(0)',
            }}
            overscan={20}
            increaseViewportBy={100}
          />
        </motion.div>
      </div>
    );
  },
);

// Add display name for better debugging in React DevTools
GestureGroupedVirtuoso.displayName = 'GestureGroupedVirtuoso';

export default GestureGroupedVirtuoso;
