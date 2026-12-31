import type { MouseEvent } from "react";

const TARGET_ID = "main-scroll-container";

export function SkipLink() {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(TARGET_ID);
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <a
      href={`#${TARGET_ID}`}
      onClick={handleClick}
      className="skip-link sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:rounded-lg focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
    >
      تخطي إلى المحتوى
    </a>
  );
}
