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
| `src/styles.css` | Tenía cambios locales sin commitear al crear este tablero (ancho del divisor de resize). No sobrescribir sin reclamarlo ni coordinar antes. | humano / sesión original |

## Registro de agentes

| Id | Desde | Rama / worktree | Tarea actual |
|---|---|---|---|
| `agente-principal` | 2026-12-13 | `main` | Libre (tablero creado) |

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

<!-- A partir de aquí, añade tus entradas en orden cronológico. -->
