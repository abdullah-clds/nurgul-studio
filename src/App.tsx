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
} from 'lucide-react';
import { CATEGORIES, TOOLS, ToolCategory } from './types/tools';
import { ToolIcon } from './components/common/IconMap';
import { ToolRouter } from './components/ToolRouter';

const CATEGORY_STYLES: Record<
  ToolCategory,
  { iconBg: string; borderHover: string; badge: string }
> = {
  'pdf-edit': {
    iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    borderHover: 'hover:border-rose-300 dark:hover:border-rose-500/40',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  },
  'pdf-security': {
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    borderHover: 'hover:border-amber-300 dark:hover:border-amber-500/40',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  },
  'pdf-convert': {
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    borderHover: 'hover:border-blue-300 dark:hover:border-blue-500/40',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  },
  office: {
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    borderHover: 'hover:border-emerald-300 dark:hover:border-emerald-500/40',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  },
  image: {
    iconBg: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
    borderHover: 'hover:border-purple-300 dark:hover:border-purple-500/40',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
  },
  utilities: {
    iconBg: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400',
    borderHover: 'hover:border-cyan-300 dark:hover:border-cyan-500/40',
    badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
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

  // Sync URL hash for GitHub Pages friendly navigation
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setActiveToolId(TOOLS.some((t) => t.id === hash) ? hash : null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keyboard shortcut Cmd+K or / to focus search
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

  return (
    <div className="min-h-screen bg-slate-50 bg-grid-pattern text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            onClick={goHome}
            className="flex items-center gap-2.5 text-left transition hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                Nurgül <span className="text-rose-500 dark:text-rose-400">Studio</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Kişisel PDF & Ofis Stüdyosu
              </span>
            </div>
          </button>

          {/* Search bar */}
          <div className="relative hidden flex-1 max-w-md md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (activeToolId) goHome();
              }}
              placeholder="Araç ara... (ör. birleştir, imza, excel, ocr, şifrele)"
              className="w-full rounded-xl border border-slate-200 bg-slate-100/80 py-2 pr-14 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-500"
            />
            {query ? (
              <button
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                ⌘K
              </kbd>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 lg:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              %100 Tarayıcı İçi
            </span>

            <button
              onClick={() => setDark((d) => !d)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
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
            {/* Hero */}
            <div className="mb-8 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <Zap className="h-3.5 w-3.5" />
                    {TOOLS.length} Profesyonel Ofis & PDF Aracı — Tamamen Ücretsiz
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Hoş geldin Nurgül — tüm ofis araçların tek yerde.
                  </h1>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                    PDF birleştirme, sıkıştırma, imza, KVKK sansür, Word/Excel/PowerPoint
                    dönüşümleri, Türkçe OCR ve daha fazlası —{' '}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      dosyalarınız asla bir sunucuya yüklenmeden
                    </strong>{' '}
                    anında tarayıcınızda işlenir.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center sm:w-auto">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                    <Lock className="mx-auto mb-1 h-5 w-5 text-emerald-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Sıfır Sunucu</p>
                    <p className="text-[11px] text-slate-500">Tam Gizlilik</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                    <Zap className="mx-auto mb-1 h-5 w-5 text-amber-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Limitsiz</p>
                    <p className="text-[11px] text-slate-500">Dosya Sınırı Yok</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                    <Sparkles className="mx-auto mb-1 h-5 w-5 text-indigo-500" />
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{TOOLS.length} Araç</p>
                    <p className="text-[11px] text-slate-500">Tek Çatı Altında</p>
                  </div>
                </div>
              </div>

              {/* Mobile Search */}
              <div className="relative mt-5 md:hidden">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Araç ara... (birleştir, imza, excel, ocr)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-100/80 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {favorites.length > 0 && (
                <button
                  onClick={() => setSelectedCat('favorites')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    selectedCat === 'favorites'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  Favorilerim ({favorites.length})
                </button>
              )}

              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    selectedCat === cat.id
                      ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Tool Cards Grid (Grouped by section when viewing All with no search) */}
            {filteredTools.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-medium text-slate-500">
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
                          ? 'rounded-3xl border border-purple-200/80 bg-purple-50/40 p-5 dark:border-purple-500/20 dark:bg-purple-950/15 sm:p-6'
                          : ''
                      }
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                            {cat.label}
                          </h2>
                          <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {catTools.length}
                          </span>
                        </div>
                        <button
                          onClick={() => setSelectedCat(cat.id as ToolCategory)}
                          className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          Sadece bunları gör →
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {catTools.map((tool) => {
                          const style = CATEGORY_STYLES[tool.category];
                          const isFav = favorites.includes(tool.id);

                          return (
                            <div
                              key={tool.id}
                              onClick={() => openTool(tool.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => e.key === 'Enter' && openTool(tool.id)}
                              className={`group relative flex cursor-pointer flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 ${style.borderHover}`}
                            >
                              <div className="mb-3.5 flex items-start justify-between gap-2">
                                <div
                                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconBg}`}
                                >
                                  <ToolIcon name={tool.icon} className="h-5 w-5" />
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {tool.badge && (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}
                                    >
                                      {tool.badge}
                                    </span>
                                  )}
                                  <button
                                    onClick={(e) => toggleFavorite(e, tool.id)}
                                    title={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                                    className={`rounded-lg p-1 transition ${
                                      isFav
                                        ? 'text-amber-500'
                                        : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:text-amber-400 dark:text-slate-600'
                                    }`}
                                  >
                                    <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                                  </button>
                                </div>
                              </div>

                              <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                                {tool.title}
                              </h3>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {tool.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTools.map((tool) => {
                  const style = CATEGORY_STYLES[tool.category];
                  const isFav = favorites.includes(tool.id);

                  return (
                    <div
                      key={tool.id}
                      onClick={() => openTool(tool.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && openTool(tool.id)}
                      className={`group relative flex cursor-pointer flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 ${style.borderHover}`}
                    >
                      <div className="mb-3.5 flex items-start justify-between gap-2">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconBg}`}
                        >
                          <ToolIcon name={tool.icon} className="h-5 w-5" />
                        </div>

                        <div className="flex items-center gap-1.5">
                          {tool.badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}
                            >
                              {tool.badge}
                            </span>
                          )}
                          <button
                            onClick={(e) => toggleFavorite(e, tool.id)}
                            title={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                            className={`rounded-lg p-1 transition ${
                              isFav
                                ? 'text-amber-500'
                                : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:text-amber-400 dark:text-slate-600'
                            }`}
                          >
                            <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <h2 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {tool.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {tool.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white/60 py-6 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong>Nurgül Studio</strong> — Nurgül için özenle hazırlandı ♥ %100 tarayıcı içi,
            ücretsiz ve sınırsız PDF & Ofis araçları.
          </p>
          <p>Tüm dosyalar yalnızca kendi bilgisayarınızın belleğinde işlenir.</p>
        </div>
      </footer>
    </div>
  );
}
