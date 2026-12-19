# Contrato de módulos del tablero

Acordado antes de repartir el trabajo (requisito de la semana 5). Cada módulo es independiente y solo se comunica con la aplicación a través de esta interfaz.

## Módulos de lógica (sin DOM, probables con `node --test`)

| Módulo | Responsabilidad | Funciones públicas |
|---|---|---|
| `js/almacenamiento.js` | Leer y guardar datos en `localStorage` de forma segura | `crearAlmacenamiento(clave, valorPorDefecto, storage)` → `{ leer(), guardar(valor), borrar() }` |
| `js/tareas.js` | Lista de tareas | `validarTitulo(texto)`, `crearTarea(texto, ahora)`, `agregarTarea(lista, texto)`, `alternarTarea(lista, id)`, `eliminarTarea(lista, id)`, `filtrarTareas(lista, filtro)`, `contarPendientes(lista)` |
| `js/temporizador.js` | Temporizador de enfoque | `crearTemporizador({ enfoqueMin, descansoMin })`, `iniciar(t)`, `pausar(t)`, `tic(t)`, `reiniciar(t)`, `formatearTiempo(segundos)` |
| `js/notas.js` | Notas diarias | `validarNota(texto)`, `agregarNota(lista, texto, ahora)`, `eliminarNota(lista, id)`, `notasDelDia(lista, fecha)`, `claveDia(fecha)` |

## Reglas comunes

1. Las funciones de lógica son **puras**: reciben la lista y devuelven una lista nueva, sin modificar la original.
2. Toda función que puede fallar devuelve `{ ok: true, ... }` o `{ ok: false, error: "mensaje en español" }`.
3. Los identificadores se generan con `crypto.randomUUID()` cuando existe, o con tiempo + aleatorio.
4. Cada módulo de interfaz expone `montarX(elementoRaiz, almacenamiento)` y no toca el DOM de otros módulos.
5. Cada módulo de lógica tiene su archivo de pruebas en `tests/`.
6. No se guardan datos personales: solo títulos de tareas, notas y preferencias del temporizador, todo en el navegador.

## Ramas

- `main`: versión integrada y publicada.
- `feat/tareas`, `feat/temporizador`, `feat/notas`: una rama por módulo, integrada mediante pull request.
