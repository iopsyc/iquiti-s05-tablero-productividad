// Interfaz del módulo de tareas. Solo toca su propia sección.
import { agregarTarea, alternarTarea, eliminarTarea, filtrarTareas, contarPendientes, normalizarTareas, LIMITE_TITULO } from "./tareas.js";

export function montarTareas(raiz, almacenamiento, anunciar) {
  let tareas = normalizarTareas(almacenamiento.leer());
  let filtro = "todas";

  raiz.innerHTML = `
    <h2 id="titulo-tareas">Tareas</h2>
    <form class="form-linea" data-form novalidate>
      <label for="nueva-tarea">Nueva tarea</label>
      <div class="form-linea__controles">
        <input type="text" id="nueva-tarea" name="titulo" maxlength="LIMITE" autocomplete="off" placeholder="Ej. Repasar el módulo de pruebas" aria-describedby="error-tarea">
        <button type="submit" class="boton boton--primario">Agregar</button>
      </div>
      <p class="error" id="error-tarea"></p>
    </form>
    <div class="filtros" role="group" aria-label="Filtrar tareas">
      <button type="button" class="chip" data-filtro="todas" aria-pressed="true">Todas</button>
      <button type="button" class="chip" data-filtro="pendientes" aria-pressed="false">Pendientes</button>
      <button type="button" class="chip" data-filtro="completadas" aria-pressed="false">Completadas</button>
    </div>
    <p class="resumen" data-resumen></p>
    <ul class="lista" data-lista aria-label="Lista de tareas"></ul>
    <p class="vacio" data-vacio hidden></p>`;
  raiz.querySelector("#nueva-tarea").maxLength = LIMITE_TITULO;

  const form = raiz.querySelector("[data-form]");
  const input = raiz.querySelector("#nueva-tarea");
  const error = raiz.querySelector("#error-tarea");
  const lista = raiz.querySelector("[data-lista]");
  const vacio = raiz.querySelector("[data-vacio]");
  const resumen = raiz.querySelector("[data-resumen]");

  function guardar() { almacenamiento.guardar(tareas); }

  function pintar() {
    const visibles = filtrarTareas(tareas, filtro);
    lista.replaceChildren();
    visibles.forEach((t) => {
      const li = document.createElement("li");
      li.className = "item" + (t.completada ? " item--hecho" : "");

      const label = document.createElement("label");
      label.className = "item__check";
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = t.completada;
      check.dataset.id = t.id;
      check.dataset.accion = "alternar";
      const texto = document.createElement("span");
      texto.textContent = t.titulo;
      label.append(check, texto);

      const borrar = document.createElement("button");
      borrar.type = "button";
      borrar.className = "boton boton--texto";
      borrar.dataset.id = t.id;
      borrar.dataset.accion = "eliminar";
      borrar.textContent = "Eliminar";
      borrar.setAttribute("aria-label", "Eliminar la tarea: " + t.titulo);

      li.append(label, borrar);
      lista.appendChild(li);
    });

    vacio.hidden = visibles.length > 0;
    if (tareas.length === 0) vacio.textContent = "Todavía no hay tareas. Agrega la primera arriba.";
    else if (filtro === "pendientes") vacio.textContent = "No tienes tareas pendientes. ¡Buen trabajo!";
    else vacio.textContent = "Todavía no completas ninguna tarea.";

    const pendientes = contarPendientes(tareas);
    resumen.textContent = tareas.length === 0 ? "" : pendientes + (pendientes === 1 ? " pendiente" : " pendientes") + " de " + tareas.length;

    raiz.querySelectorAll("[data-filtro]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === filtro)));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = agregarTarea(tareas, input.value);
    if (!r.ok) {
      error.textContent = r.error;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      anunciar(r.error);
      return;
    }
    tareas = r.lista;
    guardar();
    input.value = "";
    error.textContent = "";
    input.removeAttribute("aria-invalid");
    if (filtro === "completadas") filtro = "todas";
    pintar();
    anunciar("Tarea agregada: " + r.tarea.titulo);
    input.focus();
  });

  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) {
      input.removeAttribute("aria-invalid");
      error.textContent = "";
    }
  });

  lista.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.accion !== "alternar") return;
    tareas = alternarTarea(tareas, el.dataset.id);
    guardar();
    const t = tareas.find((x) => x.id === el.dataset.id);
    pintar();
    anunciar(t && t.completada ? "Tarea completada: " + t.titulo : "Tarea marcada como pendiente: " + (t ? t.titulo : ""));
    const otra = lista.querySelector('input[data-id="' + CSS.escape(el.dataset.id) + '"]');
    if (otra) otra.focus();
  });

  lista.addEventListener("click", (e) => {
    const el = e.target.closest("button[data-accion='eliminar']");
    if (!el) return;
    const t = tareas.find((x) => x.id === el.dataset.id);
    tareas = eliminarTarea(tareas, el.dataset.id);
    guardar();
    pintar();
    anunciar("Tarea eliminada: " + (t ? t.titulo : ""));
    input.focus();
  });

  raiz.querySelector(".filtros").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filtro]");
    if (!b) return;
    filtro = b.dataset.filtro;
    pintar();
    anunciar("Mostrando tareas: " + filtro);
  });

  pintar();
}
