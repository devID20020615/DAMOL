import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Maximize2 } from 'lucide-react';
import {
  EXHIBITION_PLATES,
  type ExhibitionPlate,
  type GalleryCategory,
} from '../data/exhibitionData';

interface ExhibitionGalleryProps {
  activeCategory: GalleryCategory;
  onCategoryChange: (category: GalleryCategory) => void;
  onSelectPlate: (plate: ExhibitionPlate) => void;
  onOpenGalleryTab: () => void;
}

const CATEGORIES: Array<{ id: GalleryCategory; label: string }> = [
  { id: 'All', label: 'All works' },
  { id: 'Pictorial', label: 'Pictorial' },
  { id: 'Landscape', label: 'Landscape' },
  { id: 'Wildlife & Nature', label: 'Wildlife & Nature' },
];

const GALLERY_COLUMNS: Array<Exclude<GalleryCategory, 'All'>> = [
  'Pictorial',
  'Landscape',
  'Wildlife & Nature',
];

interface PrintCardProps {
  plate: ExhibitionPlate;
  index: number;
  hasFailed: boolean;
  onImageError: (id: string) => void;
  onSelect: (plate: ExhibitionPlate) => void;
  forceBalancedAspect?: boolean;
}

function PrintCard({
  plate,
  index,
  hasFailed,
  onImageError,
  onSelect,
  forceBalancedAspect = false,
}: PrintCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Inner-frame aperture parallax as each print travels across the viewport
  const { scrollYProgress: cardScroll } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const innerImageY = useTransform(cardScroll, [0, 1], [-20, 20]);

  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 250,
    damping: 24,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 250,
    damping: 24,
  });

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const aspectClass = forceBalancedAspect
    ? plate.orientation === 'portrait'
      ? 'aspect-[3/4]'
      : 'aspect-[4/3]'
    : plate.orientation === 'wide'
      ? 'aspect-[5/4]'
      : plate.orientation === 'portrait'
        ? 'aspect-[4/5]'
        : 'aspect-[5/4]';

  return (
    <motion.figure
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1000 }}
      className="m-0"
    >
      <motion.button
        type="button"
        onClick={() => onSelect(plate)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY }}
        whileHover={{ y: -6, scale: 1.02, rotate: -0.45 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="group relative block w-full text-left cursor-pointer focus-visible:outline-none will-change-transform"
        aria-label={`Inspect ${plate.title} by ${plate.photographer}`}
      >
        {/* Crisp Physical Museum Print Mat */}
        <div className="relative p-2.5 sm:p-3.5 bg-[var(--mat-bg)] border border-[var(--mat-border)] shadow-[0_20px_50px_rgba(0,0,0,0.26)] transition-colors duration-200 group-hover:border-[var(--accent)]">
          {/* Photograph Aperture Window */}
          <div className={`relative w-full overflow-hidden bg-[#0a101e] ${aspectClass}`}>
            {!hasFailed ? (
              <motion.img
                src={plate.imageSrc}
                alt={plate.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => onImageError(plate.id)}
                style={{ y: innerImageY }}
                className="w-full h-full object-cover scale-[1.14] transition-transform duration-500 ease-out group-hover:scale-[1.18] will-change-transform"
              />
            ) : (
              <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#131d31] to-[#070c16] text-slate-200">
                <span className="font-mono text-xs text-[#ffb82b]">{plate.plateNumber}</span>
                <div>
                  <div className="font-display text-xl mb-1">{plate.title}</div>
                  <div className="text-xs text-slate-400">{plate.location}</div>
                </div>
              </div>
            )}

            {/* Measured Bottom Scrim + Title On-Frame */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/82 via-black/30 to-transparent"
            />
            <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-3 text-white">
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-[#ffb82b] tabular-nums">
                  {plate.plateNumber}
                </div>
                <div className="font-display text-base sm:text-lg font-medium leading-tight truncate">
                  {plate.title}
                </div>
              </div>
              <Maximize2
                className="w-4 h-4 text-white/75 group-hover:text-[#ffb82b] shrink-0 transition-colors"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Clean Unboxed Archival Credit Below Mat */}
        <figcaption className="mt-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[var(--muted)] min-w-0">
          <span className="font-medium text-[var(--fg)]/85 truncate max-w-[54%]">
            {plate.photographer}
          </span>
          <span className="truncate text-right min-w-0">{plate.location}</span>
        </figcaption>
      </motion.button>
    </motion.figure>
  );
}

export default function ExhibitionGallery({
  activeCategory,
  onCategoryChange,
  onSelectPlate,
  onOpenGalleryTab,
}: ExhibitionGalleryProps) {
  const galleryRef = useRef<HTMLElement | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isLargeDesktop, setIsLargeDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsLargeDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  // High-amplitude opposing-velocity parallax across the 3 desktop gallery columns
  const col1Y = useTransform(smoothScroll, [0, 1], [78, -78]);
  const col2Y = useTransform(smoothScroll, [0, 1], [-72, 86]);
  const col3Y = useTransform(smoothScroll, [0, 1], [102, -102]);
  const columnTransforms = [col1Y, col2Y, col3Y];

  const visiblePlates =
    activeCategory === 'All'
      ? EXHIBITION_PLATES
      : EXHIBITION_PLATES.filter((plate) => plate.category === activeCategory);

  const countFor = (category: GalleryCategory) =>
    category === 'All'
      ? EXHIBITION_PLATES.length
      : EXHIBITION_PLATES.filter((p) => p.category === category).length;

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      ref={galleryRef}
      id="exhibition"
      aria-labelledby="exhibition-heading"
      className="py-20 sm:py-28 lg:py-36 overflow-x-clip"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Header + Genre Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 pb-8 sm:pb-10 border-b border-[var(--border)]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <h2
              id="exhibition-heading"
              className="font-display headline-balance text-[clamp(2.2rem,5.8vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.02em] text-[var(--fg)] mb-4"
            >
              More than 100 curated photographs
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed max-w-[54ch]">
              The gallery is arranged across three rooms—Pictorial, Landscape, and Wildlife &amp;
              Nature. Tap any print to inspect the full frame, field story, and camera specs.
            </p>
          </motion.div>

          {/* Interactive Genre Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter exhibition photographs by category"
            className="w-full sm:w-auto inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onCategoryChange(category.id)}
                  className={`relative inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    isSelected ? 'text-[var(--fg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="gallery-category-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[var(--bg)] border border-[var(--border)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{category.label}</span>
                  <span
                    className={`relative z-10 font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
                    }`}
                  >
                    {countFor(category.id)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Gallery Layout */}
        <AnimatePresence mode="wait">
          {activeCategory === 'All' ? (
            <motion.div
              key="all-columns"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-12 lg:mt-28 pb-12 lg:pb-32 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-14 items-start"
            >
              {GALLERY_COLUMNS.map((categoryName, colIdx) => {
                const columnPlates = EXHIBITION_PLATES.filter(
                  (plate) => plate.category === categoryName
                );
                return (
                  <motion.div
                    key={categoryName}
                    style={isLargeDesktop ? { y: columnTransforms[colIdx] } : undefined}
                    className={`flex flex-col gap-9 lg:gap-11 will-change-transform ${
                      colIdx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between pb-3 border-b-2 border-[var(--accent)]">
                      <h3 className="font-display text-xl font-semibold text-[var(--fg)]">
                        {categoryName}
                      </h3>
                      <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                        {String(columnPlates.length).padStart(2, '0')} plates
                      </span>
                    </div>

                    <div
                      className={`grid gap-9 lg:gap-11 ${
                        colIdx === 2 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-1' : 'grid-cols-1'
                      }`}
                    >
                      {columnPlates.map((plate, idx) => (
                        <PrintCard
                          key={plate.id}
                          plate={plate}
                          index={colIdx * 2 + idx}
                          hasFailed={Boolean(failedImages[plate.id])}
                          onImageError={markFailed}
                          onSelect={onSelectPlate}
                        />
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 pb-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12 items-start"
            >
              {visiblePlates.map((plate, idx) => (
                <PrintCard
                  key={plate.id}
                  plate={plate}
                  index={idx}
                  hasFailed={Boolean(failedImages[plate.id])}
                  onImageError={markFailed}
                  onSelect={onSelectPlate}
                  forceBalancedAspect
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Curatorial Catalogue Note */}
        <div className="mt-6 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[var(--muted)]">
          <p className="max-w-[62ch]">
            Showing {visiblePlates.length} curated digital catalogue plates representing over 100
            archival prints hung across Pictorial, Landscape, and Wildlife &amp; Nature at DAMOL.
          </p>
          <button
            type="button"
            onClick={onOpenGalleryTab}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-md border border-[var(--border-strong)] text-xs sm:text-sm font-semibold text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
          >
            <span>Open Gallery & Visitor Book</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
