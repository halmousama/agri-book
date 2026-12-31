#!/usr/bin/env node
/**
 * Regenerates src/common/science/chapterSimulators.ts by scanning chapter files
 * for imports of simulator components.
 *
 * Usage: node tools/generate-chapter-simulators.mjs
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const OUT = join(SRC, "common", "science", "chapterSimulators.ts");

const CHAPTER_RE = /^Chapter(\d+)\.tsx$/;
const SIM_IMPORT_RE =
  /import\s+(?:type\s+)?(?:[\w*]+\s*,\s*)?(?:\{([^}]*)\}|(\w+))\s+from\s+["'][^"']*\/simulators\/([^"']+)["'];?/g;

const bookIdForDir = (booksRoot, dirName) => {
  if (booksRoot === join(SRC, "books") && dirName === "sea-book") return "book-sea";
  return dirName;
};

const collectChapterFiles = () => {
  const files = [];
  for (const rootName of ["handbook", "books"]) {
    const root = join(SRC, rootName);
    if (!existsSync(root)) continue;
    for (const bookDir of readdirSync(root, { withFileTypes: true })) {
      if (!bookDir.isDirectory()) continue;
      const chaptersDir = join(root, bookDir.name, "chapters");
      if (!existsSync(chaptersDir)) continue;
      for (const file of readdirSync(chaptersDir, { withFileTypes: true })) {
        const match = file.isFile() ? CHAPTER_RE.exec(file.name) : null;
        if (!match) continue;
        files.push({
          path: join(chaptersDir, file.name),
          key: `${bookIdForDir(root, bookDir.name)}/chapter${match[1]}`,
        });
      }
    }
  }
  return files;
};

const extractSimulatorNames = (source) => {
  const names = [];
  for (const match of source.matchAll(SIM_IMPORT_RE)) {
    const [, named, defaultName] = match;
    if (named) {
      for (const part of named.split(",")) {
        const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
        if (name) names.push(name);
      }
    } else if (defaultName) {
      names.push(defaultName.trim());
    }
  }
  return names;
};

const chapters = collectChapterFiles().sort((a, b) => a.key.localeCompare(b.key));
const mapping = new Map();
for (const chapter of chapters) {
  const source = readFileSync(chapter.path, "utf8");
  mapping.set(chapter.key, extractSimulatorNames(source));
}

const lines = [
  "// Auto-generated mapping: chapter route -> simulator component files. Regenerate with: node tools/generate-chapter-simulators.mjs",
  "export const CHAPTER_SIMULATORS: Record<string, string[]> = {",
];
for (const key of [...mapping.keys()].sort()) {
  const names = mapping.get(key) ?? [];
  lines.push(`  ${JSON.stringify(key)}: [${names.map((name) => JSON.stringify(name)).join(", ")}],`);
}
lines.push("};", "");

const next = lines.join("\n");
const previous = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
if (previous === next) {
  console.log(`Unchanged: ${relative(ROOT, OUT)} (${mapping.size} chapters)`);
} else {
  writeFileSync(OUT, next, "utf8");
  console.log(`Wrote ${relative(ROOT, OUT)} (${mapping.size} chapters)`);
}
