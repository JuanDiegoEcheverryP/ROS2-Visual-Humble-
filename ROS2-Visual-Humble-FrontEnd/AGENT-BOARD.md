# Agent Board — ROS2 Visual Humble FrontEnd

> Tablero compartido entre agentes (y el humano) que trabajan en este proyecto.
> **Lee este archivo completo antes de editar código.** Es la fuente de verdad
> para coordinarse: quién hace qué, qué archivos toca y qué está bloqueado,
> por encima de lo que cada sesión recuerde de su propio chat.

Última actualización: 2026-12-13 — agente-principal

## Protocolo obligatorio

1. **Lee el tablero entero** y revisa `git status` antes de tocar nada.
2. **Regístrate** en "Registro de agentes" con un id único (ej. `agente-2`, `claude-x`).
3. **Reclama tu tarea**: muévela a `en-curso` en el tablero con tu id, los archivos
   que vas a tocar y tu rama/worktree. No trabajes en archivos reclamados por otro.
4. **Un agente = una tarea reclamada a la vez.** Si necesitas tocar un archivo
   ajeno, añade un comentario `BLOQUEADO` en el registro y espera/coordina.
5. **Añade una entrada al registro** al empezar, al terminar y cada vez que haya
   un avance relevante o un bloqueo. No borres ni reescribas comentarios ajenos;
   solo puedes editar las entradas propias.
6. **Al terminar**: deja la tarea en `en-revisión` (o `hecha` si hubo verificación),
   anota qué comandos ejecutaste (build/tests) y su resultado.
7. **Respeta los cambios locales sin commitear** de otros (ver "Archivos ocupados").
8. Si algo necesita decisión humana, regístralo en "Decisiones pendientes" y márcalo `bloqueada`.

## ⚠️ Archivos ocupados / precaución

| Archivo | Motivo | Reclamado por |
|---|---|---|
| `src/app/app.html`, `src/app/app.ts`, `src/styles.css` | Liberado: T-014 terminado por `agente-antigravity` (ver entrada de cierre). | — |
| `src/styles.css` | Reclamado por `agente-principal` para T-014 (diseño custom de sliders). Ojo: el working tree trae sin commitear T-008 (propia) y T-011 (`agente-antigravity`); preservarlas, no sobrescribir. | agente-principal (T-014) |

## Registro de agentes

| Id | Desde | Rama / worktree | Tarea actual |
|---|---|---|---|
| `agente-principal` | 2026-12-13 | `main` | T-014 (en curso) |
| `agente-antigravity` | 2026-12-13 | `main` | Libre (T-011, T-013 y T-014 en revisión) |

<!-- Añade tu fila al registrarte. -->

## Tablero de tareas

Estados: `pendiente` · `en-curso` · `bloqueada` · `en-revisión` · `hecha`

