import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'motion/react';
import { Maximize2 } from 'lucide-react';
import {
  EXHIBITION_PLATES,
  MOTTO_PILLARS,
  type ExhibitionPlate,
} from '../data/exhibitionData';

interface MottoSectionProps {
  onInspectPlate: (plate: ExhibitionPlate) => void;
}

const PILLAR_PLATE_IDS = ['morning-ferry', 'elephant-crossing', 'hornbill-flight'] as const;

export default function MottoSection({ onInspectPlate }: MottoSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const barScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isDesktop) return;
    const nextIndex = Math.min(2, Math.max(0, Math.floor(latest * 2.999)));
    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  });

  const activePlate =
    EXHIBITION_PLATES.find((p) => p.id === PILLAR_PLATE_IDS[activeIndex]) ?? EXHIBITION_PLATES[0];

  const jumpToPillar = (index: number) => {
    setActiveIndex(index);
    const el = containerRef.current;
    if (!el || !isDesktop) return;

    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = index === 0 ? 0.05 : index === 1 ? 0.5 : 0.93;
    window.scrollTo({
      top: top + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={containerRef}
      id="motto"
      aria-label="Our motto: Observe, Conserve, Promote"
      className="relative lg:h-[300vh] border-b border-[var(--border)]"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-[100svh] flex items-center py-16 sm:py-24 lg:py-20">
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Cinema Typography Stage: Observe / Conserve / Promote */}
            <div className="lg:col-span-7">
              <p className="text-[var(--muted)] text-sm sm:text-lg max-w-[50ch] mb-5 sm:mb-7">
                Goalpara Photographic Society formed in September 2019 around three words.
              </p>

              <div className="flex flex-col gap-1.5 sm:gap-2.5" role="tablist" aria-label="Society motto">
                {MOTTO_PILLARS.map((pillar, idx) => {
                  const isActive = activeIndex === idx;
                  const inactiveOpacity = isDesktop ? 0.18 : 0.48;

                  return (
                    <button
                      key={pillar.index}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToPillar(idx)}
                      className="text-left group cursor-pointer focus-visible:outline-none py-1.5"
                    >
                      <motion.div
                        animate={{
                          opacity: isActive ? 1 : inactiveOpacity,
                          scale: isActive ? 1 : 0.97,
                        }}
                        whileHover={{ opacity: isActive ? 1 : 0.7 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="origin-left"
                      >
                        <div className="flex items-baseline gap-3 sm:gap-4">
                          <span
                            className={`font-mono text-xs sm:text-sm tabular-nums transition-colors duration-300 ${
                              isActive ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
                            }`}
                          >
                            {pillar.index}
                          </span>
                          <h2
                            className={`font-display text-[clamp(2.25rem,7.2vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.025em] transition-colors duration-300 ${
                              isActive ? 'text-[var(--accent)]' : 'text-[var(--fg)]'
                            }`}
                          >
                            {pillar.title}
                          </h2>
                        </div>

                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.div
                              key={`${pillar.index}-copy`}
                              initial={{ opacity: 0, height: 0, y: 8 }}
                              animate={{ opacity: 1, height: 'auto', y: 0 }}
                              exit={{ opacity: 0, height: 0, y: -6 }}
                              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <p className="pt-2.5 sm:pl-9 text-base sm:text-lg font-medium text-[var(--fg)] max-w-[46ch] leading-relaxed">
                                {pillar.summary}
                              </p>
                              <p className="pt-1.5 pb-2 sm:pl-9 text-sm sm:text-base text-[var(--muted)] max-w-[48ch] leading-relaxed">
                                {pillar.detail}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Synchronized Live Darkroom Plate Preview */}
            <div className="lg:col-span-5">
              <div className="relative max-w-[460px] mx-auto lg:max-w-none">
                <button
                  type="button"
                  onClick={() => onInspectPlate(activePlate)}
                  className="group relative block w-full text-left cursor-pointer focus-visible:outline-none"
                  aria-label={`Inspect ${activePlate.title}`}
                >
                  <div className="relative p-2.5 sm:p-3.5 bg-[var(--mat-bg)] border border-[var(--mat-border)] shadow-2xl shadow-black/25 transition-transform duration-300 group-hover:scale-[1.015] group-hover:-rotate-[0.4deg]">
                    <div className="relative aspect-[4/3.6] sm:aspect-[4/4.1] lg:max-h-[58vh] w-full overflow-hidden bg-[#0a101e]">
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={activePlate.id}
                          src={activePlate.imageSrc}
                          alt={activePlate.alt}
                          referrerPolicy="no-referrer"
                          initial={{ opacity: 0, scale: 1.07 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                          className="w-full h-full object-cover"
                        />
                      </AnimatePresence>

                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/82 via-black/32 to-transparent"
                      />

                      <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
                        <div>
                          <div className="font-mono text-[11px] text-[#ffb82b] tabular-nums">
                            {MOTTO_PILLARS[activeIndex].index} / 03 — {activePlate.category}
                          </div>
                          <div className="font-display text-base sm:text-lg font-medium leading-snug">
                            {activePlate.title}
                          </div>
                        </div>
                        <Maximize2
                          className="w-4 h-4 text-white/80 group-hover:text-[#ffb82b] shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </button>

                {/* Chapter Progress Bar */}
                <div className="mt-4 flex items-center gap-3">
                  <span className="font-mono text-xs text-[var(--muted)] tabular-nums shrink-0">
                    {MOTTO_PILLARS[activeIndex].index} / 03
                  </span>
                  <div className="flex-1 h-[2px] bg-[var(--border)] overflow-hidden">
                    {isDesktop ? (
                      <motion.div
                        className="h-full bg-[var(--accent)] origin-left"
                        style={{ scaleX: barScaleX }}
                      />
                    ) : (
                      <div
                        className="h-full bg-[var(--accent)] transition-transform duration-300 origin-left"
                        style={{ transform: `scaleX(${(activeIndex + 1) / 3})` }}
                      />
                    )}
                  </div>
                  <span className="text-xs text-[var(--muted)] truncate">
                    {activePlate.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
