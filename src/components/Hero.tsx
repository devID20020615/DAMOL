import { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown, Maximize2 } from 'lucide-react';
import { HERO_IMAGE } from '../data/exhibitionData';

interface HeroProps {
  onInspectHeroPlate: () => void;
  startReveal?: boolean;
}

const TITLE_LETTERS = ['D', 'A', 'M', 'O', 'L'];

const DAWN_MOTES = [
  { left: '14%', bottom: '22%', size: 4, delay: '0s', duration: '8.5s' },
  { left: '28%', bottom: '18%', size: 3, delay: '2.1s', duration: '10.2s' },
  { left: '46%', bottom: '26%', size: 5, delay: '1.2s', duration: '9.4s' },
  { left: '61%', bottom: '20%', size: 3.5, delay: '3.6s', duration: '8.8s' },
  { left: '74%', bottom: '32%', size: 4.5, delay: '0.7s', duration: '11s' },
  { left: '84%', bottom: '25%', size: 3, delay: '4.4s', duration: '9.8s' },
  { left: '91%', bottom: '34%', size: 4, delay: '2.8s', duration: '10.6s' },
];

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

function buildReedsPaths(): { primary: string; secondary: string } {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  let primary = '';
  let secondary = '';

  for (let i = 0; i < 62; i++) {
    const x = rand() < 0.5 ? rand() * 460 : 980 + rand() * 460;
    const height = 80 + rand() * 165;
    const lean = (rand() - 0.5) * 76;
    const blade = `M${x.toFixed(0)} 285Q${(x + lean * 0.24).toFixed(0)} ${(285 - height * 0.6).toFixed(0)} ${(x + lean).toFixed(0)} ${(285 - height).toFixed(0)}`;
    if (i % 2 === 0) {
      primary += blade;
    } else {
      secondary += blade;
    }
  }

  return { primary, secondary };
}