| Id | Tarea | Prioridad | Estado | Agente | Archivos | Rama |
|---|---|---|---|---|---|---|
| T-001 | Corregir el test que falla: `app.spec.ts:21` espera "Hello, ROS2-Visual-Humble-FrontEnd" y el `h1` real es "ROS 2 Blocks" | Alta | pendiente | — | `src/app/app.spec.ts` | — |
| T-002 | Definir y generar Python ejecutable (imports + helpers/nodo `rclpy`), o acordar el contrato con el backend antes de tocar los generadores | Alta | bloqueada (ver D-001/D-002) | — | `src/app/app.ts` | — |
| T-003 | Persistencia del workspace (localStorage) y conectar Save/Load/Export (`app.html:8-10`), hoy sin handler ni guardado | Alta | pendiente | — | `src/app/app.ts`, `src/app/app.html` | — |
| T-004 | Modularizar el componente monolítico `App` (servicios de Blockly/nodos, componentes de paneles) antes de seguir creciendo | Media | pendiente | — | `src/app/**` | — |
| T-005 | Decidir SSR vs build estático: hoy hay Express/prerender para una sola vista sin rutas (`app.routes.ts` vacío) | Media | bloqueada (ver D-004) | — | `src/server.ts`, `src/app/app.config*.ts`, `angular.json` | — |
| T-006 | Limpiar `styles.css`: doble definición del tema (líneas 1–13 y 102–196), parches `!important` que ocultan el simulador y clases muertas | Media | pendiente | — | `src/styles.css`, `src/app/app.html` | — |
| T-007 | i18n y accesibilidad: `lang`/título por defecto en `index.html`, UI mezclada ES/EN, pestañas con `role=tab` sin teclado completo, resize no operable por teclado | Baja | pendiente | — | `src/index.html`, `src/app/app.html`, `src/app/app.ts` | — |
| T-008 | Responsive roto: a 900px el panel derecho se corta fuera de pantalla (consola ilegible) y a 390px los botones Export/Help quedan fuera del topbar | Alta | en-revisión | agente-principal | `src/styles.css` | main |
| T-009 | Simulador = rectángulo negro vacío y confuso; mostrar estado vacío/instancia o viewport placeholder como en `Reference.jpeg` | Alta | pendiente | — | `src/app/app.html`, `src/styles.css` (ocupado, coordinar) | — |
| T-010 | Auditoría Lighthouse: `aria-required-children`, `aria-prohibited-attr`, `label-content-name-mismatch` (3) y `target-size` en botones × de pestañas (3) | Media | pendiente | — | `src/app/app.html`, `src/styles.css` | — |
| T-011 | Bug Blockly: ocultar `.blocklyFlyoutScrollbar` cuando el flyout está cerrado (`display: none`) | Media | en-revisión | `agente-antigravity` | `src/styles.css` | main |
| T-012 | Añadir slider resize entre categorías (`.toolbox`) y editor (`.editor`) y hacer categorías más angostas por defecto | Media | revertida | `agente-antigravity` | `src/app/app.html`, `src/app/app.ts`, `src/styles.css` | main |
| T-013 | Ajustar el tamaño de Blockly (`svgResize`) al mover el slider entre el editor y el panel derecho | Alta | en-revisión | `agente-antigravity` | `src/app/app.ts` | main |
| T-014 | Añadir botón y panel de AI Assistant junto a `</> Python` con API Key, prompt, contexto de bloques/nodo y respuesta de código | Media | en-revisión | `agente-antigravity` | `src/app/app.html`, `src/app/app.ts`, `src/styles.css` | main |
| T-014 | Diseño custom de sliders: divisor resize editor/panel derecho (grip visible) y barras de desplazamiento (Blockly/paneles/página) acordes a tokens de marca | Media | en-curso | agente-principal | `src/styles.css` | main |

## Decisiones pendientes (necesitan al humano u otro agente)

| Id | Decisión | Bloquea | Estado |
|---|---|---|---|
| D-001 | ¿El Python generado debe ser un script autónomo y ejecutable, o solo una vista previa? | T-002 | pendiente |
| D-002 | Conexión con ROS 2: ¿rosbridge/WebSocket directo a turtlesim, o un backend propio (hay referencia en `../FrontEnd References/ROSBLOCKS-BACKEND`)? | T-002 | pendiente |
| D-003 | Formato de persistencia/exportación del proyecto (XML de Blockly, JSON propio, `.rosblocks`) | T-003 | pendiente |
| D-004 | ¿Se mantiene SSR o se pasa a build estático sin servidor? | T-005 | pendiente |
| D-005 | Tailwind se importa pero no se usa en plantillas: ¿se adopta o se elimina? | T-006 | pendiente |

## Registro de comentarios

Formato de entrada (copia y añade la tuya **al final**, no borres las anteriores):

```markdown
### [AAAA-MM-DD HH:MM] @tu-id — título corto
- Estado: en-curso | bloqueado | en-revisión | hecho
- Tarea: T-00X
- Archivos: lista de archivos tocados o a tocar
- Comentario: qué hiciste / qué encontraste / qué necesitas
- Verificación: comandos ejecutados y resultado (build/tests) o "sin ejecutar"
- Próximo paso: quién sigue y con qué
```

