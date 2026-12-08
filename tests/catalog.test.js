import { test } from "node:test";
import assert from "node:assert/strict";
import { TOPICS, SUBJECTS } from "../topics/index.js";
import { validateCatalog, topicsOfSubject } from "../src/topic/validateCatalog.js";
import { allTopics } from "./helpers.js";

test("the catalog is valid", () => {
  assert.deepEqual(validateCatalog({ topics: TOPICS, subjects: SUBJECTS }), []);
});

test("every topic folder is in the catalog", async () => {
  const inCatalog = new Set(TOPICS.map(t => t.id));
  for (const [id] of await allTopics()) assert.ok(inCatalog.has(id), `topics/${id} is missing from topics/index.js`);
});

test("every topic belongs to exactly one subject of the catalog", () => {
  const counted = SUBJECTS.flatMap(s => topicsOfSubject(TOPICS, s.id));
  assert.equal(counted.length, TOPICS.length);
});

test("a single-topic build needs no subjects", () => {
  assert.deepEqual(validateCatalog({ topics: [TOPICS[0]], subjects: [] }), []);
});

test("the catalog validator explains what is wrong", () => {
  const errors = validateCatalog({
    topics: [{ id: "a", area: "nada" }, { id: "a", area: "mate" }],
    subjects: [{ id: "mate", name: "Matemática", emoji: "🔢" }, { id: "mate", name: "", emoji: "" }],
  }).join("\n");
  for (const fragment of ['"area"', "repetido en el catálogo", "id está repetido", '"name"', '"emoji"']) {
    assert.ok(errors.includes(fragment), `missing error about ${fragment}:\n${errors}`);
  }
  assert.deepEqual(validateCatalog({ topics: [], subjects: [] }), ["El catálogo no tiene temas."]);
});
