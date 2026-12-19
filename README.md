# Tablero compartido de productividad

Proyecto de la **Semana 5** de la Academia Iquiti: *Tablero compartido de productividad*.

Tablero con tres módulos independientes: **tareas**, **temporizador de enfoque** y **notas diarias**. Está escrito en JavaScript modular (módulos ES nativos, sin dependencias) y tiene pruebas automatizadas de la lógica principal.

**Sitio publicado (HTTPS):** https://iopsyc.github.io/iquiti-s05-tablero-productividad/

## Funciones

- **Tareas:** agregar, marcar como completada, filtrar (todas, pendientes, completadas) y eliminar. Rechaza títulos vacíos, de más de 120 caracteres y duplicados pendientes.
- **Temporizador:** modos enfoque y descanso, iniciar, pausar, reiniciar, duraciones configurables, barra de progreso y conteo de sesiones completadas.
- **Notas diarias:** guardar notas del día con contador de caracteres (máximo 500), consultar notas por día y eliminarlas.
- Los datos se guardan solo en el navegador (`localStorage`) y hay un botón para borrarlos todos.
- Todo se puede usar con teclado y los cambios se anuncian a lectores de pantalla.

## Instalación y uso local

~~~bash
git clone https://github.com/iopsyc/iquiti-s05-tablero-productividad.git
cd iquiti-s05-tablero-productividad
python3 -m http.server 8000
# visita http://localhost:8000
~~~

Los módulos ES no funcionan abriendo `index.html` con doble clic (`file://`); usa el servidor local.

Pruebas (Node.js 18 o superior, sin instalar nada):

~~~bash
npm test
~~~

## Arquitectura

~~~
.
├── index.html              # estructura: una <section> por módulo
├── css/styles.css
├── js/
│   ├── app.js              # monta los módulos y conecta el botón de borrado
│   ├── almacenamiento.js   # localStorage seguro con respaldo en memoria
│   ├── tareas.js           # lógica pura de tareas
│   ├── ui-tareas.js        # interfaz de tareas
│   ├── temporizador.js     # lógica pura del temporizador
│   ├── ui-temporizador.js
│   ├── notas.js            # lógica pura de notas diarias
│   └── ui-notas.js
├── tests/                  # pruebas con node:test
├── CONTRATO-MODULOS.md     # interfaces acordadas antes de repartir el trabajo
└── .github/workflows/pruebas.yml
~~~

Cada módulo separa **lógica** (funciones puras, sin DOM, fáciles de probar) de **interfaz** (`montarX(raiz, almacenamiento, anunciar)`, que solo toca su sección). El contrato acordado está en [CONTRATO-MODULOS.md](CONTRATO-MODULOS.md).

## Pruebas y validación

**Pruebas automatizadas:** 16 de 16 pasan (`npm test`): 6 de tareas y almacenamiento, 5 del temporizador y 5 de notas.

| Prueba manual | Resultado |
|---|---|
| Validación de HTML (`html-validate`) | Sin errores |
| Tarea vacía con `Enter` | «Escribe el título de la tarea.» y el foco vuelve al campo |
| Tarea duplicada | «Ya tienes una tarea pendiente con ese título.» |
| Completar y filtrar | El resumen «N pendientes de M» se actualiza; el filtro Completadas muestra solo las completadas |
| Nota vacía | «Escribe una nota antes de guardarla.» |
| Nota con `<b>` | Se muestra como texto literal, sin interpretar HTML |
| Temporizador | Iniciar descuenta cada segundo, pausar detiene, reiniciar vuelve a la duración, cambiar a descanso muestra 05:00 |
| Persistencia | Tras recargar se conservan tareas, notas y duración elegida |
| Borrar todo | Pide confirmación y deja el almacenamiento vacío |
| Teclado | Orden lógico con `Tab`, foco visible en todos los controles |
| Responsivo | 375 px, 800 px y 1280 px sin desbordamiento horizontal |
| Consola | Sin errores |

## Reporte de integración

### Issues

