// Interfaz del módulo de temporizador.
import { crearTemporizador, iniciar, pausar, tic, reiniciar, cambiarModo, cambiarDuracion, formatearTiempo, progreso, normalizarPreferencias, MODOS, DURACIONES } from "./temporizador.js";

export function montarTemporizador(raiz, almacenamiento, anunciar) {
  const prefs = normalizarPreferencias(almacenamiento.leer());
  let t = crearTemporizador(prefs);
  let intervalo = null;

  raiz.innerHTML = `
    <h2 id="titulo-temporizador">Temporizador de enfoque</h2>
    <div class="modos" role="group" aria-label="Modo del temporizador">
      <button type="button" class="chip" data-modo="enfoque" aria-pressed="true">Enfoque</button>
      <button type="button" class="chip" data-modo="descanso" aria-pressed="false">Descanso</button>
    </div>
    <p class="reloj" data-reloj role="timer" aria-live="off">25:00</p>
    <p class="sr-only" data-reloj-texto></p>
    <div class="progreso" data-progreso role="progressbar" aria-label="Avance del periodo actual" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>
    <div class="acciones">
      <button type="button" class="boton boton--primario" data-accion="alternar">Iniciar</button>
      <button type="button" class="boton boton--secundario" data-accion="reiniciar">Reiniciar</button>
    </div>
    <div class="duraciones">
      <label for="dur-enfoque">Duración de enfoque</label>
      <select id="dur-enfoque" data-duracion="enfoque"></select>
      <label for="dur-descanso">Duración de descanso</label>
      <select id="dur-descanso" data-duracion="descanso"></select>
    </div>
    <p class="resumen" data-sesiones></p>`;

  const reloj = raiz.querySelector("[data-reloj]");
  const relojTexto = raiz.querySelector("[data-reloj-texto]");
  const barra = raiz.querySelector("[data-progreso]");
  const botonAlternar = raiz.querySelector('[data-accion="alternar"]');
  const sesiones = raiz.querySelector("[data-sesiones]");

  raiz.querySelectorAll("[data-duracion]").forEach((sel) => {
    DURACIONES[sel.dataset.duracion].forEach((m) => {
      const o = document.createElement("option");
      o.value = String(m);
      o.textContent = m + " minutos";
      sel.appendChild(o);
    });
  });

  function detenerReloj() {
    if (intervalo) { clearInterval(intervalo); intervalo = null; }
  }

  function arrancarReloj() {
    detenerReloj();
    intervalo = setInterval(() => {
      const r = tic(t);
      t = r.temporizador;
      if (r.evento === "cambio-modo") {
        detenerReloj();
        anunciar(t.modo === "descanso" ? "Terminó el tiempo de enfoque. Toca un descanso." : "Terminó el descanso. Listo para otro periodo de enfoque.");
      }
      pintar();
    }, 1000);
  }

  function pintar() {
    const texto = formatearTiempo(t.restante);
    reloj.textContent = texto;
    const minutos = Math.floor(t.restante / 60);
    const segundos = t.restante % 60;
    relojTexto.textContent = MODOS[t.modo].etiqueta + ": " + minutos + " minutos y " + segundos + " segundos";
    reloj.setAttribute("aria-label", relojTexto.textContent);
    botonAlternar.textContent = t.corriendo ? "Pausar" : "Iniciar";
    raiz.querySelectorAll("[data-modo]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === t.modo)));
    raiz.querySelector('[data-duracion="enfoque"]').value = String(t.enfoqueMin);
    raiz.querySelector('[data-duracion="descanso"]').value = String(t.descansoMin);
    const pct = Math.round(progreso(t) * 100);
    barra.setAttribute("aria-valuenow", String(pct));
    barra.firstElementChild.style.width = pct + "%";
    raiz.dataset.modo = t.modo;
    sesiones.textContent = "Sesiones de enfoque completadas: " + t.completados;
    document.title = (t.corriendo ? texto + " · " : "") + "Tablero compartido de productividad";
  }

  botonAlternar.addEventListener("click", () => {
    if (t.corriendo) {
      t = pausar(t);
      detenerReloj();
      anunciar("Temporizador en pausa en " + formatearTiempo(t.restante));
    } else {
      t = iniciar(t);
      arrancarReloj();
      anunciar("Temporizador iniciado: " + MODOS[t.modo].etiqueta);
    }
    pintar();
  });

  raiz.querySelector('[data-accion="reiniciar"]').addEventListener("click", () => {
    t = reiniciar(t);
    detenerReloj();
    pintar();
    anunciar("Temporizador reiniciado a " + formatearTiempo(t.restante));
  });

  raiz.querySelector(".modos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-modo]");
    if (!b) return;
    t = cambiarModo(t, b.dataset.modo);
    detenerReloj();
    pintar();
    anunciar("Modo " + MODOS[t.modo].etiqueta);
  });

  raiz.querySelectorAll("[data-duracion]").forEach((sel) => {
    sel.addEventListener("change", () => {
      t = cambiarDuracion(t, sel.dataset.duracion, sel.value);
      detenerReloj();
      almacenamiento.guardar({ enfoqueMin: t.enfoqueMin, descansoMin: t.descansoMin });
      pintar();
      anunciar("Duración actualizada.");
    });
  });

  pintar();
}
