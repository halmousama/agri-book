import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Lightbulb,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { MISCONCEPTIONS, type Misconception } from "../../science/misconceptions.ts";
import { CHAPTER_NOTES } from "../../science/chapterSources.ts";
import { ThemeToggle } from "../ui/ThemeToggle.tsx";
import { SkipLink } from "../SkipLink.tsx";
import { cn } from "../../utils/cn.ts";

const WHERE_BOOKS: Record<string, { library: string; id: string }> = {
  "منطق الطبيعة": { library: "/agri", id: "book-01-nature-logic" },
  "العدة العلمية": { library: "/agri", id: "book-02-science-toolbox" },
  "هندسة الأنظمة": { library: "/agri", id: "book-03-systems-engineering" },
  "الآلات والذكاء": { library: "/agri", id: "book-04-hardware-ai" },
  "الأنظمة المتكاملة": { library: "/agri", id: "book-05-ecosystems-export" },
  البحر: { library: "/sea", id: "book-sea" },
  "المزرعة الحية": { library: "/farm", id: "book-03-living-farm" },
};

function getChapterReference(where?: string) {
  if (!where) return null;
  const bookLabel = where.split("/")[0]?.trim();
  const book = WHERE_BOOKS[bookLabel];
  const chapterNumber = where.match(/\d+/)?.[0];
  if (!book || !chapterNumber) return null;
  const chapterId = `chapter${chapterNumber.padStart(2, "0")}`;
  const note = CHAPTER_NOTES[`${book.id}/${chapterId}`];
  let sourceUrl: string | undefined;
  for (const source of note?.sources ?? []) {
    const url = source.match(/https?:\/\/[^\s)]+/)?.[0]?.replace(/[.,;]+$/, "");
    if (url) {
      sourceUrl = url;
      break;
    }
  }
  return {
    to: `${book.library}/${book.id}/${chapterId}`,
    sourceUrl,
  };
}

const ALL_MISCONCEPTIONS: Misconception[] = MISCONCEPTIONS;

const ALL_CATEGORIES = "all";

