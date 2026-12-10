import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] bg-gold origin-left z-50 pointer-events-none"
    />
  );
};

interface EditorialMarqueeProps {
  items: string[];
}

export const EditorialMarquee: React.FC<EditorialMarqueeProps> = ({ items }) => {
  const doubled = [...items, ...items];

  return (
    <div
      className="g5-marquee-wrap overflow-hidden border-b border-subtle bg-surface py-4 select-none"
      aria-label="Creative capabilities ticker"
    >
      <div className="g5-marquee-track">
        {doubled.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center shrink-0">
            <span className="px-6 text-xs sm:text-sm font-medium tracking-wide text-ink whitespace-nowrap">
              {item}
            </span>
            <span className="text-accent-text text-xs font-mono" aria-hidden="true">
              /
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface AnimatedFocusWordProps {
  words: string[];
  intervalMs?: number;
}

export const AnimatedFocusWord: React.FC<AnimatedFocusWordProps> = ({
  words,
  intervalMs = 2800,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [words.length, intervalMs]);

  return (
    <span className="inline-flex relative overflow-hidden align-bottom min-w-[7ch]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block text-accent-text"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`g5-spotlight-card ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
}

export const ParallaxFrame: React.FC<ParallaxFrameProps> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-3%', '3%']);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};
