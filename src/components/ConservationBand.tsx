import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SOCIETY_MILESTONES } from '../data/exhibitionData';

const RIBBON_ITEMS = [
  'Observe',
  'Conserve',
  'Promote',
  'Urpad Beel Wetlands',
  'Goalpara, Assam',
  'Wild Asian Elephants',
  'Observe',
  'Conserve',
  'Promote',
  'Urpad Beel Wetlands',
  'Goalpara, Assam',
  'Wild Asian Elephants',
  'Observe',
  'Conserve',
  'Promote',
  'Goalpara Photographic Society',
];

export default function ConservationBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [counts, setCounts] = useState<number[]>(SOCIETY_MILESTONES.map((m) => m.value));
  const hasAnimated = useRef(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const ribbonX = useTransform(scrollYProgress, [0, 1], ['2%', '-18%']);
  const glowY = useTransform(scrollYProgress, [0, 1], [-65, 65]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        const duration = 1250;
        const start = performance.now();

        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCounts(
            SOCIETY_MILESTONES.map((milestone) => {
              if (milestone.value >= 2000) {
                return Math.round(2000 + (milestone.value - 2000) * eased);
              }
              return Math.max(1, Math.round(milestone.value * eased));
            })
          );
          if (progress < 1) {
            window.requestAnimationFrame(step);
          }
        };

        window.requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="conservation-heading"
      className="relative overflow-hidden bg-[var(--surface-deep)] border-y border-[var(--border)]"
    >
      {/* Scroll-Driven Kinetic Editorial Ribbon */}
      <div
        aria-hidden="true"
        className="border-b border-[var(--border)] py-3.5 overflow-hidden select-none"
      >
        <motion.div
          style={{ x: ribbonX }}
          className="flex items-center gap-6 sm:gap-8 whitespace-nowrap text-xs sm:text-sm font-medium text-[var(--muted)] will-change-transform"
        >
          {RIBBON_ITEMS.map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6 sm:gap-8">
              <span className={idx % 3 === 0 ? 'text-[var(--accent)] font-semibold' : ''}>
                {item}
              </span>
              <span className="opacity-30">/</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Subtle Parallax Atmospheric Glow */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY }}
        className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-[420px] sm:w-[520px] h-[420px] sm:h-[520px] rounded-full bg-[var(--accent)]/10 blur-3xl will-change-transform"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 py-20 sm:py-28 lg:py-36">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <h2
            id="conservation-heading"
            className="font-display headline-balance text-[clamp(2.2rem,6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.02em] text-[var(--fg)] mb-5 sm:mb-6"
          >
            A photograph can make people care before something is gone.
          </h2>
          <p className="text-[var(--muted)] text-base sm:text-xl leading-relaxed max-w-[56ch]">
            Every edition of DAMOL supports local wildlife conservation, freshwater wetland
            restoration across Goalpara’s beels, and calmer coexistence between village communities
            and wild Asian elephants.
          </p>
        </motion.div>

        {/* Four Oversized Tabular Society Milestones */}
        <div className="mt-12 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-10">
          {SOCIETY_MILESTONES.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="pt-5 sm:pt-6 border-t-2 border-[var(--border-strong)]"
            >
              <div className="font-display text-[clamp(2.6rem,7.5vw,5.4rem)] font-bold text-[var(--accent)] tabular-nums leading-none mb-2.5 sm:mb-3">
                {counts[idx]}
                {item.suffix}
              </div>
              <div className="text-sm sm:text-base font-bold text-[var(--fg)] mb-1">
                {item.label}
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {item.context}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
