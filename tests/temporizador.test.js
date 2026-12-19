import test from "node:test";
import assert from "node:assert/strict";
import { crearTemporizador, iniciar, pausar, tic, reiniciar, cambiarModo, cambiarDuracion, formatearTiempo, progreso } from "../js/temporizador.js";

test("inicia en modo enfoque de 25 minutos detenido", () => {
  const t = crearTemporizador();
  assert.equal(t.modo, "enfoque");
  assert.equal(t.restante, 1500);
  assert.equal(t.corriendo, false);
});

test("no avanza si está pausado y avanza si está corriendo", () => {
  const t = crearTemporizador();
  assert.equal(tic(t).temporizador.restante, 1500);
  assert.equal(tic(iniciar(t)).temporizador.restante, 1499);
  assert.equal(pausar(iniciar(t)).corriendo, false);
});

test("al terminar el enfoque pasa a descanso y cuenta la sesión", () => {
  let t = { ...iniciar(crearTemporizador()), restante: 1 };
  const r = tic(t);
  assert.equal(r.evento, "cambio-modo");
  assert.equal(r.temporizador.modo, "descanso");
  assert.equal(r.temporizador.restante, 300);
  assert.equal(r.temporizador.completados, 1);
  assert.equal(r.temporizador.corriendo, false);
});

test("reinicia, cambia modo y cambia duración con valores permitidos", () => {
  let t = { ...crearTemporizador(), restante: 10 };
  assert.equal(reiniciar(t).restante, 1500);
  t = cambiarModo(t, "descanso");
  assert.equal(t.restante, 300);
  assert.equal(cambiarModo(t, "otro").modo, "descanso");
  t = cambiarDuracion(crearTemporizador(), "enfoque", 45);
  assert.equal(t.restante, 2700);
  assert.equal(cambiarDuracion(t, "enfoque", 7).enfoqueMin, 45);
});

test("formatea el tiempo y calcula el progreso", () => {
  assert.equal(formatearTiempo(1500), "25:00");
  assert.equal(formatearTiempo(65), "01:05");
  assert.equal(formatearTiempo(-3), "00:00");
  assert.equal(progreso(crearTemporizador()), 0);
  assert.equal(progreso({ ...crearTemporizador(), restante: 750 }), 0.5);
});
