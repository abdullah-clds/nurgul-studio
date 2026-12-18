import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  LayoutGrid,
  Moon,
  Search,
  ShieldCheck,
  Star,
  Sun,
  Zap,
  Lock,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Layers,
  Shield,
  RefreshCw,
  FileSpreadsheet,
  Image as ImageIcon,
  ScanText,
  Menu,
  X,
} from 'lucide-react';
import { CATEGORIES, TOOLS, ToolCategory, ToolDefinition } from './types/tools';
import { ToolIcon } from './components/common/IconMap';
import { ToolRouter } from './components/ToolRouter';
import { SpotlightModal } from './components/common/SpotlightModal';
import { NurgulLogo } from './components/common/NurgulLogo';
import { ScrollReveal } from './components/common/ScrollReveal';
import { HorseDownloadToast } from './components/common/HorseDownloadToast';
import { CinematicIntro } from './components/common/CinematicIntro';

const CATEGORY_STYLES: Record<
  ToolCategory,
  {
    squircle: string;
    badge: string;
    softIcon: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  'pdf-edit': {
    squircle: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white',
    badge: 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
    softIcon: 'bg-rose-500/14 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
    icon: Layers,
  },
  'pdf-security': {
    squircle: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white',
    badge: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    softIcon: 'bg-amber-500/14 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
    icon: Shield,
  },
  'pdf-convert': {
    squircle: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
    badge: 'bg-blue-500/12 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
    softIcon: 'bg-sky-500/14 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
    icon: RefreshCw,
  },
  office: {
    squircle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white',
    badge: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
    softIcon: 'bg-emerald-500/14 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
    icon: FileSpreadsheet,
  },
  image: {
    squircle: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white',
    badge: 'bg-purple-500/12 text-purple-700 dark:bg-purple-400/15 dark:text-purple-300',
    softIcon: 'bg-fuchsia-500/14 text-fuchsia-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
    icon: ImageIcon,
  },
  utilities: {
    squircle: 'bg-gradient-to-br from-cyan-500 to-indigo-600 text-white',
    badge: 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300',
    softIcon: 'bg-cyan-500/14 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300',
    icon: ScanText,
  },
};

type ViewFilter = ToolCategory | 'all' | 'favorites' | 'recent';

