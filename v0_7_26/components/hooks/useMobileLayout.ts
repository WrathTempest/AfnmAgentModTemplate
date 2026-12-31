import { useState, useEffect } from 'react';

export function useMobileLayout(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    return window.innerHeight > window.innerWidth;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerHeight > window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return isMobile;
}