export default function Hero({ onInspectHeroPlate, startReveal = true }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [imageError, setImageError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Strong multi-plane scroll parallax velocities (bounded cleanly within layer skirts)
  const skyPhotoY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const sunScrollY = useTransform(scrollYProgress, [0, 1], [0, -210]);
  const farHillY = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const midHillY = useTransform(scrollYProgress, [0, 1], [0, -78]);
  const elephantScrollY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const reedsScrollY = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.14]);

  // Desktop mouse-only depth parallax: sun shifts opposite to elephant & reeds
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothPtrX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothPtrY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const sunPtrX = useTransform(smoothPtrX, [-0.5, 0.5], [22, -22]);
  const sunPtrY = useTransform(smoothPtrY, [-0.5, 0.5], [14, -14]);
  const elephantPtrX = useTransform(smoothPtrX, [-0.5, 0.5], [-16, 16]);
  const elephantPtrY = useTransform(smoothPtrY, [-0.5, 0.5], [-8, 8]);
  const reedsPtrX = useTransform(smoothPtrX, [-0.5, 0.5], [-26, 26]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const mandala = useMemo(
    () => ({
      outerStar: buildStarPolygon(16, 84, 66),
      midStar: buildStarPolygon(12, 54, 38),
      innerStar: buildStarPolygon(8, 28, 15),
    }),
    []
  );

  const reeds = useMemo(() => buildReedsPaths(), []);

  return (
    <section
      ref={heroRef}
      id="top"
      aria-label="DAMOL Photography Exhibition"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[max(100svh,720px)] flex flex-col justify-between overflow-hidden text-[var(--hero-fg)]"
    >
      {/* Plane 1: Living Dual-Theme Dawn Sky Gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 56%, var(--sky-low) 100%)',
        }}
      />

      {/* Plane 1a: Awakening Horizon Dawn Glow Swell */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 0.72, scale: 1 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute right-[-8%] bottom-[4%] w-[78vw] max-w-[960px] aspect-square rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--sun-color) 42%, transparent) 0%, transparent 66%)',
        }}
      />

      {/* Plane 1b: Subtle Atmospheric Wetland Texture from Urpad Beel */}
      {!imageError && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1.04 }}
          transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: skyPhotoY }}
          className="pointer-events-none absolute -inset-y-24 inset-x-0 mix-blend-soft-light will-change-transform"
        >
          <img
            src={HERO_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center opacity-[0.18] dark:opacity-[0.3]"
          />
        </motion.div>
      )}

      {/* Plane 1c: Gliding Migratory Wetland Birds Across the Dawn Sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[12vh] sm:top-[15vh] h-40 overflow-hidden z-[1]"
      >
        <svg
          viewBox="0 0 180 56"
          className="animate-bird-glide absolute top-4 left-0 w-32 sm:w-44 text-[var(--elephant-ink)]/55"
        >
          <g className="animate-wing-flap">
            <path
              d="M6 26 Q14 18 22 24 Q30 18 38 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <g className="animate-wing-flap" style={{ animationDelay: '-0.35s' }}>
            <path
              d="M54 14 Q61 7 68 12 Q75 7 82 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
          <g className="animate-wing-flap" style={{ animationDelay: '-0.7s' }}>
            <path
              d="M92 34 Q98 28 104 32 Q110 28 116 34"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <svg
          viewBox="0 0 140 44"
          className="animate-bird-glide-delayed absolute top-16 left-0 w-24 sm:w-32 text-[var(--elephant-ink)]/38"
        >
          <g className="animate-wing-flap" style={{ animationDelay: '-0.2s' }}>
            <path
              d="M8 20 Q14 14 20 18 Q26 14 32 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
          <g className="animate-wing-flap" style={{ animationDelay: '-0.6s' }}>
            <path
              d="M46 11 Q51 6 56 10 Q61 6 66 11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Plane 2: Monumental Rising & Counter-Rotating Amber Sun Mandala (aligned with elephant on every breakpoint) */}
      <motion.div
        aria-hidden="true"
        style={{ y: sunScrollY, x: sunPtrX }}
        className="pointer-events-none absolute right-[calc(50%-148px)] md:right-[calc(5vw-48px)] lg:right-[calc(6vw-76px)] bottom-[46px] md:bottom-[calc(8vh+28px)] lg:bottom-[calc(9vh+56px)] w-[296px] md:w-[390px] lg:w-[min(46vw,580px)] aspect-square text-[var(--sun-color)] will-change-transform"
      >
        <motion.div
          initial={{ y: 185, scale: 0.78, opacity: 0 }}
          animate={startReveal ? { y: 0, scale: 1, opacity: 1 } : { y: 185, scale: 0.78, opacity: 0 }}
          transition={{ duration: 1.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: sunPtrY }}
          className="relative w-full h-full"
        >
          {/* Breathing Golden Solar Corona */}
          <div
            className="animate-sun-breathe absolute inset-[-18%] rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, var(--sun-color) 0%, color-mix(in srgb, var(--sun-color) 35%, transparent) 46%, transparent 72%)',
            }}
          />

          <svg
            viewBox="-100 -100 200 200"
            className="relative w-full h-full overflow-visible"
            style={{
              filter:
                'drop-shadow(0 0 65px color-mix(in srgb, var(--sun-color) 65%, transparent))',
            }}
          >
            <defs>
              <clipPath id="sun-disc-clip">
                <circle cx="0" cy="0" r="99" />
              </clipPath>
            </defs>
            <circle cx="0" cy="0" r="100" fill="currentColor" />
            <g clipPath="url(#sun-disc-clip)">
              <g className="animate-mandala-spin" fill="var(--sun-pattern)" opacity="0.58">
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
              <g className="animate-mandala-counter-spin" fill="var(--sun-pattern)" opacity="0.62">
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
      </motion.div>

      {/* Plane 3: Far Foothill Ridge Silhouette (with deep bottom skirt so scroll parallax never detaches) */}
      <motion.div
        aria-hidden="true"
        initial={{ y: 72, opacity: 0 }}
        animate={startReveal ? { y: 0, opacity: 1 } : { y: 72, opacity: 0 }}
        transition={{ duration: 1.25, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: farHillY }}
        className="pointer-events-none absolute inset-x-0 bottom-[-200px] h-[calc(36%+200px)] sm:h-[calc(42%+200px)] lg:h-[calc(46%+200px)] flex flex-col will-change-transform"
      >
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="w-full flex-1 block">
          <path
            fill="var(--hill-far)"
            d="M0 230Q180 110 360 200T720 165T1080 190T1440 140V400H0Z"
          />
        </svg>
        <div className="w-full h-[200px] -mt-[1px] bg-[var(--hill-far)] shrink-0" />
      </motion.div>

      {/* Plane 3b: Drifting Golden Horizon Mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-8%] bottom-[16%] h-36 animate-mist-drift"
        style={{
          background:
            'radial-gradient(60% 100% at 65% 50%, var(--sun-color), transparent 72%)',
          filter: 'blur(28px)',
        }}
      />

      {/* Plane 4: Mid Wetland Ridge Silhouette (with deep bottom skirt so scroll parallax never detaches) */}
      <motion.div
        aria-hidden="true"
        initial={{ y: 84, opacity: 0 }}
        animate={startReveal ? { y: 0, opacity: 1 } : { y: 84, opacity: 0 }}
        transition={{ duration: 1.25, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: midHillY }}
        className="pointer-events-none absolute inset-x-0 bottom-[-200px] h-[calc(34%+200px)] sm:h-[calc(40%+200px)] lg:h-[calc(44%+200px)] flex flex-col will-change-transform"
      >
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="w-full flex-1 block">
          <path
            fill="var(--hill-mid)"
            d="M0 285Q220 190 440 262T880 240T1440 225V400H0Z"
          />
        </svg>
        <div className="w-full h-[200px] -mt-[1px] bg-[var(--hill-mid)] shrink-0" />
      </motion.div>

      {/* Plane 4b: Floating Golden Dawn Light Motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {DAWN_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="animate-mote-float absolute rounded-full bg-[var(--sun-color)] blur-[0.5px]"
            style={{
              left: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>

      {/* Plane 5: Near Bank Transitioning Seamlessly Into Page Background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[-2px] w-full h-[32%] sm:h-[38%] lg:h-[42%]"
      >
        <path fill="var(--bg)" d="M0 335Q300 275 620 325T1440 300V400H0Z" />
      </svg>

      {/* Plane 6: MONUMENTAL DAMOL ELEPHANT SILHOUETTE Standing Against the Sun */}
      <motion.div
        style={{ y: elephantScrollY, x: elephantPtrX }}
        className="pointer-events-none absolute right-[calc(50%-110px)] md:right-[5vw] lg:right-[6vw] bottom-[54px] md:bottom-[7.5vh] lg:bottom-[8.5vh] w-[220px] md:w-[295px] lg:w-[min(35vw,430px)] z-[3] will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 68, scale: 0.94 }}
          animate={startReveal ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 68, scale: 0.94 }}
          transition={{ duration: 1.35, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: elephantPtrY }}
        >
          <span
            className="damol-mark w-full block text-[var(--elephant-ink)]"
            style={{
              filter:
                'drop-shadow(0 18px 36px color-mix(in srgb, var(--elephant-ink) 48%, transparent))',
            }}
            role="img"
            aria-label="Monumental DAMOL elephant silhouette against the rising dawn sun"
          />
        </motion.div>
      </motion.div>

      {/* Plane 7: Foreground Dual-Phase Swaying Wetland Reeds */}
      <motion.svg
        aria-hidden="true"
        initial={{ y: 56, opacity: 0 }}
        animate={startReveal ? { y: 0, opacity: 1 } : { y: 56, opacity: 0 }}
        transition={{ duration: 1.15, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: reedsScrollY, x: reedsPtrX }}
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[22%] sm:h-[26%] lg:h-[30%] z-[4] overflow-visible will-change-transform"
      >
        <g className="animate-reed-sway">
          <path
            d={reeds.primary}
            fill="none"
            stroke="var(--hill-near)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
        <g className="animate-reed-sway-alt">
          <path
            d={reeds.secondary}
            fill="none"
            stroke="var(--hill-near)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </motion.svg>

      {/* Smooth Bottom Seam into Page Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-[5]"
        style={{
          background: 'linear-gradient(transparent, var(--bg))',
        }}
      />

      {/* Plane 8: Choreographed Editorial Foreground Copy (generous mobile & tablet clearance) */}
      <motion.div
        style={{ y: textScrollY, opacity: textOpacity }}
        className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pt-24 sm:pt-32 lg:pt-36 pb-[315px] md:pb-16 lg:pb-12 will-change-transform"
      >
        <div className="max-w-[460px] md:max-w-[390px] lg:max-w-[560px] xl:max-w-[650px]">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={startReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-base font-bold text-[var(--hero-fg)] mb-2.5 sm:mb-3 tracking-wide"
          >
            Goalpara Photographic Society presents
          </motion.p>

          {/* Letter-by-Letter Sculpted Display Reveal */}
          <h1
            aria-label="DAMOL"
            className="font-display text-[clamp(3.15rem,12.5vw,8.25rem)] md:text-[clamp(4.2rem,8.5vw,8.25rem)] font-bold leading-[1.02] tracking-[-0.015em] text-[var(--hero-accent)] mb-5 sm:mb-6 inline-flex items-baseline whitespace-nowrap"
          >
            {TITLE_LETTERS.map((letter, idx) => (
              <motion.span
                key={`${letter}-${idx}`}
                aria-hidden="true"
                initial={{ y: 42, opacity: 0 }}
                animate={startReveal ? { y: 0, opacity: 1 } : { y: 42, opacity: 0 }}
                transition={{
                  duration: 0.78,
                  delay: 0.24 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block will-change-transform"
              >
                {letter}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={startReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            transition={{ duration: 0.8, delay: 0.54, ease: [0.16, 1, 0.3, 1] }}
            className="text-[15px] sm:text-lg lg:text-xl font-medium text-[var(--hero-fg)]/90 leading-relaxed max-w-[42ch] mb-7 sm:mb-8"
          >
            A photography exhibition from Assam. Two days of prints, fieldcraft workshops, and
            evening music dedicated to wildlife, wetlands, and the elephants that share our land.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={startReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.75, delay: 0.66, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <a
              href="#exhibition"
              className="inline-flex items-center justify-center px-5 sm:px-6 min-h-[46px] text-sm sm:text-base font-bold rounded-full bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 shadow-lg shadow-black/20 transition-all duration-150 whitespace-nowrap shrink-0"
            >
              See the exhibition
            </a>
            <a
              href="#schedule"
              className="inline-flex items-center justify-center px-5 sm:px-6 min-h-[46px] text-sm sm:text-base font-bold rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg)]/55 backdrop-blur-sm text-[var(--hero-fg)] hover:border-[var(--accent)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0"
            >
              Festival schedule
            </a>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Interactive Cue & Wetland Plate Link */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.88, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pb-5 sm:pb-7 flex items-center justify-between gap-2.5 sm:gap-3"
      >
        <a
          href="#motto"
          className="group inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 min-h-[38px] rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/82 backdrop-blur-md text-xs font-semibold leading-none text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 min-w-0"
        >
          <ArrowDown
            className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
          <span className="sm:hidden truncate">Explore exhibition</span>
          <span className="hidden sm:inline whitespace-nowrap">Scroll into the exhibition</span>
        </a>

        <button
          type="button"
          onClick={onInspectHeroPlate}
          className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 min-h-[38px] rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/82 backdrop-blur-md text-xs font-semibold leading-none text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-mono text-[11px] text-[var(--accent)]">Plate 01</span>
          <span className="hidden sm:inline">Urpad Beel Dawn</span>
          <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </motion.div>
    </section>
  );
}
