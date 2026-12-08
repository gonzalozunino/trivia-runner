import { test } from "node:test";
import assert from "node:assert/strict";
import { BANCO } from "../topics/banco-6to-grado.js";
import { SUBJECTS } from "../topics/subjects.js";

test("every bank question is well formed and cites its source", () => {
  const materias = new Set(SUBJECTS.map(s => s.name));
  assert.equal(new Set(BANCO.map(q => q.id)).size, BANCO.length, "ids are unique");
  assert.equal(new Set(BANCO.map(q => q.pregunta)).size, BANCO.length, "questions are not repeated");
  for (const q of BANCO) {
    assert.ok(materias.has(q.materia), `${q.id}: materia ${q.materia}`);
    assert.ok([1, 2, 3].includes(q.dificultad), `${q.id}: dificultad`);
    assert.equal(q.opciones.length, 4, `${q.id}: 4 opciones`);
    assert.equal(new Set(q.opciones).size, 4, `${q.id}: opciones distintas`);
    assert.ok(Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < 4, `${q.id}: correcta`);
    assert.ok(q.explicacion && Number.isInteger(q.curricula_pagina), `${q.id}: explicación y página`);
    assert.ok(q.fuente && /^https:\/\//.test(q.fuente_url), `${q.id}: fuente`);
  }
});
