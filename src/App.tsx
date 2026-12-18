import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  X,
  Zap,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { CATEGORIES, TOOLS, ToolCategory, ToolDefinition } from './types/tools';
import { ToolIcon } from './components/common/IconMap';
import { ToolRouter } from './components/ToolRouter';

const CATEGORY_STYLES: Record<
  ToolCategory,
  { squircle: string; badge: string; accentText: string }
> = {
  'pdf-edit': {
    squircle: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white',
    badge: 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
    accentText: 'text-rose-600 dark:text-rose-400',
  },
  'pdf-security': {
    squircle: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
    badge: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    accentText: 'text-amber-600 dark:text-amber-400',
  },
  'pdf-convert': {
    squircle: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
    badge: 'bg-blue-500/12 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  office: {
    squircle: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
    badge: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  image: {
    squircle: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white',
    badge: 'bg-purple-500/12 text-purple-700 dark:bg-purple-400/15 dark:text-purple-300',
    accentText: 'text-purple-600 dark:text-purple-400',
  },
  utilities: {
    squircle: 'bg-gradient-to-br from-cyan-400 to-indigo-500 text-white',
    badge: 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300',
    accentText: 'text-cyan-600 dark:text-cyan-400',
  },
};

export default function App() {
  const [activeToolId, setActiveToolId] = useState<string | null>(() => {
    const hash = window.location.hash.replace('#', '');
    return TOOLS.some((t) => t.id === hash) ? hash : null;
  });
  const [selectedCat, setSelectedCat] = useState<ToolCategory | 'all' | 'favorites'>('all');
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('nurgul-studio-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nurgul-studio-favs');
      return raw ? JSON.parse(raw) : ['pdf-merge', 'pdf-compress', 'pdf-sign'];
    } catch {
      return [];
    }
  });

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('nurgul-studio-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('nurgul-studio-favs', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setActiveToolId(TOOLS.some((t) => t.id === hash) ? hash : null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveToolId(null);
        window.location.hash = '';
        setTimeout(() => searchRef.current?.focus(), 50);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openTool = (id: string) => {
    setActiveToolId(id);
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setActiveToolId(null);
    window.location.hash = '';
  };

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeTool = useMemo(
    () => TOOLS.find((t) => t.id === activeToolId) || null,
    [activeToolId]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return TOOLS.filter((t) => {
      if (selectedCat === 'favorites' && !favorites.includes(t.id)) return false;
      if (selectedCat !== 'all' && selectedCat !== 'favorites' && t.category !== selectedCat) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLocaleLowerCase('tr-TR').includes(q) ||
        t.description.toLocaleLowerCase('tr-TR').includes(q) ||
        t.keywords.some((k) => k.toLocaleLowerCase('tr-TR').includes(q))
      );
    });
  }, [query, selectedCat, favorites]);

  const renderToolCard = (tool: ToolDefinition) => {
    const style = CATEGORY_STYLES[tool.category];
    const isFav = favorites.includes(tool.id);

    return (
      <div
        key={tool.id}
        onClick={() => openTool(tool.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && openTool(tool.id)}
        className="apple-card group relative flex cursor-pointer flex-col rounded-[24px] p-5"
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
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600/90 dark:text-slate-400">
          {tool.description}
        </p>

        <div className="mt-4 flex items-center gap-1 text-[11px] font-semibold text-slate-400 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-slate-400">
          <span>Aracı aç</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </div>
      </div>
    );
  };

  return (
    <div className="apple-wallpaper flex min-h-screen flex-col text-slate-900 transition-colors duration-300 dark:text-slate-100">
      {/* macOS Frosted Glass Sticky Navbar */}
      <header className="apple-nav sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            onClick={goHome}
            className="flex items-center gap-3 text-left transition hover:opacity-85 active:scale-[0.98]"
          >
            <div className="apple-squircle flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-rose-500 via-fuchsia-500 to-indigo-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[17px] font-bold tracking-[-0.025em] text-slate-900 dark:text-white leading-none">
                Nurgül{' '}
                <span className="bg-gradient-to-r from-rose-500 to-indigo-600 bg-clip-text text-transparent dark:from-rose-400 dark:to-indigo-400">
                  Studio
                </span>
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Kişisel PDF & Ofis Stüdyosu
              </span>
            </div>
          </button>

          {/* Spotlight Glass Search */}
          <div className="relative hidden flex-1 max-w-md md:block">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (activeToolId) goHome();
              }}
              placeholder="Spotlight Arama... (birleştir, imza, vesikalık, ocr)"
              className="w-full rounded-full border border-white/70 bg-white/55 py-2 pr-14 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner backdrop-blur-xl transition focus:border-indigo-400/70 focus:bg-white/85 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:focus:border-indigo-400/50 dark:focus:bg-white/[0.11]"
            />
            {query ? (
              <button
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full border border-slate-300/80 bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                ⌘K
              </kbd>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="apple-pill-bar hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 lg:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              %100 Tarayıcı İçi
            </span>

            <button
              onClick={() => setDark((d) => !d)}
              className="apple-pill-bar flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:scale-105 active:scale-95 dark:text-slate-200"
              title={dark ? 'Açık Tema' : 'Koyu Tema'}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTool ? (
          <ToolRouter tool={activeTool} onBack={goHome} />
        ) : (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Apple Liquid Glass Hero Card */}
            <div className="apple-glass relative mb-8 overflow-hidden rounded-[32px] p-7 sm:p-10">
              {/* Subtle specular light sheen */}
              <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-rose-400/20 via-fuchsia-400/15 to-indigo-500/20 blur-3xl dark:from-rose-500/15 dark:to-indigo-500/20" />

              <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-slate-200">
                    <Zap className="h-3.5 w-3.5 text-rose-500" />
                    {TOOLS.length} Profesyonel Ofis & Görsel Aracı — Tamamen Ücretsiz
                  </div>
                  <h1 className="text-3xl font-bold tracking-[-0.035em] text-slate-950 dark:text-white sm:text-5xl sm:leading-[1.1]">
                    Hoş geldin Nurgül —{' '}
                    <span className="bg-gradient-to-r from-rose-500 via-fuchsia-600 to-indigo-600 bg-clip-text text-transparent dark:from-rose-400 dark:via-fuchsia-400 dark:to-indigo-400">
                      tüm ofis araçların tek yerde.
                    </span>
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90 sm:text-[15px]">
                    PDF birleştirme, sıkıştırma, imza, KVKK sansür, Word/Excel/PowerPoint
                    dönüşümleri, vesikalık & görsel stüdyosu, Türkçe OCR ve daha fazlası —{' '}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      dosyaların asla bir sunucuya yüklenmeden
                    </strong>{' '}
                    anında cihazında işlenir.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center sm:w-auto">
                  <div className="rounded-[22px] border border-white/70 bg-white/50 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                    <Lock className="mx-auto mb-1.5 h-5 w-5 text-emerald-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Sıfır Sunucu</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Tam Gizlilik</p>
                  </div>
                  <div className="rounded-[22px] border border-white/70 bg-white/50 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                    <Zap className="mx-auto mb-1.5 h-5 w-5 text-amber-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Limitsiz</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Sınır Yok</p>
                  </div>
                  <div className="rounded-[22px] border border-white/70 bg-white/50 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                    <Sparkles className="mx-auto mb-1.5 h-5 w-5 text-rose-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{TOOLS.length} Araç</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Tek Stüdyo</p>
                  </div>
                </div>
              </div>

              {/* Mobile Spotlight Search */}
              <div className="relative mt-6 md:hidden">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Araç ara... (birleştir, imza, vesikalık, ocr)"
                  className="w-full rounded-full border border-white/70 bg-white/65 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-white/10 dark:text-white"
                />
              </div>
            </div>

            {/* macOS Frosted Segmented Category Bar */}
            <div className="mb-8 flex justify-start overflow-x-auto pb-1">
              <div className="apple-pill-bar inline-flex flex-wrap items-center gap-1 rounded-[20px] p-1.5">
                {favorites.length > 0 && (
                  <button
                    onClick={() => setSelectedCat('favorites')}
                    className={`inline-flex items-center gap-1.5 rounded-[14px] px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      selectedCat === 'favorites'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-white/55 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Favoriler ({favorites.length})
                  </button>
                )}

                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat.id)}
                    className={`rounded-[14px] px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      selectedCat === cat.id
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950'
                        : 'text-slate-700 hover:bg-white/55 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tool Cards Grid (Grouped by section when viewing All with no search) */}
            {filteredTools.length === 0 ? (
              <div className="apple-glass rounded-[28px] p-12 text-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  &ldquo;{query}&rdquo; ile eşleşen araç bulunamadı.
                </p>
              </div>
            ) : selectedCat === 'all' && !query.trim() ? (
              <div className="space-y-10">
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                  const catTools = TOOLS.filter((t) => t.category === cat.id);
                  const isImageSection = cat.id === 'image';
                  return (
                    <section
                      key={cat.id}
                      className={
                        isImageSection
                          ? 'apple-glass rounded-[32px] p-6 sm:p-7'
                          : ''
                      }
                    >
                      <div className="mb-4 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-xl">
                            {cat.label}
                          </h2>
                          <span className="apple-pill-bar rounded-full px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                            {catTools.length}
                          </span>
                        </div>
                        <button
                          onClick={() => setSelectedCat(cat.id as ToolCategory)}
                          className="text-xs font-semibold text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                        >
                          Tümünü gör →
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {catTools.map(renderToolCard)}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTools.map(renderToolCard)}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Frosted Footer */}
      <footer className="mt-14 border-t border-white/55 bg-white/40 py-6 text-center text-xs text-slate-600 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="font-semibold text-slate-900 dark:text-white">Nurgül Studio</strong>{' '}
            — Nurgül için özenle hazırlandı ♥ %100 tarayıcı içi, ücretsiz ve sınırsız PDF & Ofis
            araçları.
          </p>
          <p>Tüm dosyalar yalnızca kendi cihazının belleğinde işlenir.</p>
        </div>
      </footer>
    </div>
  );
}
