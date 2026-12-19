import test from "node:test";
import assert from "node:assert/strict";
import { claveDia, validarNota, agregarNota, eliminarNota, notasDelDia, diasConNotas, normalizarNotas } from "../js/notas.js";

test("claveDia usa la fecha local con ceros a la izquierda", () => {
  assert.equal(claveDia(new Date(2026, 0, 5, 10)), "2026-01-05");
});

test("valida notas vacías y demasiado largas", () => {
  assert.equal(validarNota("").ok, false);
  assert.equal(validarNota("  \n ").ok, false);
  assert.equal(validarNota("x".repeat(501)).ok, false);
  assert.equal(validarNota(" Idea ").texto, "Idea");
});

test("agrega notas del día y conserva saltos de línea internos", () => {
  const hoy = new Date(2026, 11, 19, 9);
  const r = agregarNota([], "Primera línea\nSegunda", hoy, "n1");
  assert.equal(r.ok, true);
  assert.equal(r.nota.dia, "2026-12-19");
  assert.match(r.nota.texto, /\n/);
});

test("filtra por día, lista días y elimina", () => {
  let lista = agregarNota([], "Hoy", new Date(2026, 11, 19), "a").lista;
  lista = agregarNota(lista, "Ayer", new Date(2026, 11, 18), "b").lista;
  assert.deepEqual(notasDelDia(lista, "2026-12-18").map((n) => n.id), ["b"]);
  assert.deepEqual(diasConNotas(lista), ["2026-12-19", "2026-12-18"]);
  assert.deepEqual(eliminarNota(lista, "a").map((n) => n.id), ["b"]);
});

test("normaliza notas dañadas", () => {
  assert.deepEqual(normalizarNotas({}), []);
  const r = normalizarNotas([null, { id: "x", texto: "t", creada: new Date(2026, 5, 1).getTime() }]);
  assert.equal(r.length, 1);
  assert.equal(r[0].dia, "2026-06-01");
});
