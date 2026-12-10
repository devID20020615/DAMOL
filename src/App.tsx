import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar, { type AppView } from './components/Navbar';
import Hero from './components/Hero';
import MottoSection from './components/MottoSection';
import ExhibitionGallery from './components/ExhibitionGallery';
import ConservationBand from './components/ConservationBand';
import FestivalSchedule from './components/FestivalSchedule';
import CommunityFooter from './components/CommunityFooter';
import PhotoLightbox from './components/PhotoLightbox';
import IntroCurtain from './components/IntroCurtain';
import GalleryTab from './components/GalleryTab';
import ErrorBoundary from './components/ErrorBoundary';
import { useGallerySocial } from './hooks/useGallerySocial';
import {
  EXHIBITION_PLATES,
  type ExhibitionPlate,
  type GalleryCategory,
} from './data/exhibitionData';

type Theme = 'dark' | 'light';

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem('damol-theme');
    if (saved === 'light') return 'light';
  } catch {
    // Ignore storage read errors in restricted iframe environments
  }
  return 'dark';
}

function readSavedSessions(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('damol-saved-sessions');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function readInitialView(): AppView {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'gallery' || window.location.hash === '#gallery') {
    return 'gallery';
  }
  return 'home';
}

function readInitialIntroDone(): boolean {
  if (typeof window === 'undefined') return true;
  if (readInitialView() === 'gallery') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function DamolAppContent() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [introDone, setIntroDone] = useState<boolean>(readInitialIntroDone);
  const [heroRevealReady, setHeroRevealReady] = useState<boolean>(readInitialIntroDone);
  const [activeView, setActiveView] = useState<AppView>(readInitialView);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxPlateId, setLightboxPlateId] = useState<string | null>(null);
  const [lightboxInitialTab, setLightboxInitialTab] = useState<'details' | 'comments'>('details');
  const [lightboxScopeAll, setLightboxScopeAll] = useState(false);
  const [savedSessionIds, setSavedSessionIds] = useState<string[]>(readSavedSessions);

  const social = useGallerySocial();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = theme;
    try {
      localStorage.setItem('damol-theme', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('damol-saved-sessions', JSON.stringify(savedSessionIds));
    } catch {
      // Ignore storage write errors
    }
  }, [savedSessionIds]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleNavigate = (view: AppView, sectionHash?: string) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      if (view === 'gallery') {
        nextUrl.searchParams.set('view', 'gallery');
        nextUrl.hash = '';
      } else {
        nextUrl.searchParams.delete('view');
        nextUrl.hash = sectionHash && sectionHash !== '#top' ? sectionHash : '';
      }
      window.history.replaceState(null, '', nextUrl.toString());
    }

    if (view === 'gallery') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!sectionHash || sectionHash === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.requestAnimationFrame(() => {
      const target = document.querySelector(sectionHash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  const handleToggleSaveSession = (sessionId: string) => {
    setSavedSessionIds((prev) =>
      prev.includes(sessionId) ? prev.filter((id) => id !== sessionId) : [...prev, sessionId]
    );
  };

  const handleOpenHeroPlate = () => {
    setLightboxScopeAll(true);
    setLightboxInitialTab('details');
    setLightboxPlateId(EXHIBITION_PLATES[0].id);
  };

  const handleInspectMottoPlate = (plate: ExhibitionPlate) => {
    setLightboxScopeAll(true);
    setLightboxInitialTab('details');
    setLightboxPlateId(plate.id);
  };

  const handleSelectShowcasePlate = (plate: ExhibitionPlate) => {
    setLightboxScopeAll(false);
    setLightboxInitialTab('details');
    setLightboxPlateId(plate.id);
  };

  const handleSelectGalleryTabPlate = (plate: ExhibitionPlate, openToComments = false) => {
    setLightboxScopeAll(true);
    setLightboxInitialTab(openToComments ? 'comments' : 'details');
    setLightboxPlateId(plate.id);
  };

  const lightboxPlates =
    lightboxScopeAll || activeCategory === 'All'
      ? EXHIBITION_PLATES
      : EXHIBITION_PLATES.filter((plate) => plate.category === activeCategory);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <IntroCurtain
          visible={!introDone}
          onOpenStart={() => setHeroRevealReady(true)}
          onComplete={() => {
            setHeroRevealReady(true);
            setIntroDone(true);
          }}
        />
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          activeView={activeView}
          onNavigate={handleNavigate}
        />

        <main>
          {activeView === 'gallery' ? (
            <GalleryTab
              social={social}
              onSelectPlate={handleSelectGalleryTabPlate}
              onBackHome={() => handleNavigate('home', '#top')}
            />
          ) : (
            <>
              <Hero onInspectHeroPlate={handleOpenHeroPlate} startReveal={heroRevealReady} />
              <MottoSection onInspectPlate={handleInspectMottoPlate} />
              <ExhibitionGallery
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                onSelectPlate={handleSelectShowcasePlate}
                onOpenGalleryTab={() => handleNavigate('gallery')}
              />
              <ConservationBand />
              <FestivalSchedule
                savedSessionIds={savedSessionIds}
                onToggleSaveSession={handleToggleSaveSession}
              />
            </>
          )}
        </main>

        <CommunityFooter onNavigate={handleNavigate} />

        <PhotoLightbox
          plates={lightboxPlates}
          activePlateId={lightboxPlateId}
          initialTab={lightboxInitialTab}
          social={social}
          onClose={() => setLightboxPlateId(null)}
          onSelectPlateId={setLightboxPlateId}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DamolAppContent />
    </ErrorBoundary>
  );
}
