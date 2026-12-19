// Punto de entrada: monta cada módulo independiente con su propio almacenamiento.
import { crearAlmacenamiento } from "./almacenamiento.js";
import { montarTareas } from "./ui-tareas.js";
import { montarTemporizador } from "./ui-temporizador.js";
import { montarNotas } from "./ui-notas.js";

const anuncios = document.getElementById("anuncios");

export function anunciar(texto) {
  anuncios.textContent = "";
  window.setTimeout(() => { anuncios.textContent = texto; }, 60);
}

const CLAVES = {
  tareas: "iquiti-s05-tareas",
  temporizador: "iquiti-s05-temporizador",
  notas: "iquiti-s05-notas",
};

montarTareas(document.getElementById("modulo-tareas"), crearAlmacenamiento(CLAVES.tareas, []), anunciar);
montarTemporizador(document.getElementById("modulo-temporizador"), crearAlmacenamiento(CLAVES.temporizador, {}), anunciar);
montarNotas(document.getElementById("modulo-notas"), crearAlmacenamiento(CLAVES.notas, []), anunciar);

document.getElementById("borrar-todo").addEventListener("click", () => {
  const confirmar = window.confirm("¿Borrar todas las tareas, notas y preferencias guardadas en este navegador?");
  if (!confirmar) return;
  Object.values(CLAVES).forEach((clave) => crearAlmacenamiento(clave, null).borrar());
  window.location.reload();
});
