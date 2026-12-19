// Módulo de tareas: lógica pura, sin DOM.
import { crearId } from "./almacenamiento.js";

export const LIMITE_TITULO = 120;
export const FILTROS = ["todas", "pendientes", "completadas"];

export function validarTitulo(texto) {
  const titulo = String(texto ?? "").replace(/\s+/g, " ").trim();
  if (titulo === "") return { ok: false, error: "Escribe el título de la tarea." };
  if (titulo.length > LIMITE_TITULO) return { ok: false, error: "El título admite máximo " + LIMITE_TITULO + " caracteres." };
  return { ok: true, titulo };
}

export function crearTarea(texto, ahora = Date.now(), id = crearId()) {
  const v = validarTitulo(texto);
  if (!v.ok) return v;
  return { ok: true, tarea: { id, titulo: v.titulo, completada: false, creada: ahora } };
}

export function agregarTarea(lista, texto, ahora, id) {
  const r = crearTarea(texto, ahora, id);
  if (!r.ok) return r;
  const repetida = lista.some((t) => !t.completada && t.titulo.toLowerCase() === r.tarea.titulo.toLowerCase());
  if (repetida) return { ok: false, error: "Ya tienes una tarea pendiente con ese título." };
  return { ok: true, lista: [r.tarea, ...lista], tarea: r.tarea };
}

export function alternarTarea(lista, id) {
  return lista.map((t) => (t.id === id ? { ...t, completada: !t.completada } : t));
}

export function eliminarTarea(lista, id) {
  return lista.filter((t) => t.id !== id);
}

export function filtrarTareas(lista, filtro) {
  if (filtro === "pendientes") return lista.filter((t) => !t.completada);
  if (filtro === "completadas") return lista.filter((t) => t.completada);
  return [...lista];
}

export function contarPendientes(lista) {
  return lista.filter((t) => !t.completada).length;
}

/** Limpia datos leídos del almacenamiento: descarta elementos con forma inválida. */
export function normalizarTareas(datos) {
  if (!Array.isArray(datos)) return [];
  return datos
    .filter((t) => t && typeof t === "object" && typeof t.id === "string" && typeof t.titulo === "string")
    .map((t) => ({ id: t.id, titulo: t.titulo, completada: Boolean(t.completada), creada: Number(t.creada) || 0 }));
}
