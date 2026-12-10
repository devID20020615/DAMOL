import { ExternalLink, LogIn, RefreshCw, X } from 'lucide-react';
import { isEmbeddedFrame } from '../firebase';
import type { GallerySocialState } from '../hooks/useGallerySocial';

interface AuthNoticeBannerProps {
  social: GallerySocialState;
  surface?: 'card' | 'darkroom';
  className?: string;
}

function getStandaloneGalleryUrl(): string {
  if (typeof window === 'undefined') return '?view=gallery';
  const url = new URL(window.location.href);
  url.searchParams.set('view', 'gallery');
  return url.toString();
}

export default function AuthNoticeBanner({
  social,
  surface = 'card',
  className = '',
}: AuthNoticeBannerProps) {
  if (!social.authNotice) return null;

  const isInIframe = isEmbeddedFrame();
  const isDarkroom = surface === 'darkroom';
  const containerClass = isDarkroom
    ? 'border-[#ffb82b]/40 bg-white/[0.04] text-slate-100'
    : 'border-[var(--accent)]/45 bg-[var(--surface)] text-[var(--fg)]';
  const primaryBtnClass = isDarkroom
    ? 'bg-[#ffb82b] text-[#0b1220] hover:bg-[#ffc652]'
    : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]';
  const secondaryBtnClass = isDarkroom
    ? 'border-white/20 text-slate-200 hover:border-[#ffb82b] hover:text-[#ffb82b]'
    : 'border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]';

  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3.5 flex flex-col gap-3 ${containerClass} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs sm:text-sm leading-relaxed">{social.authNotice}</p>
        <button
          type="button"
          onClick={social.clearAuthNotice}
          className="p-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
          aria-label="Dismiss notice"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {!social.user && (
        <div className="flex flex-wrap items-center gap-2.5">
          {isInIframe ? (
            <a
              href={getStandaloneGalleryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 ${primaryBtnClass}`}
            >
              <span>Open in new tab</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => void social.signInRedirect()}
              disabled={social.authBusy}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 ${primaryBtnClass}`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{social.authBusy ? 'Redirecting…' : 'Use redirect sign-in'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void social.signIn()}
            disabled={social.authBusy}
            className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 ${secondaryBtnClass}`}
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Retry popup</span>
          </button>
        </div>
      )}
    </div>
  );
}
