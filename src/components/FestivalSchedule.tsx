import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, BookmarkCheck, Plus } from 'lucide-react';
import { FESTIVAL_SCHEDULE } from '../data/exhibitionData';

interface FestivalScheduleProps {
  savedSessionIds: string[];
  onToggleSaveSession: (sessionId: string) => void;
}

export default function FestivalSchedule({
  savedSessionIds,
  onToggleSaveSession,
}: FestivalScheduleProps) {
  const [activeDay, setActiveDay] = useState<1 | 2>(1);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(
    FESTIVAL_SCHEDULE[0]?.id ?? null
  );

  const visibleSessions = showSavedOnly
    ? FESTIVAL_SCHEDULE.filter((session) => savedSessionIds.includes(session.id))
    : FESTIVAL_SCHEDULE.filter((session) => session.day === activeDay);

  const handleSelectDay = (day: 1 | 2) => {
    setShowSavedOnly(false);
    setActiveDay(day);
    const firstForDay = FESTIVAL_SCHEDULE.find((s) => s.day === day);
    if (firstForDay) {
      setExpandedSessionId(firstForDay.id);
    }
  };

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-heading"
      className="py-20 sm:py-28 lg:py-36 border-b border-[var(--border)]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Header & Responsive Day Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 pb-8 sm:pb-10 border-b border-[var(--border)]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <h2
              id="schedule-heading"
              className="font-display headline-balance text-[clamp(2.2rem,5.8vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.02em] text-[var(--fg)] mb-4"
            >
              Two days at DAMOL
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed max-w-[54ch]">
              The gallery is the centre, and the festival grows around it. Open any session to read
              more or save it to your visit plan.
            </p>
          </motion.div>

          <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5 sm:gap-3 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label="Festival schedule days"
              className="flex-1 sm:flex-initial inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]"
            >
              {([1, 2] as const).map((day) => {
                const isSelected = !showSavedOnly && activeDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectDay(day)}
                    className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center px-3 sm:px-4 min-h-[42px] text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                      isSelected ? 'text-[var(--fg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="schedule-day-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[var(--bg)] border border-[var(--border)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10 sm:hidden">Day {day}</span>
                    <span className="relative z-10 hidden sm:inline xl:hidden">
                      {day === 1 ? 'Day 1 · Opening' : 'Day 2 · Finale'}
                    </span>
                    <span className="relative z-10 hidden xl:inline">
                      {day === 1
                        ? 'Day 1 — Opening & Fieldcraft'
                        : 'Day 2 — Conservation & Finale'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowSavedOnly((prev) => !prev)}
              aria-pressed={showSavedOnly}
              className={`inline-flex items-center justify-center gap-2 px-3.5 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                showSavedOnly
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border)] text-[var(--fg)] hover:border-[var(--accent)]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Saved</span>
              <span className="font-mono text-xs tabular-nums">({savedSessionIds.length})</span>
            </button>
          </div>
        </div>

        {/* Bold Editorial Timetable Rows */}
        <AnimatePresence mode="wait">
          {visibleSessions.length === 0 ? (
            <motion.div
              key="empty-saved"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-16 text-center border-b border-[var(--border)]"
            >
              <p className="font-display text-2xl text-[var(--fg)] mb-2">
                No sessions saved to your visit yet
              </p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto mb-6">
                Save workshops, Nikon gear trials, or evening concerts from Day 1 or Day 2 to build
                your personal festival shortlist.
              </p>
              <button
                type="button"
                onClick={() => handleSelectDay(1)}
                className="inline-flex items-center justify-center px-6 min-h-[46px] text-sm font-semibold rounded-full bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer"
              >
                Browse Day 1 schedule
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={showSavedOnly ? 'saved' : `day-${activeDay}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="divide-y-2 divide-[var(--border)] border-b-2 border-[var(--border)]"
            >
              {visibleSessions.map((session) => {
                const isExpanded = expandedSessionId === session.id;
                const isSaved = savedSessionIds.includes(session.id);

                return (
                  <article key={session.id} className="py-6 sm:py-9">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                      {/* Time & Venue Column */}
                      <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-start justify-between gap-2 pt-0.5">
                        <div>
                          <span className="font-mono text-sm sm:text-base font-medium text-[var(--accent)] tabular-nums block">
                            {session.timeRange}
                          </span>
                          <span className="text-xs sm:text-sm text-[var(--muted)]">
                            Day {session.day} / {session.venue}
                          </span>
                        </div>

                        {/* Mobile Inline Save Button */}
                        <button
                          type="button"
                          onClick={() => onToggleSaveSession(session.id)}
                          aria-pressed={isSaved}
                          className={`lg:hidden inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold rounded-full border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                            isSaved
                              ? 'border-[var(--accent)] bg-[var(--accent)]/14 text-[var(--accent)]'
                              : 'border-[var(--border-strong)] text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--accent)]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Save</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Oversized Kinetic Session Summary & Expandable Brief */}
                      <div className="lg:col-span-7">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSessionId((prev) =>
                              prev === session.id ? null : session.id
                            )
                          }
                          aria-expanded={isExpanded}
                          className="group w-full text-left cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[var(--muted)] mb-1.5">
                            {session.format} / {session.lead}
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="font-display text-xl sm:text-3xl font-semibold leading-tight text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors duration-150">
                              {session.title}
                            </h3>
                            <motion.span
                              animate={{ rotate: isExpanded ? 45 : 0 }}
                              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                              className="text-[var(--accent)] shrink-0 mt-1"
                              aria-hidden="true"
                            >
                              <Plus className="w-6 h-6" />
                            </motion.span>
                          </div>
                          <p className="mt-2 text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-[60ch]">
                            {session.summary}
                          </p>
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              key={`${session.id}-details`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-[var(--border)] space-y-4">
                                <p className="text-sm sm:text-[15px] text-[var(--fg)]/90 leading-relaxed max-w-[62ch]">
                                  {session.details}
                                </p>
                                <ul className="space-y-1.5 text-sm text-[var(--muted)] list-disc pl-5">
                                  {session.highlights.map((highlight) => (
                                    <li key={highlight}>{highlight}</li>
                                  ))}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Desktop Save to Personal Visit Control */}
                      <div className="hidden lg:flex lg:col-span-2 lg:justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => onToggleSaveSession(session.id)}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center justify-center gap-2 px-4 min-h-[40px] text-xs font-semibold rounded-full border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                            isSaved
                              ? 'border-[var(--accent)] bg-[var(--accent)]/14 text-[var(--accent)]'
                              : 'border-[var(--border-strong)] text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--accent)]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Save</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
