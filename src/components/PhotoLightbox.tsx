import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Heart, MessageCircle, X } from 'lucide-react';
import type { ExhibitionPlate } from '../data/exhibitionData';
import type { GallerySocialState } from '../hooks/useGallerySocial';
import AuthNoticeBanner from './AuthNoticeBanner';
import CommentSection from './CommentSection';

type LightboxTab = 'details' | 'comments';

interface PhotoLightboxProps {
  plates: ExhibitionPlate[];
  activePlateId: string | null;
  initialTab?: LightboxTab;
  social: GallerySocialState;
  onClose: () => void;
  onSelectPlateId: (id: string) => void;
}

export default function PhotoLightbox({
  plates,
  activePlateId,
  initialTab = 'details',
  social,
  onClose,
  onSelectPlateId,
}: PhotoLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<LightboxTab>(initialTab);

  const currentIndex = activePlateId
    ? plates.findIndex((plate) => plate.id === activePlateId)
    : -1;
  const plate = currentIndex >= 0 ? plates[currentIndex] : null;

  useEffect(() => {
    setImageFailed(false);
  }, [activePlateId]);

  useEffect(() => {
    if (activePlateId) {
      setActiveTab(initialTab);
    }
  }, [activePlateId, initialTab]);

  useEffect(() => {
    if (!plate) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (event.key === 'Escape') {
        onClose();
      } else if (!isTypingField && event.key === 'ArrowRight' && plates.length > 1) {
        const nextIndex = (currentIndex + 1) % plates.length;
        onSelectPlateId(plates[nextIndex].id);
      } else if (!isTypingField && event.key === 'ArrowLeft' && plates.length > 1) {
        const prevIndex = (currentIndex - 1 + plates.length) % plates.length;
        onSelectPlateId(plates[prevIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [plate, plates, currentIndex, onClose, onSelectPlateId]);

  const goPrev = () => {
    if (plates.length <= 1) return;
    const prevIndex = (currentIndex - 1 + plates.length) % plates.length;
    onSelectPlateId(plates[prevIndex].id);
  };

  const goNext = () => {
    if (plates.length <= 1) return;
    const nextIndex = (currentIndex + 1) % plates.length;
    onSelectPlateId(plates[nextIndex].id);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null || plates.length <= 1) return;
    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 52) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const likeCount = plate ? social.likesByPhotoId[plate.id]?.length || 0 : 0;
  const commentCount = plate ? social.commentsByPhotoId[plate.id]?.length || 0 : 0;
  const isLiked = plate ? social.hasUserLiked(plate.id) : false;
  const likeBusy = plate ? Boolean(social.pendingLikePhotoIds[plate.id]) : false;

  return (
    <AnimatePresence>
      {plate && (
        <motion.div
          key="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-[#060a12]/96 backdrop-blur-md text-[#f4f6f9] flex flex-col"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          {/* Top Lightbox Utility Bar */}
          <div className="flex items-center justify-between gap-4 px-4 sm:px-8 h-16 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3 text-xs sm:text-sm min-w-0">
              <span className="font-mono text-[#ffb82b] tabular-nums shrink-0">
                {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(plates.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="text-white/25">
                |
              </span>
              <span className="text-slate-300 truncate">
                {plate.plateNumber} — {plate.category}
              </span>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-3.5 min-h-[42px] text-xs font-semibold rounded-md border border-white/20 text-slate-100 hover:border-[#ffb82b] hover:text-[#ffb82b] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Close</span>
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Main Split Viewer & Curatorial / Community Panel */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <motion.div
              key={plate.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 sm:py-10 min-h-full grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start lg:items-center"
            >
              {/* Left / Main Print Stage (Touch Swipe Enabled) */}
              <div
                className="lg:col-span-7 xl:col-span-8 flex flex-col items-center"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <div className="relative w-full flex items-center justify-center bg-[#0b1220] border border-white/10 p-2.5 sm:p-6">
                  {!imageFailed ? (
                    <img
                      src={plate.imageSrc}
                      alt={plate.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="max-h-[44vh] sm:max-h-[58vh] lg:max-h-[68vh] w-auto max-w-full object-contain"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] flex flex-col items-center justify-center p-8 text-center text-slate-300">
                      <p className="font-display text-2xl mb-2">{plate.title}</p>
                      <p className="text-sm text-slate-400">{plate.location}</p>
                    </div>
                  )}
                </div>

                {/* Frame Navigation Controls */}
                {plates.length > 1 && (
                  <div className="mt-4 sm:mt-5 w-full flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={goPrev}
                      className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 min-h-[44px] text-xs sm:text-sm font-medium rounded-md border border-white/15 text-slate-200 hover:border-[#ffb82b] hover:text-[#ffb82b] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Previous</span>
                    </button>

                    <span className="hidden sm:inline text-xs text-slate-400">
                      Use arrow keys to navigate or Esc to close
                    </span>
                    <span className="sm:hidden text-[11px] text-slate-400">Swipe photo</span>

                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 min-h-[44px] text-xs sm:text-sm font-medium rounded-md border border-white/15 text-slate-200 hover:border-[#ffb82b] hover:text-[#ffb82b] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Panel: Title, Like/Comment Bar, and Details/Discussion Tabs */}
              <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5 self-start lg:self-center pb-6 lg:pb-0">
                <div>
                  <p className="text-xs font-medium text-[#ffb82b] mb-1.5">{plate.category}</p>
                  <h2
                    id="lightbox-title"
                    className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-white mb-2"
                  >
                    {plate.title}
                  </h2>
                  <p className="text-sm text-slate-300">
                    {plate.photographer} — {plate.location}, {plate.year}
                  </p>
                </div>

                {/* Live Appreciation & Discussion Strip */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void social.toggleLike(plate.id)}
                    disabled={likeBusy}
                    aria-pressed={isLiked}
                    className={`inline-flex items-center justify-center gap-2 px-3.5 min-h-[40px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 ${
                      isLiked
                        ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                        : 'border-white/20 text-slate-100 hover:border-[#ffb82b] hover:text-[#ffb82b]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isLiked ? 'Liked' : 'Like photo'}</span>
                    <span className="font-mono tabular-nums text-white/80">{likeCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('comments')}
                    className={`inline-flex items-center justify-center gap-2 px-3.5 min-h-[40px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                      activeTab === 'comments'
                        ? 'border-[#ffb82b] text-[#ffb82b] bg-[#ffb82b]/10'
                        : 'border-white/20 text-slate-200 hover:border-[#ffb82b] hover:text-[#ffb82b]'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Comments</span>
                    <span className="font-mono tabular-nums">{commentCount}</span>
                  </button>
                </div>

                {activeTab === 'details' && (
                  <AuthNoticeBanner social={social} surface="darkroom" />
                )}

                {/* Panel Mode Tabs */}
                <div className="flex items-center gap-6 border-b border-white/12">
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className={`pb-2.5 text-xs font-semibold uppercase tracking-[0.08em] border-b-2 transition-colors duration-150 cursor-pointer ${
                      activeTab === 'details'
                        ? 'border-[#ffb82b] text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Story & EXIF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('comments')}
                    className={`pb-2.5 text-xs font-semibold uppercase tracking-[0.08em] border-b-2 transition-colors duration-150 cursor-pointer ${
                      activeTab === 'comments'
                        ? 'border-[#ffb82b] text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Visitor Comments ({commentCount})
                  </button>
                </div>

                {activeTab === 'details' ? (
                  <div className="space-y-5">
                    <div className="space-y-3">
                      <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                        {plate.story}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        {plate.conservationNote}
                      </p>
                    </div>

                    {/* Structured EXIF Definition List */}
                    <div className="pt-4 border-t border-white/12">
                      <h3 className="text-xs font-medium text-slate-400 mb-3">
                        Camera and exposure specifications
                      </h3>
                      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                        <div className="col-span-2 pb-2.5 border-b border-white/8 flex items-baseline justify-between gap-3 min-w-0">
                          <dt className="text-slate-400 shrink-0">Camera body</dt>
                          <dd className="font-mono text-slate-100 text-right break-words min-w-0">
                            {plate.exif.camera}
                          </dd>
                        </div>
                        <div className="col-span-2 pb-2.5 border-b border-white/8 flex items-baseline justify-between gap-3 min-w-0">
                          <dt className="text-slate-400 shrink-0">Lens</dt>
                          <dd className="font-mono text-slate-100 text-right break-words min-w-0">
                            {plate.exif.lens}
                          </dd>
                        </div>
                        <div className="pb-2 border-b border-white/8">
                          <dt className="text-slate-400 mb-0.5">Focal length</dt>
                          <dd className="font-mono text-slate-100 tabular-nums">
                            {plate.exif.focalLength}
                          </dd>
                        </div>
                        <div className="pb-2 border-b border-white/8">
                          <dt className="text-slate-400 mb-0.5">Aperture</dt>
                          <dd className="font-mono text-slate-100 tabular-nums">
                            {plate.exif.aperture}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400 mb-0.5">Shutter speed</dt>
                          <dd className="font-mono text-slate-100 tabular-nums">
                            {plate.exif.shutter}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400 mb-0.5">ISO sensitivity</dt>
                          <dd className="font-mono text-slate-100 tabular-nums">
                            {plate.exif.iso}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                ) : (
                  <CommentSection photoId={plate.id} social={social} surface="darkroom" />
                )}
              </aside>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
