import { Suspense, lazy, useEffect, useRef, type ComponentType, type LazyExoticComponent } from 'react';
import { Routes, Route, useLocation, Navigate, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ScrollToTop from '../common/components/ScrollToTop';
import App from '../App';
import { MasterLayout } from '../common/components/layout/MasterLayout';
import { ErrorBoundary } from '../common/components/ErrorBoundary';
import { MistakesLab } from '../common/components/science/MistakesLab.tsx';
import { BOOKS, SEA_BOOKS, FARM_BOOKS } from '../common/constants/books';
import { SkipLink } from '../common/components/SkipLink.tsx';
import type { Book } from '../common/types/book';

type LazyRouteComponent = LazyExoticComponent<ComponentType>;
type RouteLoader = () => Promise<{ default: ComponentType }>;

const lazyComponents: Record<string, LazyRouteComponent> = {};
const registerLazy = (path: string, loader: () => Promise<unknown>) => {
  lazyComponents[path] = lazy(loader as unknown as RouteLoader);
};

const handbookIntros = import.meta.glob('../handbook/*/index.tsx');
const handbookChapters = import.meta.glob('../handbook/*/chapters/*.tsx');
const seaIntros = import.meta.glob('../books/sea-book/index.tsx');
const seaChapters = import.meta.glob('../books/sea-book/chapters/*.tsx');
const farmIntros = import.meta.glob('../books/book-03-living-farm/index.tsx');
const farmChapters = import.meta.glob('../books/book-03-living-farm/chapters/*.tsx');

Object.entries(handbookIntros).forEach(([path, loader]) => {
  registerLazy(path, loader);
});
Object.entries(handbookChapters).forEach(([path, loader]) => {
  registerLazy(path, loader);
});
Object.entries(seaIntros).forEach(([path, loader]) => {
  registerLazy(path, loader);
});
Object.entries(seaChapters).forEach(([path, loader]) => {
  registerLazy(path, loader);
});
Object.entries(farmIntros).forEach(([path, loader]) => {
  registerLazy(path, loader);
});
Object.entries(farmChapters).forEach(([path, loader]) => {
  registerLazy(path, loader);
});

const ALL_BOOKS: Book[] = [
  ...Object.values(BOOKS),
  ...Object.values(SEA_BOOKS),
  ...Object.values(FARM_BOOKS),
];

function resolveTitle(pathname: string): string {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  if (cleanPath === '/') return 'المكتبة العلمية | AgriBooks';
  if (cleanPath === '/mistakes') return 'معمل الأخطاء الشائعة | AgriBooks';

  const [, libraryId, bookId, chapterId] = cleanPath.split('/');
  if (!libraryId || !bookId) return 'الصفحة غير موجودة | AgriBooks';

  const book = ALL_BOOKS.find((entry) => entry.id === bookId);
  if (book && (libraryId === 'agri' || libraryId === 'sea' || libraryId === 'farm')) {
    if (!chapterId) {
      return `${book.title} | AgriBooks`;
    }
    const chapter = book.chapters.find((item) => item.id === chapterId);
    if (chapter) {
      return `الفصل: ${chapter.title} | ${book.title} — AgriBooks`;
    }
  }
  return 'الصفحة غير موجودة | AgriBooks';
}

const NotFoundPage = () => (
  <>
    <SkipLink />
    <main id="main-scroll-container" tabIndex={-1} className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-center font-cairo focus:outline-none dark:bg-slate-950">
      <div>
        <h1 className="mb-4 text-6xl font-extrabold text-slate-500 dark:text-slate-400">404</h1>
        <p className="mb-2 text-xl font-bold text-slate-800 dark:text-slate-100">هذه الصفحة غير موجودة!</p>
        <p className="mb-8 text-slate-600 dark:text-slate-300">عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p>
        <Link
          to="/"
          className="inline-block rounded-lg bg-emerald-700 px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          العودة إلى المكتبة
        </Link>
      </div>
    </main>
  </>
);

export const AppRouter = () => {
  const location = useLocation();
  const previousPathRef = useRef(location.pathname);

  useEffect(() => {
    document.title = resolveTitle(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (previousPathRef.current === location.pathname) return;
    previousPathRef.current = location.pathname;

    let cancelled = false;
    let attempts = 0;
    let frame = 0;

    const focusMain = () => {
      if (cancelled) return;
      const main = document.querySelector('main');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
        return;
      }
      if (attempts++ < 30) {
        frame = requestAnimationFrame(focusMain);
      }
    };

    frame = requestAnimationFrame(focusMain);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={
      <div className="flex h-screen items-center justify-center font-cairo">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
          <p className="text-blue-700 font-bold animate-pulse">جاري تحميل المنصة...</p>
        </div>
      </div>
    }>
      <ErrorBoundary>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname.split('/')[1] || 'home'}>

          {/* Library Home */}
          <Route path="/" element={<App />} />

          {/* Mistakes Lab (standalone) */}
          <Route path="/mistakes" element={<MistakesLab />} />

          {/* Redirect bare library paths */}
          <Route path="/agri" element={<Navigate to="/agri/book-01-nature-logic" replace />} />
          <Route path="/sea" element={<Navigate to="/sea/book-sea" replace />} />
          <Route path="/farm" element={<Navigate to="/farm/book-03-living-farm" replace />} />

          {/* Agri Books (5 books from handbook/) */}
          {Object.values(BOOKS).map((book) => (
            <Route key={book.id} path={`/agri/${book.id}`} element={<MasterLayout />}>
              <Route
                index
                element={(() => {
                  const Intro = lazyComponents[`../handbook/${book.id}/index.tsx`];
                  return Intro ? <Intro /> : <div>مقدمة غير موجودة</div>;
                })()}
              />
              {book.chapters.map((chapter) => {
                const fileId = chapter.id.charAt(0).toUpperCase() + chapter.id.slice(1);
                const chapterPath = `../handbook/${book.id}/chapters/${fileId}.tsx`;
                const ChapterComp = lazyComponents[chapterPath];
                return (
                  <Route
                    key={chapter.id}
                    path={chapter.id}
                    element={ChapterComp ? <ChapterComp /> : <div>فصل غير موجود</div>}
                  />
                );
              })}
            </Route>
          ))}

          {/* Sea Book (single book from books/sea-book/) */}
          {Object.values(SEA_BOOKS).map((book) => (
            <Route key={book.id} path={`/sea/${book.id}`} element={<MasterLayout />}>
              <Route
                index
                element={(() => {
                  const Intro = lazyComponents[`../books/sea-book/index.tsx`];
                  return Intro ? <Intro /> : <div>مقدمة غير موجودة</div>;
                })()}
              />
              {book.chapters.map((chapter) => {
                const fileId = chapter.id.charAt(0).toUpperCase() + chapter.id.slice(1);
                const chapterPath = `../books/sea-book/chapters/${fileId}.tsx`;
                const ChapterComp = lazyComponents[chapterPath];
                return (
                  <Route
                    key={chapter.id}
                    path={chapter.id}
                    element={ChapterComp ? <ChapterComp /> : <div>فصل غير موجود</div>}
                  />
                );
              })}
            </Route>
          ))}

          {/* Farm Book (standalone SmartFarm book) */}
          {Object.values(FARM_BOOKS).map((book) => (
            <Route key={book.id} path={`/farm/${book.id}`} element={<MasterLayout />}>
              <Route
                index
                element={(() => {
                  const Intro = lazyComponents[`../books/book-03-living-farm/index.tsx`];
                  return Intro ? <Intro /> : <div>مقدمة غير موجودة</div>;
                })()}
              />
              {book.chapters.map((chapter) => {
                const fileId = chapter.id.charAt(0).toUpperCase() + chapter.id.slice(1);
                const chapterPath = `../books/book-03-living-farm/chapters/${fileId}.tsx`;
                const ChapterComp = lazyComponents[chapterPath];
                return (
                  <Route
                    key={chapter.id}
                    path={chapter.id}
                    element={ChapterComp ? <ChapterComp /> : <div>فصل غير موجود</div>}
                  />
                );
              })}
            </Route>
          ))}

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </ErrorBoundary>
    </Suspense>
    </>
  );
};
