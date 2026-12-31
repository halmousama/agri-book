import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOOKS, FARM_BOOKS, SEA_BOOKS } from "../src/common/constants/books.ts";
import { CHAPTER_NOTES } from "../src/common/science/chapterSources.ts";
import { SIMULATOR_NOTES } from "../src/common/science/simulatorNotes.ts";
import { MISCONCEPTIONS } from "../src/common/science/misconceptions.ts";
import { CHAPTER_SIMULATORS } from "../src/common/science/chapterSimulators.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIMULATOR_DIR = path.join(ROOT, "src/common/simulators");

function uniqueChapterIds(): string[] {
  const ids = new Set<string>();
  const allBooks = [
    ...Object.entries(BOOKS),
    ...Object.entries(SEA_BOOKS),
    ...Object.entries(FARM_BOOKS),
  ];
  for (const [bookId, book] of allBooks) {
    for (const ch of book.chapters ?? []) ids.add(`${bookId}/${ch.id}`);
    for (const section of book.sections ?? []) {
      for (const ch of section.chapters ?? []) ids.add(`${bookId}/${ch.id}`);
    }
  }
  return [...ids];
}

test("chapter sources cover exactly the 72 chapters in all three libraries", () => {
  const chapterIds = uniqueChapterIds();
  assert.equal(chapterIds.length, 72);
  const noteIds = Object.keys(CHAPTER_NOTES);
  assert.equal(noteIds.length, 72);
  assert.deepEqual([...noteIds].sort(), [...chapterIds].sort());

  const allowed = new Set(["scientific", "illustrative", "field"]);
  for (const [id, note] of Object.entries(CHAPTER_NOTES)) {
    assert.ok(allowed.has(note.confidence), `${id} has invalid confidence`);
    assert.ok(Array.isArray(note.sources) && note.sources.length > 0, `${id} has no sources`);
    for (const source of note.sources) {
      assert.ok(typeof source === "string" && source.trim().length > 0, `${id} has empty source`);
    }
  }
});

test("simulator notes cover all 68 simulators and their files exist", () => {
  const referencedSims = new Set(Object.values(CHAPTER_SIMULATORS).flat());
  assert.equal(referencedSims.size, 68);
  const noteKeys = Object.keys(SIMULATOR_NOTES);
  assert.equal(noteKeys.length, 68);
  assert.deepEqual([...noteKeys].sort(), [...referencedSims].sort());

  for (const [name, note] of Object.entries(SIMULATOR_NOTES)) {
    assert.ok(fs.existsSync(path.join(SIMULATOR_DIR, `${name}.tsx`)), `missing file ${name}.tsx`);
    for (const field of ["name", "purpose", "units", "assumptions", "limits"] as const) {
      assert.ok(note[field] && note[field].trim().length > 0, `${name} missing ${field}`);
    }
  }

  const files = fs
    .readdirSync(SIMULATOR_DIR)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.replace(/\.tsx$/, ""));
  assert.equal(files.length, 68);
  assert.deepEqual([...files].sort(), [...referencedSims].sort());
});

test("chapter simulator map only references real chapters and real simulator files", () => {
  const chapterIds = new Set(uniqueChapterIds());
  const simulatorFiles = new Set(
    fs.readdirSync(SIMULATOR_DIR).filter((file) => file.endsWith(".tsx")).map((file) => file.replace(/\.tsx$/, "")),
  );
  const keys = Object.keys(CHAPTER_SIMULATORS);
  assert.equal(keys.length, 72);
  for (const key of keys) {
    assert.ok(chapterIds.has(key), `chapter simulator key not found in books: ${key}`);
    const sims = CHAPTER_SIMULATORS[key];
    assert.ok(Array.isArray(sims), `${key} must map to an array`);
    for (const sim of sims) {
      assert.ok(simulatorFiles.has(sim), `missing simulator file for ${key}: ${sim}.tsx`);
    }
  }
});

test("misconceptions have unique ids and non-empty content", () => {
  assert.equal(MISCONCEPTIONS.length, 44);
  const ids = new Set<string>();
  for (const item of MISCONCEPTIONS) {
    assert.ok(item.id.trim().length > 0, "empty misconception id");
    assert.ok(!ids.has(item.id), `duplicate misconception id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.category.trim().length > 0, `${item.id} missing category`);
    assert.ok(item.wrong.trim().length > 0, `${item.id} missing wrong text`);
    assert.ok(item.right.trim().length > 0, `${item.id} missing right text`);
  }
});
