import test from "node:test";
import assert from "node:assert/strict";
import { validarTitulo, agregarTarea, alternarTarea, eliminarTarea, filtrarTareas, contarPendientes, normalizarTareas } from "../js/tareas.js";
import { crearAlmacenamiento } from "../js/almacenamiento.js";

test("valida títulos: vacío, espacios y límite", () => {
  assert.equal(validarTitulo("").ok, false);
  assert.equal(validarTitulo("    ").ok, false);
  assert.equal(validarTitulo("a".repeat(121)).ok, false);
  assert.deepEqual(validarTitulo("  Leer   capítulo  3 "), { ok: true, titulo: "Leer capítulo 3" });
});

test("agrega tareas al inicio sin modificar la lista original", () => {
  const original = [];
  const r = agregarTarea(original, "Estudiar", 1, "t1");
  assert.equal(r.ok, true);
  assert.equal(original.length, 0);
  assert.equal(r.lista[0].id, "t1");
  assert.equal(r.lista[0].completada, false);
});

test("rechaza tareas pendientes duplicadas", () => {
  const { lista } = agregarTarea([], "Estudiar", 1, "t1");
  const r = agregarTarea(lista, "estudiar", 2, "t2");
  assert.equal(r.ok, false);
  assert.match(r.error, /pendiente/);
});

test("alterna, elimina, filtra y cuenta", () => {
  let lista = agregarTarea([], "A", 1, "a").lista;
  lista = agregarTarea(lista, "B", 2, "b").lista;
  lista = alternarTarea(lista, "a");
  assert.equal(contarPendientes(lista), 1);
  assert.deepEqual(filtrarTareas(lista, "completadas").map((t) => t.id), ["a"]);
  assert.deepEqual(filtrarTareas(lista, "pendientes").map((t) => t.id), ["b"]);
  assert.equal(filtrarTareas(lista, "todas").length, 2);
  assert.deepEqual(eliminarTarea(lista, "b").map((t) => t.id), ["a"]);
});

test("normaliza datos dañados del almacenamiento", () => {
  assert.deepEqual(normalizarTareas("texto"), []);
  assert.deepEqual(normalizarTareas([null, { id: 1 }, { id: "x", titulo: "Ok", completada: 1 }]), [
    { id: "x", titulo: "Ok", completada: true, creada: 0 },
  ]);
});

function storageFalso() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test("almacenamiento guarda, lee y tolera JSON dañado", () => {
  const s = storageFalso();
  const a = crearAlmacenamiento("k", [], s);
  assert.deepEqual(a.leer(), []);
  a.guardar([{ id: "1" }]);
  assert.deepEqual(a.leer(), [{ id: "1" }]);
  s.setItem("k", "{roto");
  assert.deepEqual(a.leer(), []);
  const sinStorage = crearAlmacenamiento("k", [], null);
  sinStorage.guardar([1]);
  assert.deepEqual(sinStorage.leer(), [1]);
});