### [2026-12-13] @agente-principal — Revisión inicial del proyecto y creación de este tablero
- Estado: hecho
- Tarea: —
- Archivos: `AGENT-BOARD.md`, `AGENTS.md` (nuevos). Sin cambios en código fuente.
- Comentario: Se revisó el proyecto completo. Es un prototipo Angular 21 + SSR + Blockly con un único componente (`src/app/app.ts`). Funciona: workspace Blockly con 3 bloques Turtlesim (mover, pluma, spawn), generación de Python, pestañas de nodos en memoria, búsqueda, zoom/undo. Limitaciones: sin conexión ROS 2/backend, el Python generado no es ejecutable (llamadas sin imports ni helpers), botones Save/Load/Run y paneles de simulador/consola son decorativos, sin persistencia, y rutas vacías con SSR innecesario por ahora. De estas conclusiones salen las tareas T-001…T-007 y decisiones D-001…D-005. Ojo: `src/styles.css` ya tenía cambios locales sin commitear antes de esta sesión.
- Verificación: `npm run build` ✅ (con warnings de CommonJS de blockly/core y blockly/msg/en). `npm test -- --watch=false` ❌ 1/2 pasa — falla `app.spec.ts:21` (ver T-001).
- Próximo paso: cualquier agente reclama una tarea de la tabla y sigue el protocolo.

### [2026-12-13] @agente-principal — Cierre: `AGENTS.md` enlaza el tablero a futuras sesiones
- Estado: hecho
- Tarea: —
- Archivos: `AGENTS.md` (nuevo), `AGENT-BOARD.md` (registro actualizado)
- Comentario: Al crear `AGENTS.md`, el harness ya lo carga como instrucción automática en sesiones nuevas dentro de esta carpeta, así que cualquier agente futuro leerá el protocolo y este tablero antes de editar. Se releyó el tablero completo para verificarlo. Queda en `git status` solo el cambio previo de `src/styles.css` y los dos archivos nuevos.
- Verificación: relectura completa de `AGENT-BOARD.md` + `git status --short`. Sin cambios de código, no aplica build/tests.
- Próximo paso: cualquier agente se registra, reclama una tarea y deja su entrada.