export default function App() {
  const [activeToolId, setActiveToolId] = useState<string | null>(() => {
    const hash = window.location.hash.replace('#', '');
    return TOOLS.some((t) => t.id === hash) ? hash : null;
  });
  const [selectedCat, setSelectedCat] = useState<ViewFilter>('all');
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('nurgul-intro-played') !== '1';
    } catch {
      return true;
    }
  });
  const [exitingView, setExitingView] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('nurgul-studio-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nurgul-studio-favs');
      return raw ? JSON.parse(raw) : ['pdf-merge', 'pdf-sign', 'image-target-compress'];
    } catch {
      return [];
    }
  });

  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nurgul-studio-recent');
      return raw ? JSON.parse(raw) : ['pdf-merge', 'image-resize', 'markdown-pdf'];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('nurgul-studio-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('nurgul-studio-favs', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('nurgul-studio-recent', JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setActiveToolId(TOOLS.some((t) => t.id === hash) ? hash : null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Scroll progress bar & floating navbar elevation
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docH > 0 ? Math.min(100, Math.round((y / docH) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeToolId, selectedCat]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openTool = (id: string) => {
    setExitingView(true);
    window.setTimeout(() => {
      setActiveToolId(id);
      window.location.hash = id;
      setRecentIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
      setExitingView(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 170);
  };

  const goHome = () => {
    if (!activeToolId) return;
    setExitingView(true);
    window.setTimeout(() => {
      setActiveToolId(null);
      window.location.hash = '';
      setExitingView(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 170);
  };

  const selectCategory = (cat: ViewFilter) => {
    setSelectedCat(cat);
    setMobileMenuOpen(false);
    if (activeToolId) {
      setActiveToolId(null);
      window.location.hash = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const activeTool = useMemo(
    () => TOOLS.find((t) => t.id === activeToolId) || null,
    [activeToolId]
  );

  const filteredTools = useMemo(() => {
    if (selectedCat === 'favorites') return TOOLS.filter((t) => favorites.includes(t.id));
    if (selectedCat === 'recent') {
      return recentIds
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is ToolDefinition => Boolean(t));
    }
    if (selectedCat === 'all') return TOOLS;
    return TOOLS.filter((t) => t.category === selectedCat);
  }, [selectedCat, favorites, recentIds]);

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is ToolDefinition => Boolean(t))
        .slice(0, 3),
    [recentIds]
  );

  const renderToolCard = (tool: ToolDefinition, idx = 0) => {
    const style = CATEGORY_STYLES[tool.category];
    const isFav = favorites.includes(tool.id);

    return (
      <ScrollReveal key={tool.id} delayMs={Math.min(idx * 35, 240)}>
        <div
          onClick={() => openTool(tool.id)}
          onPointerMove={handleCardPointerMove}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openTool(tool.id)}
          className="apple-card group flex h-full cursor-pointer flex-col rounded-[24px] p-5"
        >
          <div className="mb-4 flex items-start justify-between gap-2">
            <div
              className={`apple-squircle flex h-12 w-12 items-center justify-center rounded-[16px] transition-transform duration-300 group-hover:scale-105 ${style.squircle}`}
            >
              <ToolIcon name={tool.icon} className="h-5 w-5" />
            </div>

            <div className="flex items-center gap-1.5">
              {tool.badge && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-md ${style.badge}`}
                >
                  {tool.badge}
                </span>
              )}
              <button
                onClick={(e) => toggleFavorite(e, tool.id)}
                title={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                className={`rounded-full p-1.5 transition ${
                  isFav
                    ? 'text-amber-500'
                    : 'text-slate-400/60 opacity-0 group-hover:opacity-100 hover:bg-white/50 hover:text-amber-500 dark:text-slate-500 dark:hover:bg-white/10'
                }`}
              >
                <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-slate-900 dark:text-white">
            {tool.title}
          </h3>
          <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600/90 dark:text-slate-400">
            {tool.description}
          </p>

          <div className="mt-4 flex items-center justify-between pt-1">
            <span className="text-[11px] font-semibold text-slate-400 transition-colors group-hover:text-indigo-600 dark:text-slate-500 dark:group-hover:text-indigo-400">
              Aracı aç
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
          </div>
        </div>
      </ScrollReveal>
    );
  };

  return (
    <div className="apple-wallpaper relative flex min-h-screen flex-col text-slate-900 transition-colors duration-300 dark:text-slate-100">
      {/* Floating Apple Glass Top Dock Bar */}
      <div className="sticky top-0 z-30 px-3 pt-3 sm:px-5 lg:px-7">
        <header
          className={`apple-floating-nav relative mx-auto max-w-[1440px] overflow-hidden rounded-[22px] transition-all duration-300 ${
            scrolled ? 'py-2 px-4 sm:px-5' : 'py-2.5 px-4 sm:px-6'
          }`}
        >
          <div className="flex items-center justify-between gap-3 sm:gap-5">
            {/* Brand + Bespoke Prism Logo */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={goHome}
                className="group flex items-center gap-3 text-left transition active:scale-[0.98]"
              >
                <NurgulLogo
                  size={scrolled ? 36 : 40}
                  className="shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[17px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white leading-none">
                      Nurgül
                    </span>
                    <span className="rounded-md bg-gradient-to-r from-rose-500/15 to-indigo-500/15 px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.14em] text-indigo-700 uppercase dark:from-rose-400/20 dark:to-indigo-400/20 dark:text-indigo-300">
                      STUDIO
                    </span>
                  </div>
                  <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Kişisel PDF & Görsel Stüdyosu
                  </span>
                </div>
              </button>

              {activeTool && (
                <div className="hidden items-center gap-2 pl-2 text-xs text-slate-400 xl:flex">
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="rounded-full bg-slate-900/6 px-3 py-1 font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {activeTool.shortTitle}
                  </span>
                </div>
              )}
            </div>

            {/* Center Apple Spotlight Trigger */}
            <button
              onClick={() => setSpotlightOpen(true)}
              className="apple-spotlight-trigger hidden flex-1 max-w-md items-center justify-between gap-3 rounded-full px-4 py-2 text-left md:flex"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                Spotlight Arama...
              </span>
              <kbd className="rounded-md border border-slate-900/10 bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-2xs dark:border-white/15 dark:bg-white/10 dark:text-slate-300">
                Ctrl+K
              </kbd>
            </button>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSpotlightOpen(true)}
                className="apple-pill-bar flex h-9 w-9 items-center justify-center rounded-full text-slate-700 md:hidden dark:text-slate-200"
                title="Spotlight Arama"
              >
                <Search className="h-4 w-4" />
              </button>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 xl:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Cihaz İçi Motor
              </div>

              {/* macOS Segmented Light/Dark Switch */}
              <div className="apple-pill-bar flex items-center rounded-full p-1">
                <button
                  onClick={() => setDark(false)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                    !dark
                      ? 'bg-white text-amber-500 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Açık Tema"
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDark(true)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                    dark
                      ? 'bg-slate-800 text-indigo-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Koyu Tema"
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Razor-thin Scroll Progress Line */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 transition-[width] duration-150"
            style={{ width: `${scrollPct}%` }}
          />
        </header>
      </div>

      {/* Main Workspace with Floating Glass Sidebar + Content */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-3 py-6 sm:px-5 lg:px-7">
        {/* Desktop Floating Glass Sidebar Rail (macOS / visionOS style) */}
        <aside className="hidden w-[276px] shrink-0 lg:block">
          <div className="apple-sidebar sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col overflow-y-auto rounded-[28px] p-4">
            {/* Quick Views */}
            <div className="mb-4 space-y-1.5">
              <p className="px-3 pb-1 text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase dark:text-slate-500">
                Stüdyo
              </p>

              {[
                {
                  id: 'all' as ViewFilter,
                  label: 'Tüm Araçlar',
                  count: TOOLS.length,
                  Icon: LayoutGrid,
                  activeIcon: 'bg-white/20 text-white',
                  idleIcon: 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/18 dark:text-indigo-300',
                },
                {
                  id: 'favorites' as ViewFilter,
                  label: 'Favorilerim',
                  count: favorites.length,
                  Icon: Star,
                  activeIcon: 'bg-amber-400/25 text-amber-300',
                  idleIcon: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/18 dark:text-amber-300',
                },
                {
                  id: 'recent' as ViewFilter,
                  label: 'Son Kullanılanlar',
                  count: recentIds.length,
                  Icon: Clock,
                  activeIcon: 'bg-sky-400/25 text-sky-300',
                  idleIcon: 'bg-sky-500/12 text-sky-600 dark:bg-sky-400/18 dark:text-sky-300',
                },
              ].map((item) => {
                const isActive = !activeToolId && selectedCat === item.id;
                const IconComp = item.Icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => selectCategory(item.id)}
                    className={`apple-nav-item group flex w-full items-center justify-between rounded-[16px] px-3 py-2.5 text-[14px] font-semibold tracking-[-0.01em] ${
                      isActive
                        ? 'apple-nav-item-active'
                        : 'text-slate-700 hover:bg-white/65 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] transition-transform duration-300 group-hover:scale-110 ${
                          isActive ? item.activeIcon : item.idleIcon
                        }`}
                      >
                        <IconComp className="h-4 w-4" />
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-white/18 text-white'
                          : 'bg-slate-900/6 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Categories with Crisp Icons */}
            <div className="mb-5 space-y-1.5 border-t border-slate-900/8 pt-4 dark:border-white/10">
              <p className="px-3 pb-1 text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase dark:text-slate-500">
                Kategoriler
              </p>
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                const count = TOOLS.filter((t) => t.category === cat.id).length;
                const isActive = !activeToolId && selectedCat === cat.id;
                const catStyle = CATEGORY_STYLES[cat.id as ToolCategory];
                const CatIcon = catStyle.icon;

                return (
                  <button
                    key={cat.id}
                    onClick={() => selectCategory(cat.id as ToolCategory)}
                    className={`apple-nav-item group flex w-full items-center justify-between rounded-[16px] px-3 py-2.5 text-[14px] font-semibold tracking-[-0.01em] ${
                      isActive
                        ? 'apple-nav-item-active'
                        : 'text-slate-700 hover:bg-white/65 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] transition-transform duration-300 group-hover:scale-110 ${
                          isActive ? `${catStyle.squircle} shadow-sm` : catStyle.softIcon
                        }`}
                      >
                        <CatIcon className="h-4 w-4" />
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-white/18 text-white'
                          : 'bg-slate-900/6 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Privacy Status Glass Widget */}
            <div className="mt-auto rounded-[20px] border border-white/65 bg-white/50 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Tam Gizlilik Modu
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                Tüm PDF ve görsel işlemleri yalnızca tarayıcında çalışır. Buluta 0 KB veri gider.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={`min-w-0 flex-1 ${exitingView ? 'animate-zoom-out' : ''}`}>
          {activeTool ? (
            <ToolRouter tool={activeTool} onBack={goHome} />
          ) : (
            <div className="space-y-8">
              {/* Asymmetric Apple Keynote Bento Hero */}
              <ScrollReveal>
                <div className="grid gap-4 lg:grid-cols-12">
                  {/* Left Main Editorial Glass Card */}
                  <div className="apple-glass relative overflow-hidden rounded-[32px] p-7 sm:p-9 lg:col-span-8">
                    <div className="animate-float-slow pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-rose-400/25 via-fuchsia-400/20 to-indigo-500/25 blur-3xl dark:from-rose-500/20 dark:to-indigo-500/25" />

                    <div className="relative flex h-full flex-col justify-between">
                      <div>
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-slate-200">
                          <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                          {TOOLS.length} Profesyonel Araç • Reklamsız & Limitsiz
                        </div>

                        <h1 className="text-3xl font-bold tracking-[-0.035em] text-slate-950 dark:text-white sm:text-4xl xl:text-[44px] xl:leading-[1.08]">
                          Hoş geldin Nurgül —{' '}
                          <span className="bg-gradient-to-r from-rose-500 via-fuchsia-600 to-indigo-600 bg-clip-text text-transparent dark:from-rose-400 dark:via-fuchsia-400 dark:to-indigo-400">
                            tüm ofis araçların tek yerde.
                          </span>
                        </h1>

                        <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300/90 sm:text-[15px]">
                          PDF birleştirme, imza & kaşe, KVKK karartma, Word/Excel dönüşümleri,
                          vesikalık & görsel stüdyosu ve Türkçe OCR — anında, cihazında.
                        </p>
                      </div>

                      {/* Quick Launch Pills */}
                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        {[
                          { id: 'pdf-merge', label: 'PDF Birleştir' },
                          { id: 'pdf-sign', label: 'İmzala & Kaşe' },
                          { id: 'image-target-compress', label: 'KB Sıkıştır' },
                          { id: 'image-resize', label: 'Vesikalık Boyutlandır' },
                        ].map((chip) => (
                          <button
                            key={chip.id}
                            onClick={() => openTool(chip.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/18"
                          >
                            {chip.label}
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Stacked Bento Glass Tiles */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                    {/* Bento 1: Quick Resume / Recent */}
                    <div className="apple-glass flex flex-col justify-between rounded-[28px] p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                          <Clock className="h-3.5 w-3.5 text-indigo-500" />
                          Hızlı Erişim
                        </span>
                        <button
                          onClick={() => setSpotlightOpen(true)}
                          className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          Spotlight Ctrl+K
                        </button>
                      </div>
                      <div className="space-y-2">
                        {recentTools.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => openTool(t.id)}
                            className="flex w-full items-center gap-3 rounded-[14px] border border-white/60 bg-white/50 p-2 text-left transition hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.11]"
                          >
                            <div
                              className={`apple-squircle flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${
                                CATEGORY_STYLES[t.category].squircle
                              }`}
                            >
                              <ToolIcon name={t.icon} className="h-4 w-4" />
                            </div>
                            <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                              {t.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bento 2: Compact Metric Glass Strip */}
                    <div className="apple-glass grid grid-cols-3 gap-2 rounded-[26px] p-4 text-center">
                      <div className="rounded-[16px] bg-white/45 py-2.5 dark:bg-white/[0.04]">
                        <Lock className="mx-auto mb-1 h-4 w-4 text-emerald-500" />
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white">0 KB</p>
                        <p className="text-[10px] text-slate-500">Bulut</p>
                      </div>
                      <div className="rounded-[16px] bg-white/45 py-2.5 dark:bg-white/[0.04]">
                        <Zap className="mx-auto mb-1 h-4 w-4 text-amber-500" />
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white">Anında</p>
                        <p className="text-[10px] text-slate-500">Hızlı</p>
                      </div>
                      <div className="rounded-[16px] bg-white/45 py-2.5 dark:bg-white/[0.04]">
                        <Sparkles className="mx-auto mb-1 h-4 w-4 text-rose-500" />
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white">{TOOLS.length}</p>
                        <p className="text-[10px] text-slate-500">Araç</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Tool Sections with Scroll & Category-Switch Animations */}
              {selectedCat === 'all' ? (
                <div key="view-all" className="animate-view-enter space-y-10">
                  {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                    const catTools = TOOLS.filter((t) => t.category === cat.id);
                    const isImageSection = cat.id === 'image';
                    const catStyle = CATEGORY_STYLES[cat.id as ToolCategory];
                    const CatIcon = catStyle.icon;

                    return (
                      <ScrollReveal key={cat.id}>
                        <section
                          className={
                            isImageSection
                              ? 'apple-glass rounded-[32px] p-5 sm:p-7'
                              : ''
                          }
                        >
                          <div className="mb-4 flex items-center justify-between px-1">
                            <div className="flex items-center gap-3">
                              <span
                                className={`apple-squircle flex h-8 w-8 items-center justify-center rounded-[10px] ${catStyle.squircle}`}
                              >
                                <CatIcon className="h-4 w-4" />
                              </span>
                              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-xl">
                                {cat.label}
                              </h2>
                              <span className="apple-pill-bar rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                                {catTools.length}
                              </span>
                            </div>
                            <button
                              onClick={() => selectCategory(cat.id as ToolCategory)}
                              className="text-xs font-semibold text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                            >
                              Odaklan →
                            </button>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {catTools.map((t, i) => renderToolCard(t, i))}
                          </div>
                        </section>
                      </ScrollReveal>
                    );
                  })}
                </div>
              ) : (
                <div key={`view-${selectedCat}`} className="animate-view-enter space-y-5">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-xl">
                      {selectedCat === 'favorites'
                        ? 'Favorilerim'
                        : selectedCat === 'recent'
                        ? 'Son Kullanılanlar'
                        : CATEGORIES.find((c) => c.id === selectedCat)?.label}
                    </h2>
                    <button
                      onClick={() => selectCategory('all')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      ← Tüm Stüdyoya Dön
                    </button>
                  </div>

                  {filteredTools.length === 0 ? (
                    <div className="apple-glass rounded-[28px] p-12 text-center text-sm text-slate-500">
                      Henüz burada araç yok. Kartların sağ üstündeki yıldıza tıklayarak favori
                      ekleyebilirsin.
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {filteredTools.map((t, i) => renderToolCard(t, i))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Frosted Footer (with extra bottom spacing on mobile for floating iOS dock) */}
      <footer className="mt-14 border-t border-white/55 bg-white/40 pt-6 pb-28 text-center text-xs text-slate-600 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-400 lg:pb-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="font-semibold text-slate-900 dark:text-white">Nurgül Studio</strong>{' '}
            — Nurgül için özenle hazırlandı ♥ %100 tarayıcı içi, ücretsiz ve sınırsız PDF & Ofis
            araçları.
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowIntro(true)}
              className="rounded-full border border-slate-300/80 bg-white/60 px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
            >
              🎬 İntroyu İzle
            </button>
            <p>Tüm dosyalar yalnızca kendi cihazının belleğinde işlenir.</p>
          </div>
        </div>
      </footer>

      {/* Hollywood / Marvel-Style Cinematic Entrance Intro */}
      {showIntro && (
        <CinematicIntro
          onComplete={() => {
            try {
              sessionStorage.setItem('nurgul-intro-played', '1');
            } catch {}
            setShowIntro(false);
          }}
        />
      )}

      {/* Apple Spotlight Floating Command Modal */}
      <SpotlightModal
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        onSelectTool={openTool}
        favorites={favorites}
      />

      {/* Native Mobile App-Style Floating iOS Liquid Glass Bottom Tab Bar */}
      <nav
        aria-label="Mobil Alt Menü"
        className="fixed right-3 bottom-3 left-3 z-40 lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="apple-mobile-dock mx-auto grid max-w-md grid-cols-5 items-center gap-1 rounded-[26px] p-1.5">
          {[
            {
              key: 'all',
              label: 'Stüdyo',
              Icon: LayoutGrid,
              active: !activeToolId && selectedCat === 'all' && !mobileMenuOpen,
              onClick: () => selectCategory('all'),
            },
            {
              key: 'pdf-edit',
              label: 'PDF',
              Icon: Layers,
              active: !activeToolId && selectedCat === 'pdf-edit' && !mobileMenuOpen,
              onClick: () => selectCategory('pdf-edit'),
            },
            {
              key: 'image',
              label: 'Görsel',
              Icon: ImageIcon,
              active: !activeToolId && selectedCat === 'image' && !mobileMenuOpen,
              onClick: () => selectCategory('image'),
            },
            {
              key: 'search',
              label: 'Ara',
              Icon: Search,
              active: spotlightOpen,
              onClick: () => {
                setMobileMenuOpen(false);
                setSpotlightOpen(true);
              },
            },
            {
              key: 'menu',
              label: 'Menü',
              Icon: mobileMenuOpen ? X : Menu,
              active: mobileMenuOpen,
              onClick: () => setMobileMenuOpen((v) => !v),
            },
          ].map((tab) => {
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.key}
                onClick={tab.onClick}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-[20px] py-2 transition-all duration-250 active:scale-95 ${
                  tab.active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                <TabIcon className="h-[19px] w-[19px]" />
                <span className="text-[10px] font-semibold tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Sheet Drawer (All Categories & Quick Views) */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/35 px-3 pb-24 backdrop-blur-xs lg:hidden dark:bg-black/60"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="apple-spotlight-panel animate-sheet-up max-h-[70vh] w-full max-w-md overflow-y-auto rounded-[28px] p-5"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-400/40" />
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Tüm Kategoriler
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full bg-slate-900/8 p-1.5 text-slate-600 dark:bg-white/10 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => selectCategory('favorites')}
                className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/60 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" /> Favoriler
                </span>
                <span className="tabular-nums opacity-65">{favorites.length}</span>
              </button>
              <button
                onClick={() => selectCategory('recent')}
                className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/60 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-sky-500" /> Son Açılan
                </span>
                <span className="tabular-nums opacity-65">{recentIds.length}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                const count = TOOLS.filter((t) => t.category === cat.id).length;
                const catStyle = CATEGORY_STYLES[cat.id as ToolCategory];
                const CatIcon = catStyle.icon;
                const isActive = !activeToolId && selectedCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => selectCategory(cat.id as ToolCategory)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'apple-nav-item-active'
                        : 'text-slate-800 hover:bg-white/60 dark:text-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${
                          isActive ? catStyle.squircle : catStyle.softIcon
                        }`}
                      >
                        <CatIcon className="h-4 w-4" />
                      </span>
                      {cat.label}
                    </span>
                    <span className="rounded-full bg-slate-900/6 px-2 py-0.5 text-xs font-bold tabular-nums dark:bg-white/10">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Global Galloping Horse Download Progress Toast */}
      <HorseDownloadToast />
    </div>
  );
}