| Issue | Tema | Estado |
|---|---|---|
| [#1](https://github.com/iopsyc/iquiti-s05-tablero-productividad/issues/1) | Acordar el contrato de módulos antes de repartir el trabajo | Cerrado |
| [#2](https://github.com/iopsyc/iquiti-s05-tablero-productividad/issues/2) | Módulo de tareas | Cerrado |
| [#3](https://github.com/iopsyc/iquiti-s05-tablero-productividad/issues/3) | Módulo de temporizador | Cerrado |
| [#4](https://github.com/iopsyc/iquiti-s05-tablero-productividad/issues/4) | Módulo de notas diarias | Cerrado |

### Pull requests

| PR | Rama | Revisión | Resultado |
|---|---|---|---|
| [#5](https://github.com/iopsyc/iquiti-s05-tablero-productividad/pull/5) | `feat/tareas` | Comentario de revisión con una sugerencia | Integrado en `main` |
| [#6](https://github.com/iopsyc/iquiti-s05-tablero-productividad/pull/6) | `feat/temporizador` | Comentario de revisión | Integrado en `main` |
| [#7](https://github.com/iopsyc/iquiti-s05-tablero-productividad/pull/7) | `feat/notas` | Comentario de revisión | Integrado en `main` |
| [#8](https://github.com/iopsyc/iquiti-s05-tablero-productividad/pull/8) | `fix/revision-tareas` | Comentario de revisión | Integrado en `main` |

### Cómo se integraron los módulos

1. Primero se escribió el contrato de módulos y la estructura común (`index.html` con una sección por módulo, `app.js` y estilos).
2. Cada módulo se desarrolló en su rama `feat/...` y se propuso con un pull request que enlaza su issue.
3. Se integraron en orden: tareas → temporizador → notas, con commits de merge para conservar el historial de cada rama.

### Conflictos

- Las ramas `feat/tareas` y `feat/notas` incluían cada una el archivo compartido `js/almacenamiento.js`, porque notas usa `crearId`. Al integrar, Git combinó ambos sin conflicto porque el contenido era idéntico. Se verificó comparando el resultado final con la integración de prueba.
- No hubo otros conflictos.

### Cambios por revisión

- En la revisión del PR #5 se detectó que el atributo `maxlength` del campo de nueva tarea tenía un valor provisional (`LIMITE`). Se corrigió en el PR #8; el límite efectivo se asigna desde la constante `LIMITE_TITULO`.

### Flujo protegido de main

- `main` tiene **protección de rama** activada: exige pasar por pull request con al menos **1 revisión aprobatoria** antes de integrar. Se puede comprobar en *Settings → Branches* del repositorio.
- Como el repositorio tiene una sola cuenta, la administradora puede integrar sin esa aprobación (`enforce_admins` desactivado). Las revisiones quedaron registradas como comentarios de revisión.
- Además, el flujo de GitHub Actions «Pruebas» ejecuta `npm test` en cada push y pull request hacia `main`.

### Comprobaciones finales

- `npm test`: 16/16 pruebas pasan en `main` después de integrar.
- La página publicada carga los tres módulos sin errores en consola.
- No hay secretos ni datos personales en el código ni en el historial.

### Aportación

El proyecto se hizo con una sola cuenta de GitHub (`iopsyc`), con el apoyo de asistentes de IA. Para reflejar el trabajo colaborativo se usó el flujo de equipo: contrato previo, issues, ramas por módulo, pull requests y revisión. Todo el código, las revisiones y la integración se hicieron desde esa cuenta.

| Parte | Aportación |
|---|---|
| Contrato, estructura común, estilos e integración | Jazmín Calderón (cuenta `iopsyc`) con asistentes de IA |
| Módulo de tareas y almacenamiento | Jazmín Calderón (cuenta `iopsyc`) con asistentes de IA |
| Módulo de temporizador | Jazmín Calderón (cuenta `iopsyc`) con asistentes de IA |
| Módulo de notas diarias | Jazmín Calderón (cuenta `iopsyc`) con asistentes de IA |

## Privacidad

Solo se guardan en el navegador títulos de tareas, notas y preferencias del temporizador. No se piden datos personales ni se envía nada a servidores.

## Reflexión de aprendizaje

- **Decisiones:** acordar las interfaces antes de repartir el trabajo permitió desarrollar los módulos en paralelo. Separar lógica e interfaz hizo posible probar la lógica con `node --test` sin navegador.
- **Tradeoffs:** los módulos ES nativos evitan herramientas de compilación, pero obligan a usar un servidor local. Guardar en `localStorage` es simple, pero los datos no se comparten entre dispositivos.
- **Un reto:** coordinar el archivo compartido de almacenamiento entre dos ramas sin romper el contrato.
- **Siguiente mejora:** agregar pruebas de interfaz en navegador y permitir exportar las notas del día como archivo de texto.

## Créditos

Diseño y código propios. Proyecto de aprendizaje de la Academia Iquiti.
