// Almacenamiento local seguro: si localStorage no existe, está bloqueado
// o contiene datos dañados, la aplicación sigue funcionando en memoria.

export function crearAlmacenamiento(clave, valorPorDefecto, storage) {
  let memoria = clonar(valorPorDefecto);
  const almacen = storage !== undefined ? storage : obtenerStorage();

  function leer() {
    if (!almacen) return clonar(memoria);
    try {
      const texto = almacen.getItem(clave);
      if (texto === null) return clonar(valorPorDefecto);
      const valor = JSON.parse(texto);
      return valor === null || valor === undefined ? clonar(valorPorDefecto) : valor;
    } catch (e) {
      return clonar(valorPorDefecto);
    }
  }

  function guardar(valor) {
    memoria = clonar(valor);
    if (!almacen) return false;
    try {
      almacen.setItem(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function borrar() {
    memoria = clonar(valorPorDefecto);
    if (!almacen) return;
    try { almacen.removeItem(clave); } catch (e) { /* sin almacenamiento */ }
  }

  return { leer, guardar, borrar };
}

function obtenerStorage() {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch (e) {
    return null;
  }
}

function clonar(v) {
  return v === undefined ? v : JSON.parse(JSON.stringify(v));
}

export function crearId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}
