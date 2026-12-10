import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { COMMUNITY_LINKS } from '../data/exhibitionData';
import type { AppView } from './Navbar';

interface CommunityFooterProps {
  onNavigate: (view: AppView, sectionHash?: string) => void;
}

export default function CommunityFooter({ onNavigate }: CommunityFooterProps) {
  const handleNav = (
    event: React.MouseEvent<HTMLAnchorElement>,
    view: AppView,
    hash?: string
  ) => {
    event.preventDefault();
    onNavigate(view, hash);
  };

  return (
    <>
      <section
        id="join"
        aria-labelledby="join-heading"
        className="py-20 sm:py-28 lg:py-32 bg-[var(--surface-deep)]"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[780px] mx-auto px-4 sm:px-8 text-center"
        >
          <span
            className="damol-mark w-20 sm:w-24 text-[var(--accent)] mx-auto mb-6 sm:mb-7 block"
            role="img"
            aria-label="Official DAMOL elephant crest"
          />

          <h2
            id="join-heading"
            className="font-display headline-balance text-[clamp(2.2rem,5.5vw,4rem)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--fg)] mb-4 sm:mb-5"
          >
            Bring your lens to Goalpara
          </h2>

          <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed max-w-[52ch] mx-auto mb-8 sm:mb-9">
            Edition dates, venue announcements, seasonal photo walks, and call-for-entries news are
            shared directly in the Goalpara Photographic Society community.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 max-w-sm sm:max-w-none mx-auto">
            <a
              href={COMMUNITY_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm sm:text-base font-bold rounded-full bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0"
            >
              <span>Open the Facebook group</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={COMMUNITY_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm sm:text-base font-bold rounded-full border-2 border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0"
            >
              <span>Watch on YouTube</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </section>

      <footer className="bg-[var(--surface-deep)] border-t border-[var(--border)] py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col gap-5 text-sm text-[var(--muted)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="damol-mark w-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span>Goalpara Photographic Society. Observe, Conserve, Promote.</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <a
                href="#top"
                onClick={(e) => handleNav(e, 'home', '#top')}
                className="min-h-[36px] inline-flex items-center hover:text-[var(--fg)] transition-colors duration-150"
              >
                Back to top
              </a>
              <a
                href="#exhibition"
                onClick={(e) => handleNav(e, 'home', '#exhibition')}
                className="min-h-[36px] inline-flex items-center hover:text-[var(--fg)] transition-colors duration-150"
              >
                Exhibition
              </a>
              <a
                href="#gallery"
                onClick={(e) => handleNav(e, 'gallery')}
                className="min-h-[36px] inline-flex items-center hover:text-[var(--fg)] transition-colors duration-150"
              >
                Gallery
              </a>
              <a
                href="#schedule"
                onClick={(e) => handleNav(e, 'home', '#schedule')}
                className="min-h-[36px] inline-flex items-center hover:text-[var(--fg)] transition-colors duration-150"
              >
                Schedule
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border)]/70 flex items-center justify-between text-xs text-[var(--muted)]">
            <p>
              Designed &amp; Developed by:{' '}
              <span className="font-semibold text-[var(--fg)]">Devid Saud</span>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
