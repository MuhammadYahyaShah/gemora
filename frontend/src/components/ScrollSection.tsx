import React, { useEffect, useRef, useState } from 'react';

interface ScrollSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  showSeam?: boolean;
}

export const ScrollSection: React.FC<ScrollSectionProps> = ({
  children,
  className = '',
  id,
  showSeam = true,
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Maps entry from bottom of viewport (0) to ~32% up into viewport (1)
      const start = vh * 0.96;
      const end = vh * 0.32;
      const raw = (start - rect.top) / (start - end);
      const clamped = Math.min(1, Math.max(0, raw));
      // Smooth cubic ease-out curve
      const eased = 1 - Math.pow(1 - clamped, 3);
      setProgress(eased);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const translateY = (1 - progress) * 44;
  const scale = 0.972 + progress * 0.028;
  const opacity = 0.25 + progress * 0.75;

  return (
    <div id={id} ref={sectionRef} className={`relative w-full ${className}`}>
      {/* Animated Architectural Gold Seam Line Between Sections */}
      {showSeam && (
        <div className="pointer-events-none relative h-[1px] w-full overflow-hidden bg-[#E7E1D6]/60 dark:bg-[#2B2926]/60">
          <div
            className="mx-auto h-full bg-gradient-to-r from-transparent via-[#A88B59] to-transparent dark:via-[#D6C3A1]"
            style={{
              width: `${Math.round(progress * 100)}%`,
              opacity: progress > 0.05 ? 0.9 : 0,
            }}
          />
        </div>
      )}

      {/* Smooth Continuous Scroll-Tied Section Entrance */}
      <div
        style={{
          transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          opacity: Number(opacity.toFixed(3)),
          transformOrigin: 'center top',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </div>
    </div>
  );
};
