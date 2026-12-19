// Interfaz del módulo de notas diarias.
import { agregarNota, eliminarNota, notasDelDia, diasConNotas, normalizarNotas, claveDia, LIMITE_NOTA } from "./notas.js";

export function montarNotas(raiz, almacenamiento, anunciar) {
  let notas = normalizarNotas(almacenamiento.leer());
  let diaVisible = claveDia(new Date());

  raiz.innerHTML = `
    <h2 id="titulo-notas">Notas diarias</h2>
    <form data-form novalidate>
      <label for="nueva-nota">Nueva nota de hoy</label>
      <textarea id="nueva-nota" name="nota" rows="3" aria-describedby="contador-nota error-nota" placeholder="Ideas, pendientes o lo que aprendiste hoy"></textarea>
      <div class="form-nota__pie">
        <span id="contador-nota" class="contador">0 / 500 caracteres</span>
        <button type="submit" class="boton boton--primario">Guardar nota</button>
      </div>
      <p class="error" id="error-nota"></p>
    </form>
    <div class="dia-selector">
      <label for="dia-notas">Ver notas del día</label>
      <select id="dia-notas" data-dia></select>
    </div>
    <ul class="lista lista--notas" data-lista aria-label="Notas del día seleccionado"></ul>
    <p class="vacio" data-vacio hidden></p>`;

  const form = raiz.querySelector("[data-form]");
  const area = raiz.querySelector("#nueva-nota");
  area.maxLength = LIMITE_NOTA;
  const contador = raiz.querySelector("#contador-nota");
  const error = raiz.querySelector("#error-nota");
  const lista = raiz.querySelector("[data-lista]");
  const vacio = raiz.querySelector("[data-vacio]");
  const selector = raiz.querySelector("[data-dia]");
  const formatoHora = new Intl.DateTimeFormat("es-MX", { hour: "numeric", minute: "2-digit" });
  const formatoDia = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" });

  function etiquetaDia(dia) {
    const [a, m, d] = dia.split("-").map(Number);
    const texto = formatoDia.format(new Date(a, m - 1, d));
    return dia === claveDia(new Date()) ? "Hoy · " + texto : texto;
  }

  function pintar() {
    const hoy = claveDia(new Date());
    const dias = [...new Set([hoy, ...diasConNotas(notas)])].sort().reverse();
    if (!dias.includes(diaVisible)) diaVisible = hoy;
    selector.replaceChildren(...dias.map((d) => {
      const o = document.createElement("option");
      o.value = d;
      o.textContent = etiquetaDia(d);
      return o;
    }));
    selector.value = diaVisible;

    const visibles = notasDelDia(notas, diaVisible);
    lista.replaceChildren();
    visibles.forEach((n) => {
      const li = document.createElement("li");
      li.className = "nota";
      const p = document.createElement("p");
      p.className = "nota__texto";
      p.textContent = n.texto;
      const pie = document.createElement("div");
      pie.className = "nota__pie";
      const hora = document.createElement("time");
      hora.dateTime = new Date(n.creada).toISOString();
      hora.textContent = formatoHora.format(new Date(n.creada));
      const borrar = document.createElement("button");
      borrar.type = "button";
      borrar.className = "boton boton--texto";
      borrar.dataset.id = n.id;
      borrar.textContent = "Eliminar";
      borrar.setAttribute("aria-label", "Eliminar la nota de las " + hora.textContent);
      pie.append(hora, borrar);
      li.append(p, pie);
      lista.appendChild(li);
    });
    vacio.hidden = visibles.length > 0;
    vacio.textContent = diaVisible === hoy ? "Aún no hay notas de hoy." : "No hay notas de ese día.";
    contador.textContent = area.value.length + " / " + LIMITE_NOTA + " caracteres";
  }

  area.addEventListener("input", () => {
    contador.textContent = area.value.length + " / " + LIMITE_NOTA + " caracteres";
    if (area.hasAttribute("aria-invalid")) {
      area.removeAttribute("aria-invalid");
      error.textContent = "";
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = agregarNota(notas, area.value);
    if (!r.ok) {
      error.textContent = r.error;
      area.setAttribute("aria-invalid", "true");
      area.focus();
      anunciar(r.error);
      return;
    }
    notas = r.lista;
    almacenamiento.guardar(notas);
    area.value = "";
    error.textContent = "";
    diaVisible = claveDia(new Date());
    pintar();
    anunciar("Nota guardada.");
    area.focus();
  });

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    notas = eliminarNota(notas, b.dataset.id);
    almacenamiento.guardar(notas);
    pintar();
    anunciar("Nota eliminada.");
    area.focus();
  });

  selector.addEventListener("change", () => {
    diaVisible = selector.value;
    pintar();
    anunciar("Notas del " + etiquetaDia(diaVisible));
  });

  pintar();
}
