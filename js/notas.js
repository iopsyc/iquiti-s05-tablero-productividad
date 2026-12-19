// Módulo de notas diarias: lógica pura, sin DOM.
import { crearId } from "./almacenamiento.js";

export const LIMITE_NOTA = 500;

export function claveDia(fecha = new Date()) {
  const d = fecha instanceof Date ? fecha : new Date(fecha);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

export function validarNota(texto) {
  const nota = String(texto ?? "").trim();
  if (nota === "") return { ok: false, error: "Escribe una nota antes de guardarla." };
  if (nota.length > LIMITE_NOTA) return { ok: false, error: "La nota admite máximo " + LIMITE_NOTA + " caracteres." };
  return { ok: true, texto: nota };
}

export function agregarNota(lista, texto, ahora = new Date(), id = crearId()) {
  const v = validarNota(texto);
  if (!v.ok) return v;
  const fecha = ahora instanceof Date ? ahora : new Date(ahora);
  const nota = { id, texto: v.texto, creada: fecha.getTime(), dia: claveDia(fecha) };
  return { ok: true, lista: [nota, ...lista], nota };
}

export function eliminarNota(lista, id) {
  return lista.filter((n) => n.id !== id);
}

export function notasDelDia(lista, dia) {
  return lista.filter((n) => n.dia === dia);
}

export function diasConNotas(lista) {
  return [...new Set(lista.map((n) => n.dia))].sort().reverse();
}

export function normalizarNotas(datos) {
  if (!Array.isArray(datos)) return [];
  return datos
    .filter((n) => n && typeof n === "object" && typeof n.id === "string" && typeof n.texto === "string")
    .map((n) => {
      const creada = Number(n.creada) || 0;
      return { id: n.id, texto: n.texto, creada, dia: typeof n.dia === "string" ? n.dia : claveDia(new Date(creada)) };
    });
}
