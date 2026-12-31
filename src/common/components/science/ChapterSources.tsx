import { BookMarked, ChevronDown, FlaskConical } from "lucide-react";
import { CHAPTER_NOTES } from "../../science/chapterSources.ts";
import { SIMULATOR_NOTES } from "../../science/simulatorNotes.ts";
import { CHAPTER_SIMULATORS } from "../../science/chapterSimulators.ts";
import { cn } from "../../utils/cn.ts";

type Confidence = "scientific" | "illustrative" | "field";

const CONFIDENCE_META: Record<
  Confidence,
  { label: string; badge: string; dot: string }
> = {
  scientific: {
    label: "علمي راسخ",
    badge:
      "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  illustrative: {
    label: "نموذج/مثال توضيحي",
    badge:
      "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700",
    dot: "bg-amber-600 dark:bg-amber-400",
  },
  field: {
    label: "ممارسة ميدانية/تقريبية",
    badge:
      "bg-sky-50 text-sky-900 border-sky-300 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-700",
    dot: "bg-sky-600 dark:bg-sky-400",
  },
};

const CONFIDENCE_ORDER: Confidence[] = ["scientific", "illustrative", "field"];

function confidenceMeta(value: string | undefined) {
  if (value && CONFIDENCE_ORDER.includes(value as Confidence)) {
    return CONFIDENCE_META[value as Confidence];
  }
  return null;
}

const URL_SPLIT_PATTERN = /(https?:\/\/[^\s]+)/gi;
const URL_TEST_PATTERN = /^https?:\/\//i;

function SourceLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      dir="ltr"
      className="inline-block max-w-full break-all text-right underline decoration-slate-300 underline-offset-4 hover:text-emerald-700 dark:hover:text-emerald-400"
    >
      {url}
    </a>
  );
}

function SourceItem({ source }: { source: string }) {
  const text = source.trim();
  const parts = text.split(URL_SPLIT_PATTERN);
  if (parts.length === 1) {
    return <span className="break-words">{text}</span>;
  }
  return (
    <span className="break-words">
      {parts.map((part, index) =>
        URL_TEST_PATTERN.test(part) ? (
          <SourceLink key={index} url={part} />
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </span>
  );
}

function GuideField({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="mb-0.5 text-xs font-bold text-slate-500 dark:text-slate-400">
        {label}
      </dt>
      <dd className="whitespace-pre-line break-words text-sm leading-7 text-slate-700 dark:text-slate-200">
        {value}
      </dd>
    </div>
  );
}

export interface ChapterSourcesProps {
  bookId?: string;
  chapterId?: string;
}

/**
 * Collapsible scientific-transparency footer shown under every chapter:
 * confidence level, chapter assumptions, references and one model card per
 * simulator used by the chapter.
 */
export function ChapterSources({ bookId, chapterId }: ChapterSourcesProps) {
  if (!bookId || !chapterId) return null;

  const key = `${bookId}/${chapterId}`;
  const note = CHAPTER_NOTES[key];
  const confidence = confidenceMeta(note?.confidence);
  const assumptions = note?.assumptions?.trim();
  const sources = Array.isArray(note?.sources) ? note.sources.filter(Boolean) : [];

  const simulators = (CHAPTER_SIMULATORS[key] ?? []).flatMap((simulator) => {
    const simulatorNote = SIMULATOR_NOTES[simulator];
    return simulatorNote ? [{ simulator, note: simulatorNote }] : [];
  });

  if (!note && simulators.length === 0) return null;

  return (
    <section
      dir="rtl"
      aria-label="المصادر والشفافية العلمية"
      className="mx-auto w-full max-w-4xl px-6 pb-16"
    >
      <details className="group/main overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/50">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-4 py-3 text-slate-700 transition-colors hover:bg-slate-100/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 sm:px-5 dark:text-slate-200 dark:hover:bg-slate-800/60 [&::-webkit-details-marker]:hidden">
          <BookMarked
            size={18}
            className="shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span className="text-sm font-bold">المصادر والشفافية العلمية</span>
          {confidence && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold",
                confidence.badge,
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 shrink-0 rounded-full", confidence.dot)}
                aria-hidden="true"
              />
              {confidence.label}
            </span>
          )}
          <ChevronDown
            size={18}
            className="ms-auto shrink-0 text-slate-400 transition-transform duration-200 group-open/main:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="space-y-5 border-t border-slate-200 px-4 py-5 sm:px-5 dark:border-slate-800">
          {assumptions && (
            <div>
              <h2 className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                افتراضات الفصل
              </h2>
              <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-600 dark:text-slate-300">
                {assumptions}
              </p>
            </div>
          )}

          {sources.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                مراجع ومصادر
              </h2>
              <ol className="list-decimal space-y-1.5 ps-5 text-sm leading-7 text-slate-600 marker:text-slate-400 dark:text-slate-300">
                {sources.map((source: string, index: number) => (
                  <li key={index} className="min-w-0">
                    <SourceItem source={source} />
                  </li>
                ))}
              </ol>
            </div>
          )}

          {simulators.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                بطاقات النماذج والمحاكيات
              </h2>
              <div className="space-y-2">
                {simulators.map(({ simulator, note: simNote }) => (
                  <details
                    key={simulator}
                    className="group/model overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 dark:text-slate-200 dark:hover:bg-slate-800/60 [&::-webkit-details-marker]:hidden">
                      <FlaskConical
                        size={16}
                        className="shrink-0 text-sky-600 dark:text-sky-400"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words">
                        بطاقة النموذج: {simNote.name || simulator}
                      </span>
                      <ChevronDown
                        size={16}
                        className="ms-auto shrink-0 text-slate-400 transition-transform duration-200 group-open/model:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-slate-100 px-4 py-4 dark:border-slate-800">
                      <GuideField label="الغرض من النموذج" value={simNote.purpose} />
                      <GuideField label="الوحدات" value={simNote.units} />
                      <GuideField label="الافتراضات" value={simNote.assumptions} />
                      <GuideField label="حدود النموذج" value={simNote.limits} />
                      <GuideField label="المصدر" value={simNote.source} />
                    </dl>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>
    </section>
  );
}

export default ChapterSources;
