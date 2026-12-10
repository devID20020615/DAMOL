import { useEffect, useRef, useState } from 'react';
import { ExternalLink, RefreshCw, X } from 'lucide-react';
import { GOOGLE_OAUTH_CLIENT_ID } from '../firebase';
import type { GallerySocialState } from '../hooks/useGallerySocial';

interface GoogleAccountsId {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    ux_mode?: 'popup' | 'redirect';
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      type?: 'standard' | 'icon';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill';
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let gsiScriptPromise: Promise<boolean> | null = null;

function ensureGoogleIdentityScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.id)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

interface AuthNoticeBannerProps {
  social: GallerySocialState;
  surface?: 'card' | 'darkroom';
  className?: string;
}

export default function AuthNoticeBanner({
  social,
  surface = 'card',
  className = '',
}: AuthNoticeBannerProps) {
  const gsiContainerRef = useRef<HTMLDivElement | null>(null);
  const [gisReady, setGisReady] = useState(false);

  const isInIframe =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

  useEffect(() => {
    if (!social.authNotice || social.user || !GOOGLE_OAUTH_CLIENT_ID) return;

    let cancelled = false;
    void ensureGoogleIdentityScript().then((loaded) => {
      if (cancelled || !loaded || !window.google?.accounts?.id || !gsiContainerRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_OAUTH_CLIENT_ID,
          callback: (response) => {
            if (response.credential) {
              void social.signInWithCredentialToken(response.credential);
            }
          },
          ux_mode: 'popup',
        });
        gsiContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(gsiContainerRef.current, {
          theme: surface === 'darkroom' ? 'filled_black' : 'outline',
          size: 'medium',
          text: 'continue_with',
          shape: 'rectangular',
        });
        setGisReady(true);
      } catch {
        setGisReady(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [social.authNotice, social.user, social.signInWithCredentialToken, surface]);

  if (!social.authNotice) return null;

  const isDarkroom = surface === 'darkroom';
  const containerClass = isDarkroom
    ? 'border-[#ffb82b]/40 bg-white/[0.04] text-slate-100'
    : 'border-[var(--accent)]/45 bg-[var(--surface)] text-[var(--fg)]';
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
          {GOOGLE_OAUTH_CLIENT_ID && (
            <div
              ref={gsiContainerRef}
              className={gisReady ? 'min-h-[38px] flex items-center' : 'hidden'}
            />
          )}

          <button
            type="button"
            onClick={() => void social.signIn()}
            disabled={social.authBusy}
            className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 ${secondaryBtnClass}`}
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Retry popup</span>
          </button>

          {!isInIframe ? (
            <button
              type="button"
              onClick={() => void social.signInRedirect()}
              disabled={social.authBusy}
              className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] rounded-md border text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 ${secondaryBtnClass}`}
            >
              <span>Use redirect sign-in</span>
            </button>
          ) : (
            typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] rounded-md border text-xs font-semibold transition-colors duration-150 ${secondaryBtnClass}`}
              >
                <span>Open in new tab</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}
