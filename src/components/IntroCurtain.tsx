import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface IntroCurtainProps {
  visible: boolean;
  onOpenStart?: () => void;
  onComplete: () => void;
}

function buildStarPolygon(points: number, outerRadius: number, innerRadius: number): string {
  let path = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? innerRadius : outerRadius;
    const theta = (Math.PI * i) / points - Math.PI / 2;
    const x = (r * Math.cos(theta)).toFixed(1);
    const y = (r * Math.sin(theta)).toFixed(1);
    path += `${i === 0 ? 'M' : 'L'}${x} ${y}`;
  }
  return `${path}Z`;
}

export default function IntroCurtain({ visible, onOpenStart, onComplete }: IntroCurtainProps) {
  const [exiting, setExiting] = useState(false);

  const mandala = useMemo(
    () => ({
      outerStar: buildStarPolygon(16, 84, 66),
      midStar: buildStarPolygon(12, 54, 38),
      innerStar: buildStarPolygon(8, 28, 15),
    }),
    []
  );

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Begin dynamic reveal transition cleanly after logo + mandala choreography
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      onOpenStart?.();
    }, 2150);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 2900);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible, onOpenStart, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <div
          role="presentation"
          aria-label="DAMOL opening sequence"
          className="fixed inset-0 z-[100] overflow-hidden select-none"
        >
          {/* Upper Architectural Shutter Panel */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: exiting ? '-102%' : '0%' }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 top-0 h-[50.5%] will-change-transform"
            style={{
              background:
                'linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 100%)',
            }}
          >
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-[var(--accent)]/40" />
          </motion.div>

          {/* Lower Architectural Shutter Panel */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: exiting ? '102%' : '0%' }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 bottom-0 h-[50.5%] will-change-transform"
            style={{
              background:
                'linear-gradient(180deg, var(--sky-mid) 0%, var(--sky-low) 140%)',
            }}
          >
            <div className="absolute inset-x-0 top-0 h-[1px] bg-[var(--accent)]/40" />
          </motion.div>

          {/* Center Animated Mandala + Official DAMOL Elephant Emblem */}
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            animate={
              exiting
                ? { opacity: 0, scale: 1.12, y: -16 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 text-center"
          >
            <div className="relative w-[min(240px,72vw)] sm:w-[310px] aspect-square flex items-center justify-center">
              {/* Soft Expanding Dawn Halo */}
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1.15, opacity: 0.65 }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-[-14%] rounded-full blur-3xl pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, var(--sun-color) 0%, color-mix(in srgb, var(--sun-color) 28%, transparent) 50%, transparent 72%)',
                }}
              />

              {/* Rotating Concentric Sun Mandala (strictly clipped inside the yellow circle) */}
              <motion.div
                initial={{ scale: 0.42, opacity: 0, rotate: -24 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 text-[var(--sun-color)] will-change-transform"
              >
                <svg
                  viewBox="-100 -100 200 200"
                  className="w-full h-full overflow-visible"
                  style={{
                    filter:
                      'drop-shadow(0 0 48px color-mix(in srgb, var(--sun-color) 55%, transparent))',
                  }}
                >
                  <defs>
                    <clipPath id="intro-sun-disc-clip">
                      <circle cx="0" cy="0" r="99" />
                    </clipPath>
                  </defs>
                  <circle cx="0" cy="0" r="100" fill="currentColor" />
                  <g clipPath="url(#intro-sun-disc-clip)">
                    <g
                      className="animate-mandala-spin"
                      fill="var(--sun-pattern)"
                      opacity="0.6"
                      style={{ animationDuration: '28s' }}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r="95"
                        fill="none"
                        stroke="var(--sun-pattern)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="0"
                        cy="0"
                        r="88"
                        fill="none"
                        stroke="var(--sun-pattern)"
                        strokeWidth="1.6"
                      />
                      <path d={mandala.outerStar} />
                      <circle
                        cx="0"
                        cy="0"
                        r="58"
                        fill="none"
                        stroke="var(--sun-pattern)"
                        strokeWidth="1.8"
                      />
                    </g>
                    <g
                      className="animate-mandala-counter-spin"
                      fill="var(--sun-pattern)"
                      opacity="0.66"
                      style={{ animationDuration: '18s' }}
                    >
                      <path d={mandala.midStar} />
                      <circle
                        cx="0"
                        cy="0"
                        r="32"
                        fill="none"
                        stroke="var(--sun-pattern)"
                        strokeWidth="1.8"
                      />
                      <path d={mandala.innerStar} />
                      <circle cx="0" cy="0" r="7" />
                    </g>
                  </g>
                </svg>
              </motion.div>

              {/* Official Transparent-Cutout DAMOL Elephant Crest Emerging Over Mandala */}
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.84 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.95, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-[64%] will-change-transform"
              >
                <span
                  className="damol-mark w-full block text-[var(--elephant-ink)]"
                  style={{
                    filter:
                      'drop-shadow(0 12px 24px color-mix(in srgb, var(--elephant-ink) 40%, transparent))',
                  }}
                  role="img"
                  aria-label="DAMOL elephant crest"
                />
              </motion.div>
            </div>

            {/* Wordmark & Society Credit */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-col items-center"
            >
              <motion.span
                initial={{ letterSpacing: '0.28em' }}
                animate={{ letterSpacing: '0.08em' }}
                transition={{ duration: 1.0, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl sm:text-4xl font-bold text-[var(--hero-accent)]"
              >
                DAMOL
              </motion.span>
              <span className="mt-1.5 text-xs sm:text-sm font-medium text-[var(--hero-fg)]/80">
                Goalpara Photographic Society · Assam
              </span>

              {/* Thin Dawn Progress Hairline */}
              <div className="mt-5 w-36 h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full origin-left bg-[var(--accent)]"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
