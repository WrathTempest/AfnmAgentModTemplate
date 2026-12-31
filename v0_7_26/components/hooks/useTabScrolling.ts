import { useRef, useEffect } from 'react';

export const useTabScrolling = () => {
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tabsElement = tabsRef.current;

    if (!tabsElement) return;

    const handleWheel = (event: WheelEvent) => {
      // Find the scrollable container within the Tabs component
      // MUI Tabs uses a div with class 'MuiTabs-scroller' for the scrollable area
      const scrollContainer = tabsElement.querySelector('.MuiTabs-scroller') as HTMLElement;

      if (!scrollContainer) return;

      // Check if horizontal scrolling is needed
      const { scrollWidth, clientWidth, scrollLeft } = scrollContainer;
      const canScrollLeft = scrollLeft > 0;
      const canScrollRight = scrollLeft < scrollWidth - clientWidth;

      // Only prevent default if we can actually scroll in the direction being scrolled
      if ((event.deltaY > 0 && canScrollRight) || (event.deltaY < 0 && canScrollLeft)) {
        event.preventDefault();

        // Scroll horizontally based on vertical wheel movement
        // Multiply by 2 for more responsive scrolling
        const scrollAmount = event.deltaY * 2;
        scrollContainer.scrollLeft += scrollAmount;
      }
    };

    const handleMouseEnter = () => {
      // Add wheel listener when mouse enters the tabs area
      tabsElement.addEventListener('wheel', handleWheel, { passive: false });
    };

    const handleMouseLeave = () => {
      // Remove wheel listener when mouse leaves the tabs area
      tabsElement.removeEventListener('wheel', handleWheel);
    };

    tabsElement.addEventListener('mouseenter', handleMouseEnter);
    tabsElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      tabsElement.removeEventListener('mouseenter', handleMouseEnter);
      tabsElement.removeEventListener('mouseleave', handleMouseLeave);
      tabsElement.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return tabsRef;
};
