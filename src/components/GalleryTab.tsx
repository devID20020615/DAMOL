import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Heart,
  LogIn,
  LogOut,
  Maximize2,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  EXHIBITION_PLATES,
  type ExhibitionPlate,
  type GalleryCategory,
} from '../data/exhibitionData';
import type { GallerySocialState } from '../hooks/useGallerySocial';
import CommentSection from './CommentSection';

type SortOrder = 'curated' | 'likes' | 'comments';

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Pictorial',
  'Landscape',
  'Wildlife & Nature',
];

const SORT_OPTIONS: { id: SortOrder; label: string }[] = [
  { id: 'curated', label: 'Curated order' },
  { id: 'likes', label: 'Most liked' },
  { id: 'comments', label: 'Most discussed' },
];

interface GalleryTabProps {
  social: GallerySocialState;
  onSelectPlate: (plate: ExhibitionPlate, openToComments?: boolean) => void;
  onBackHome: () => void;
}

export default function GalleryTab({
  social,
  onSelectPlate,
  onBackHome,
}: GalleryTabProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('curated');
  const [expandedCommentPhotoIds, setExpandedCommentPhotoIds] = useState<Record<string, boolean>>(
    {}
  );

  const visiblePlates = useMemo(() => {
    const filtered =
      activeCategory === 'All'
        ? [...EXHIBITION_PLATES]
        : EXHIBITION_PLATES.filter((plate) => plate.category === activeCategory);

    if (sortBy === 'likes') {
      filtered.sort(
        (a, b) =>
          (social.likesByPhotoId[b.id]?.length || 0) -
          (social.likesByPhotoId[a.id]?.length || 0)
      );
    } else if (sortBy === 'comments') {
      filtered.sort(
        (a, b) =>
          (social.commentsByPhotoId[b.id]?.length || 0) -
          (social.commentsByPhotoId[a.id]?.length || 0)
      );
    }
    return filtered;
  }, [activeCategory, sortBy, social.commentsByPhotoId, social.likesByPhotoId]);

  const toggleCommentsTray = (photoId: string) => {
    setExpandedCommentPhotoIds((prev) => ({
      ...prev,
      [photoId]: !prev[photoId],
    }));
  };

  return (
    <section
      aria-labelledby="gallery-tab-heading"
      className="pt-24 sm:pt-28 pb-20 sm:pb-28 bg-[var(--bg)] min-h-[calc(100vh-4rem)]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Top Back Link & Account Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition-colors duration-150 min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to exhibition</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            {social.user ? (
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                {social.user.photoURL ? (
                  <img
                    src={social.user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center text-xs font-semibold shrink-0"
                  >
                    {(social.user.displayName || 'V').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="text-xs sm:text-sm font-medium text-[var(--fg)] max-w-[120px] sm:max-w-[180px] truncate">
                  {social.user.displayName || 'Gallery Visitor'}
                </span>
                <button
                  type="button"
                  onClick={() => void social.signOut()}
                  disabled={social.authBusy}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-md border border-[var(--border-strong)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] transition-colors duration-150 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void social.signIn()}
                disabled={social.authBusy}
                className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 min-h-[40px] rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{social.authBusy ? 'Signing in…' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Dismissible Auth Notice */}
        <AnimatePresence>
          {social.authNotice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-5 rounded-md border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-4"
            >
              <p className="text-xs sm:text-sm text-[var(--fg)]">{social.authNotice}</p>
              <button
                type="button"
                onClick={social.clearAuthNotice}
                className="p-1 text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer shrink-0"
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gallery Editorial Header */}
        <div className="pt-7 sm:pt-10 pb-7 sm:pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)] mb-2">
              DAMOL Exhibition Archive
            </p>
            <h1
              id="gallery-tab-heading"
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg)] leading-[1.08]"
            >
              Gallery & Visitor Book
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              Browse every photograph in the collection, appreciate your favourite plates, and share
              notes directly with fellow visitors and Goalpara Photographic Society members.
            </p>
          </div>

          {/* Sort Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-[var(--muted)] mr-1">Sort by:</span>
            {SORT_OPTIONS.map((option) => {
              const active = sortBy === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortBy(option.id)}
                  className={`px-3 min-h-[36px] rounded-md text-xs font-semibold border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--surface)]'
                      : 'border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs (wrap-safe active underline) */}
        <div
          role="tablist"
          aria-label="Filter gallery photographs by category"
          className="flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-1 border-b border-[var(--border)] mb-8 sm:mb-10"
        >
          {CATEGORIES.map((category) => {
            const count =
              category === 'All'
                ? EXHIBITION_PLATES.length
                : EXHIBITION_PLATES.filter((plate) => plate.category === category).length;
            const active = activeCategory === category;

            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`relative pb-3 text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer inline-flex items-baseline gap-1.5 sm:gap-2 min-h-[42px] whitespace-nowrap ${
                  active
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--muted)] hover:text-[var(--fg)]'
                }`}
              >
                <span>{category}</span>
                <span className="font-mono text-[11px] sm:text-xs text-[var(--muted)] tabular-nums">
                  {String(count).padStart(2, '0')}
                </span>
                {active && (
                  <motion.span
                    layoutId="gallery-tab-category-underline"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[var(--accent)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* All Photographs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-start">
          {visiblePlates.map((plate, index) => {
            const likeList = social.likesByPhotoId[plate.id] || [];
            const commentList = social.commentsByPhotoId[plate.id] || [];
            const liked = social.hasUserLiked(plate.id);
            const likeBusy = Boolean(social.pendingLikePhotoIds[plate.id]);
            const commentsExpanded = Boolean(expandedCommentPhotoIds[plate.id]);
            const latestComment = commentList[0];

            return (
              <motion.article
                key={plate.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col transition-colors duration-200 hover:border-[var(--border-strong)]"
              >
                {/* Photograph Frame */}
                <button
                  type="button"
                  onClick={() => onSelectPlate(plate, false)}
                  className="relative w-full aspect-[4/3] overflow-hidden bg-[#0b1220] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  aria-label={`Inspect ${plate.title} in full screen`}
                >
                  <img
                    src={plate.imageSrc}
                    alt={plate.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#060a12]/55 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300"
                  />
                  <span className="absolute top-3 left-3 font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-[#060a12]/72 text-[#f4f6f9] backdrop-blur-sm border border-white/10">
                    {plate.plateNumber}
                  </span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded bg-[#060a12]/75 text-slate-100 backdrop-blur-sm border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    <span>Inspect</span>
                  </span>
                </button>

                {/* Metadata & Actions */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)] mb-1.5">
                    <span className="font-medium text-[var(--accent)] truncate">
                      {plate.category}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">{plate.year}</span>
                  </div>

                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--fg)] leading-snug sm:min-h-[3.25rem]">
                    <button
                      type="button"
                      onClick={() => onSelectPlate(plate, false)}
                      className="text-left hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer"
                    >
                      {plate.title}
                    </button>
                  </h2>

                  <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] leading-snug sm:min-h-[2.5rem]">
                    {plate.photographer} · {plate.location}
                  </p>

                  {/* Interactive Like & Comment Action Bar (never crops on any viewport) */}
                  <div className="mt-4 pt-3.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void social.toggleLike(plate.id)}
                        disabled={likeBusy}
                        aria-pressed={liked}
                        aria-label={
                          liked
                            ? `Remove like from ${plate.title} (${likeList.length} likes)`
                            : `Like ${plate.title} (${likeList.length} likes)`
                        }
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-md border text-xs font-semibold transition-all duration-150 cursor-pointer disabled:opacity-55 shrink-0 ${
                          liked
                            ? 'border-rose-500/45 bg-rose-500/10 text-rose-500 dark:text-rose-400'
                            : 'border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                            liked ? 'fill-current scale-110' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-mono tabular-nums">{likeList.length}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCommentsTray(plate.id)}
                        aria-expanded={commentsExpanded}
                        title="Comments"
                        aria-label={`${
                          commentsExpanded ? 'Hide' : 'Show'
                        } comments for ${plate.title} (${commentList.length} comments)`}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0 ${
                          commentsExpanded
                            ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--bg)]'
                            : 'border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="font-mono tabular-nums">{commentList.length}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPlate(plate, false)}
                      className="inline-flex items-center justify-center text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition-colors duration-150 min-h-[38px] px-2 -mr-1 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      EXIF & Story
                    </button>
                  </div>

                  {/* Latest Comment Preview when collapsed */}
                  {!commentsExpanded && latestComment && (
                    <button
                      type="button"
                      onClick={() => toggleCommentsTray(plate.id)}
                      className="mt-3 pt-3 border-t border-[var(--border)]/70 text-left w-full group/preview cursor-pointer"
                    >
                      <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed break-words">
                        <span className="font-semibold text-[var(--fg)]">
                          {latestComment.authorName}:{' '}
                        </span>
                        {latestComment.text}
                      </p>
                    </button>
                  )}

                  {/* Expandable Inline Comment Thread */}
                  <AnimatePresence initial={false}>
                    {commentsExpanded && (
                      <motion.div
                        key="inline-comments"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 pt-4 border-t border-[var(--border)]">
                          <CommentSection photoId={plate.id} social={social} surface="card" compact />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