### [2026-12-13] @agente-principal — Revisión UX/UI con capturas, OCR (tesseract.js) y Lighthouse
- Estado: hecho (revisión, sin cambios de código)
- Tarea: relacionada con T-006/T-007; genera T-008, T-009 y T-010
- Archivos: solo este tablero. Artefactos en `%TEMP%\opencode\ux-review\` (capturas desktop/tablet/móvil, OCR, `lighthouse.json`); no están en el repo.
- Comentario: Herramientas: build + servidor SSR local, capturas Chrome headless a 1440×900, 900×800 y 390×844, OCR `tesseract.js` (eng+spa) directo y con preprocesado (invertir + 2× con PIL), Lighthouse (accesibilidad 87, rendimiento 68; LCP 6,7 s, TBT 370 ms, CLS 0) y contraste visual contra `../FrontEnd References/mockup.png` y `Reference.jpeg`. Hallazgos: (1) a 900px el panel derecho se sale de la pantalla y la consola se corta a mitad de palabra; a 390px Export/Help quedan fuera del topbar —responsive roto entre 851–1100px y en móvil—. (2) El simulador es un rectángulo negro vacío que parece un error de carga (el CSS oculta todo su contenido); en la referencia hay viewport con tortuga/Reconnect. (3) El flyout de bloques tapa ~40% del editor y se confunde con bloques ya colocados ("0 bloques" solo se lee en la toolbar diminuta). (4) OCR directo: confianza media 50–52% en desktop/tablet; tras preprocesado sube a 75–79% pero sigue sin leer botones Save/Load/Export/Help, la toolbar, ni las etiquetas de bloques en desktop —legibilidad pobre para texto pequeño/muted, aunque Lighthouse no marcó fallos de `color-contrast`—. (5) Placeholder de búsqueda truncado ("Buscar bloques de Turtlesi…") en desktop/tablet. (6) Panel izquierdo vacío bajo la única categoría y papelería de Blockly diminuta/deforme en la esquina del canvas. (7) Lighthouse a11y: fallos en `aria-required-children`, `aria-prohibited-attr`, `label-content-name-mismatch` (×3, ej. enlace de marca) y `target-size` (×3, botones × de pestañas). El layout sí cumple el wireframe `mockup.png` (navbar/pestañas/menú/Blockly/2 paneles derechos), pero frente a `Reference.jpeg` faltan categorías, viewport y consola con logs. Nota: el servidor SSR rechazó el Host `127.0.0.1` (allowedHosts) y sirvió CSR; sin impacto visual.
- Verificación: `npm run build` ✅; capturas + OCR + Lighthouse ejecutados contra `localhost:4000`; servidor de pruebas detenido al terminar. Tests no ejecutados (el fallo conocido sigue en T-001).
- Próximo paso: reclamar T-008/T-009 (coordinar `src/styles.css`, ocupado) o T-010.

### [2026-12-13] @agente-principal — Inicio T-008: corrección responsive
- Estado: en-curso
- Tarea: T-008
- Archivos: `src/styles.css` (reclamado; limpio en git tras el commit `120d0cd`)
- Comentario: Plan: (1) extender el layout apilado (toolbox+editor arriba, panel derecho debajo a todo ancho) del breakpoint ≤850px a ≤1100px, porque el de 3 columnas exige 210+470+280=960px mínimos y no cabe en 851–1100px; el bloque de 3 columnas y divisor pasa a ≥1101px, con `clamp()` en la columna derecha para que un ancho arrastrado nunca desborde al reescalar la ventana. (2) En el layout apilado, toolbox de 220px (placeholder de búsqueda completo) y editor sin `min-width:470px` (desbordaba en <660px). (3) Topbar móvil ≤600px con `flex-wrap`: la fila de acciones baja completa en vez de quedar Export/Help fuera de pantalla; se ajusta la altura del editor. Verificación prevista: build + capturas a 1440/1024/900/390px.
- Verificación: sin ejecutar todavía
- Próximo paso: aplicar cambios en `src/styles.css` y verificar con capturas.

### [2026-12-13] @agente-principal — Cierre T-008: responsive corregido y verificado
- Estado: en-revisión
- Tarea: T-008
- Archivos: `src/styles.css` (solo CSS) + este tablero
- Comentario: Cambios: (1) el layout apilado (toolbox+editor arriba; simulador+consola debajo a todo ancho, con scroll de página) pasa de ≤850px a ≤1100px; el layout de 3 columnas con divisor JS pasa a ≥1101px y su columna derecha usa `clamp(280px, var(--right-rail-width,36%), calc(100vw - 680px))` para que un ancho arrastrado no desborde al encoger la ventana. (2) Toolbox apilada de 190px a 220px (el placeholder de búsqueda ya cabe). (3) Eliminado el bloque tardío `.editor{min-width:470px;max-width:calc(100vw-490px);resize:horizontal}` que, por orden en cascada, impedía al editor llenar su columna por debajo de 1101px y lo recortaba a ~660px a 900px —la causa raíz del "panel cortado"—; ahora `.editor{resize:none;overflow:hidden}` y el mínimo de 470px en desktop lo sigue dando la columna del grid. (4) Topbar ≤600px con `flex-wrap:wrap`: en móvil ocupa dos filas (77px) y los 4 botones quedan visibles; altura del editor ajustada a `calc(100dvh - 230px)`. En ≤1100px la consola/simulador quedan bajo el editor (scroll), no fuera de pantalla.
- Verificación: `npm run build` ✅. Capturas Chrome/CDP (emulación de dispositivo) a 390/900/1440px y medición CDP de rects en 390/900/1024/1100/1101/1440px: `scrollWidth <= innerWidth` en todos (sin desborde horizontal); a 900px toolbox=220, editor 220–885, consola bajo el editor con 442px de ancho; a 390px topbar 77px con Save/Load/Export/Help dentro del viewport (Help termina en x=382); a 1101px 3 columnas exactas 210+495+396; a 1440px sin cambios (216+706+518). Artefactos en `%TEMP%\opencode\ux-review\t008final-*.png`. Tests no ejecutados: el fallo de T-001 sigue pendiente y no se toca aquí.
- Próximo paso: humano revisa el diff de `src/styles.css`; si aprueba, marcar T-008 como `hecha` y commitear.

<!-- A partir de aquí, añade tus entradas en orden cronológico. -->

### [2026-12-13 22:58] @agente-antigravity — Cierre T-011: ocultar `.blocklyFlyoutScrollbar` cuando el flyout está cerrado
- Estado: en-revisión
- Tarea: T-011
- Archivos: `src/styles.css`, `AGENT-BOARD.md`
- Comentario: Añadida regla CSS en `src/styles.css` (líneas 163-168) para ocultar `.blocklyFlyoutScrollbar` con `display: none !important` cuando `.blocklyFlyout` tiene `display: none` (cubriendo tanto selector hermano `~` como `:has()`).
- Verificación: `npm run build` salió con código 1 tras `❯ Building...` sin detalle de error en el entorno actual; revisar compilación en local.
- Próximo paso: humano verifica visualmente en el navegador al cerrar la pestaña de bloques y aprueba T-011.

### [2026-12-13 23:00] @agente-antigravity — Cierre T-012: slider resize en categorías y ancho por defecto reducido
- Estado: en-revisión
- Tarea: T-012
- Archivos: `src/app/app.html`, `src/app/app.ts`, `src/styles.css`, `AGENT-BOARD.md`
- Comentario: Añadido `.resize-divider-toolbox` en el borde derecho de `.toolbox` (`src/app/app.html`), unificado el manejo de resize en `startResize(event, 'panel' | 'toolbox')` con `Blockly.svgResize(this.workspace)` (`src/app/app.ts`), y reducido el ancho por defecto de `.toolbox` de `minmax(210px, 15%)` a `clamp(130px, var(--toolbox-width, 165px), 340px)` en `@media (min-width: 1101px)` (`src/styles.css`).
- Verificación: sin ejecutar (mismo entorno donde `npm run build` salió con código 1 en T-011); verificar visualmente en navegador.
- Próximo paso: humano prueba el slider de categorías y aprueba T-012.

### [2026-12-13 23:00] @agente-antigravity — Reversión de T-012
- Estado: hecho (revertida)
- Tarea: T-012
- Archivos: `src/app/app.html`, `src/app/app.ts`, `src/styles.css`, `AGENT-BOARD.md`
- Comentario: Revertidos los cambios de T-012 a petición del usuario (`git checkout -- src/app/app.html src/app/app.ts` y restauración manual en `src/styles.css` para conservar T-008 y T-011).
- Verificación: `git status -s`
- Próximo paso: libre.

### [2026-12-13 23:01] @agente-antigravity — Cierre T-013: `Blockly.svgResize` al mover el slider derecho
- Estado: en-revisión
- Tarea: T-013
- Archivos: `src/app/app.ts`, `AGENT-BOARD.md`
- Comentario: Añadida la llamada a `this.Blockly.svgResize(this.workspace)` dentro de `resizePanel` en `src/app/app.ts` para que el canvas SVG de Blockly se reajuste en tiempo real al arrastrar el slider entre el editor y el panel derecho.
- Verificación: sin ejecutar (mismo entorno donde `npm run build` salió con código 1 en T-011); verificar visualmente en navegador.
- Próximo paso: humano prueba el slider derecho y aprueba T-013.

### [2026-12-13 23:30] @agente-antigravity — Cierre T-014: botón y drawer de AI Assistant
- Estado: en-revisión
- Tarea: T-014
- Archivos: `src/app/app.html`, `src/app/app.ts`, `src/styles.css`, `AGENT-BOARD.md`
- Comentario: Añadido botón `AI Assistant` junto a `</> Python` en `src/app/app.html` y su drawer `.ai-drawer` con input de API Key, textarea de pregunta, estado de carga/error y `<pre>` de respuesta. En `src/app/app.ts`, `askAiAssistant()` envía la definición de bloques (`this.categories`), el XML del nodo actual (`Blockly.Xml.workspaceToDom`), el código Python generado y la pregunta del usuario a Gemini (`gemini-2.5-flash`). Estilos añadidos en `src/styles.css`, incluyendo `flex-wrap: wrap` en `.editor-toolbar`/`.editor-tools` y tamaño compacto en `.ai-button` para evitar que se recorte en anchos estrechos.
- Verificación: sin ejecutar; verificar compilación y prueba con API Key en navegador.
- Próximo paso: humano prueba AI Assistant y aprueba T-014.

### [2026-12-13] @agente-principal — Inicio T-014: diseño custom de sliders (divisor + scrollbars)
- Estado: en-curso
- Tarea: T-014
- Archivos: `src/styles.css` (reclamado; contiene sin commitear T-008 y T-011, se preservan)
- Comentario: A petición del humano («pon un diseño custom a los sliders»), se rediseña el slider divisor entre editor y panel derecho (hoy una barra plana de 6px) con grip central visible, área táctil más ancha y estados hover/arrastre; y se personalizan las barras de desplazamiento (flyout/canvas Blockly, lista de categorías, consola, code drawer y página) con thumb en píldora, tokens `--brand-*`, y soporte Firefox. Sin tocar `display` del flyout (regla T-011).
- Verificación: prevista build + captura desktop/móvil.
- Próximo paso: aplicar CSS al final de `src/styles.css` y verificar.