function matchesQuery(item: Misconception, query: string) {
  if (!query) return true;
  const haystack = [item.wrong, item.right, item.where, item.category]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export function MistakesLab() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          ALL_MISCONCEPTIONS.map((item) => item.category?.trim() || "عام"),
        ),
      ),
    [],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      ALL_MISCONCEPTIONS.filter((item) => {
        const itemCategory = item.category?.trim() || "عام";
        if (category !== ALL_CATEGORIES && itemCategory !== category) {
          return false;
        }
        return matchesQuery(item, normalizedQuery);
      }),
    [category, normalizedQuery],
  );

  const grouped = useMemo(() => {
    const groups = new Map<string, Misconception[]>();
    filtered.forEach((item) => {
      const itemCategory = item.category?.trim() || "عام";
      const bucket = groups.get(itemCategory);
      if (bucket) {
        bucket.push(item);
      } else {
        groups.set(itemCategory, [item]);
      }
    });
    return Array.from(groups.entries());
  }, [filtered]);

  const resetFilters = () => {
    setQuery("");
    setCategory(ALL_CATEGORIES);
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-surface-50 font-cairo text-slate-900 selection:bg-amber-100 dark:bg-slate-950 dark:text-slate-100 dark:selection:bg-amber-900/40"
    >
      <SkipLink />
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300"
          >
            <ArrowRight size={18} aria-hidden="true" />
            العودة إلى المكتبة
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-scroll-container" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 focus:outline-none sm:px-6 sm:py-12">
        <section className="mb-8 text-center">
          <div className="mx-auto mb-4 inline-flex rounded-2xl bg-amber-100 p-3 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:ring-amber-800">
            <Lightbulb size={28} aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
            معمل الأخطاء الشائعة
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
            مراجعة سريعة لأكثر التصورات الخاطئة انتشاراً في العلوم الزراعية والبحرية،
            مع التصحيح العلمي ومكان ورود الفكرة في الكتاب.
          </p>
          <p className="mt-3 text-xs font-bold text-slate-500 dark:text-slate-400">
            {ALL_MISCONCEPTIONS.length} تصوراً موزعة على {categories.length} فئة
          </p>
        </section>

        <section
          role="search"
          aria-label="البحث والتصفية"
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <label htmlFor="mistakes-search" className="sr-only">
            ابحث في الأخطاء الشائعة
          </label>
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            />
            <input
              id="mistakes-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن تصور أو تصحيح أو موضوع..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-10 ps-10 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-500 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:bg-slate-950 dark:focus:ring-emerald-900/60"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="تصفية حسب الفئة"
            className="mt-4 flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => setCategory(ALL_CATEGORIES)}
              aria-pressed={category === ALL_CATEGORIES}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                category === ALL_CATEGORIES
                  ? "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800 dark:border-emerald-600 dark:bg-emerald-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300",
              )}
            >
              الكل
            </button>
            {categories.map((itemCategory) => {
              const isActive = category === itemCategory;
              return (
                <button
                  key={itemCategory}
                  type="button"
                  onClick={() => setCategory(itemCategory)}
                  aria-pressed={isActive}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                    isActive
                      ? "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800 dark:border-emerald-600 dark:bg-emerald-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300",
                  )}
                >
                  {itemCategory}
                </button>
              );
            })}
          </div>
        </section>

        <p
          aria-live="polite"
          className="mb-5 text-sm font-bold text-slate-500 dark:text-slate-400"
        >
          عرض {filtered.length} من {ALL_MISCONCEPTIONS.length} تصوراً
        </p>

        {grouped.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/40">
            <Search
              size={32}
              aria-hidden="true"
              className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
            />
            <p className="text-base font-bold text-slate-700 dark:text-slate-200">
              لا توجد نتائج مطابقة
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              جرّب كلمة بحث أخرى أو اعرض جميع الفئات.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
            >
              <X size={16} aria-hidden="true" />
              مسح البحث والتصفية
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {grouped.map(([groupCategory, items]) => (
              <section key={groupCategory} aria-label={groupCategory}>
                <div className="mb-4 flex items-center gap-3">
                  <h2 className="text-xl font-extrabold text-slate-800 sm:text-2xl dark:text-slate-100">
                    {groupCategory}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {items.length}
                  </span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 dark:border-rose-900/60 dark:bg-rose-950/30">
                        <AlertTriangle
                          size={20}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-rose-600 dark:text-rose-400"
                        />
                        <div className="min-w-0">
                          <h3 className="mb-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                            التصور الشائع
                          </h3>
                          <p className="break-words text-base leading-8 text-slate-800 dark:text-slate-100">
                            {item.wrong}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                        <ShieldCheck
                          size={20}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <div className="min-w-0">
                          <h3 className="mb-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            التصحيح العلمي
                          </h3>
                          <p className="break-words text-base leading-8 text-slate-800 dark:text-slate-100">
                            {item.right}
                          </p>
                        </div>
                      </div>

                      {item.where && (
                        <p className="mt-auto flex items-start gap-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                          <MapPin
                            size={14}
                            aria-hidden="true"
                            className="mt-1 shrink-0"
                          />
                          <span className="min-w-0 break-words">
                            <span className="font-bold text-slate-600 dark:text-slate-300">
                              أين تجده:{" "}
                            </span>
                            {item.where}
                          </span>
                        </p>
                      )}

                      {(() => {
                        const reference = getChapterReference(item.where);
                        if (!reference) return null;
                        return (
                          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                            <Link
                              to={reference.to}
                              className="rounded-md text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition-colors hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-100"
                            >
                              راجع الفصل كاملاً ←
                            </Link>
                            {reference.sourceUrl && (
                              <a
                                href={reference.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-md text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
                              >
                                المصدر العلمي ↗
                              </a>
                            )}
                          </div>
                        );
                      })()}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <footer className="mt-14 flex flex-col items-center gap-3 border-t border-slate-200 pt-8 text-center dark:border-slate-800">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
          >
            <BookOpen size={18} aria-hidden="true" />
            العودة إلى المكتبة
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            العلم يبدأ بتصحيح التصور الخاطئ.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default MistakesLab;
