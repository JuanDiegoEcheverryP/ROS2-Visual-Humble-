# Instrucciones para agentes — ROS2 Visual Humble FrontEnd

Antes de hacer cualquier cambio en este proyecto, **lee `AGENT-BOARD.md`
completo** (raíz de esta carpeta) y sigue su protocolo de coordinación:

1. Regístrate en el tablero con un id único.
2. Reclama una sola tarea (`en-curso`, con tus archivos y rama/worktree) antes de editar.
3. No toques archivos reclamados por otro agente ni cambios locales sin commitear
   (revisa `git status` primero).
4. Añade entradas al registro del tablero al empezar, al bloquearte y al terminar;
   nunca borres comentarios ajenos.
5. Al terminar, actualiza el tablero indicando la verificación ejecutada
   (build/tests) y deja la tarea en `en-revisión` o `hecha`.

El tablero es la fuente de verdad entre sesiones: si tu chat y el tablero
discrepan, prevalece el tablero.
