// Módulo de temporizador de enfoque: lógica pura, sin DOM ni relojes reales.

export const MODOS = {
  enfoque: { etiqueta: "Enfoque", minutosPorDefecto: 25 },
  descanso: { etiqueta: "Descanso", minutosPorDefecto: 5 },
};

export const DURACIONES = {
  enfoque: [15, 25, 45],
  descanso: [5, 10, 15],
};

export function crearTemporizador(opciones = {}) {
  const enfoqueMin = DURACIONES.enfoque.includes(opciones.enfoqueMin) ? opciones.enfoqueMin : 25;
  const descansoMin = DURACIONES.descanso.includes(opciones.descansoMin) ? opciones.descansoMin : 5;
  return {
    modo: "enfoque",
    enfoqueMin,
    descansoMin,
    restante: enfoqueMin * 60,
    corriendo: false,
    completados: 0,
  };
}

function duracionDe(t, modo) {
  return (modo === "descanso" ? t.descansoMin : t.enfoqueMin) * 60;
}

export function iniciar(t) {
  return { ...t, corriendo: true };
}

export function pausar(t) {
  return { ...t, corriendo: false };
}

/** Avanza un segundo. Devuelve { temporizador, evento } donde evento puede ser "cambio-modo". */
export function tic(t) {
  if (!t.corriendo) return { temporizador: t, evento: null };
  if (t.restante > 1) return { temporizador: { ...t, restante: t.restante - 1 }, evento: null };
  // Terminó el periodo: cambia de modo y se detiene para que la persona decida continuar.
  const siguiente = t.modo === "enfoque" ? "descanso" : "enfoque";
  return {
    temporizador: {
      ...t,
      modo: siguiente,
      restante: duracionDe(t, siguiente),
      corriendo: false,
      completados: t.modo === "enfoque" ? t.completados + 1 : t.completados,
    },
    evento: "cambio-modo",
  };
}

export function reiniciar(t) {
  return { ...t, restante: duracionDe(t, t.modo), corriendo: false };
}

export function cambiarModo(t, modo) {
  if (!MODOS[modo]) return t;
  return { ...t, modo, restante: duracionDe(t, modo), corriendo: false };
}

export function cambiarDuracion(t, modo, minutos) {
  const m = Number(minutos);
  if (!DURACIONES[modo] || !DURACIONES[modo].includes(m)) return t;
  const nuevo = modo === "enfoque" ? { ...t, enfoqueMin: m } : { ...t, descansoMin: m };
  if (nuevo.modo === modo) return { ...nuevo, restante: m * 60, corriendo: false };
  return nuevo;
}

export function formatearTiempo(segundos) {
  const s = Math.max(0, Math.floor(Number(segundos) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return mm + ":" + ss;
}

/** Progreso de 0 a 1 del periodo actual. */
export function progreso(t) {
  const total = duracionDe(t, t.modo);
  return total === 0 ? 0 : Math.min(1, Math.max(0, 1 - t.restante / total));
}

export function normalizarPreferencias(datos) {
  if (!datos || typeof datos !== "object") return {};
  return {
    enfoqueMin: DURACIONES.enfoque.includes(datos.enfoqueMin) ? datos.enfoqueMin : undefined,
    descansoMin: DURACIONES.descanso.includes(datos.descansoMin) ? datos.descansoMin : undefined,
  };
}
