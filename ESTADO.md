# ESTADO.md — dashboard
Última actualización: 2026-09-24 (S1543). Aviso: CHANGELOG.md tiene entradas hasta 2026-11-05 (S1784/S1797: altas en PROYECTOS_DEF) que este ESTADO no detalla.

## Resumen
Dashboard operativo del ecosistema ZYA · Node.js + Express + HTML/CSS/JS vanilla · dashboard.zyaeti.mx · puerto 4600 · PC local

## Implementado ✅
- Stats del ecosistema (vía metadatos PROYECTOS_DEF + cálculo dinámico calcularProyectos())
- Tabla de todos los proyectos con estado
- Iframes integrados: ZYA Monitor + ZYA Changelog
- SSE para updates en tiempo real (/api/events)
- Lectura dinámica de deseimp/*.md: backlog, pendientes, hilos abiertos
- Documentación viva: 9 archivos .md accesibles desde /api/docs
- Auto-refresh configurable
- Git sync endpoint
- /api/toggle para habilitar/deshabilitar proyectos
- /api/correo endpoint
- v2.1.0 — Auditoría S12-C (2026-04-27): MAILCOW_KEY a .env, feedback widget, favicon agregados
- Health endpoint, no-cache, PM2, Cloudflare, Monitor
- MAILCOW_KEY en .env (no hardcodeado — fix S12-C)
- Dashboard registrado en zya-landing PROYECTOS_MAP (S631, commit ce3f80a — P15 resuelto)
- **T196 (2026-06-25):** auth `DASHBOARD_KEY` agregada en endpoints sensibles (`PUT /api/tareas/:id`, `GET /api/docs`, `GET /api/docs/:id`, `GET /api/correo`) — resuelve la vulnerabilidad crítica ASEG documentada en S1238.
- **T257 (2026-08-20):** bandeja de correo unificada — `GET /api/inbox` + `GET /api/inbox/body` (IMAP, 6 buzones, ver CHANGELOG) + sección "Bandeja de entrada" en UI.
- **S1291 (2026-06-27):** fix `clasificarEstado()` — no reconocía "COMPLETADO" (solo "completada"/"completo"), ~190 tareas aparecían como pendientes cuando eran ~20 reales. `listDocs()` ahora escanea `deseimp/` dinámicamente (9→21 documentos, ya no hardcodeado).
- Unipay y conta-ia registrados en `PROYECTOS_DEF` (2026-06-17)

## Pendientes 🔄
- Ninguno activo conocido

## Bugs conocidos 🐛
- Sin TypeScript — verificar manualmente (sin compilador de tipos)

## Deuda técnica ⚠️
- **Riesgo aceptado (S1703):** `imap-simple` (5.1.0) trae `imap`, `utf7` y `semver` 5.x con avisos altos (ReDoS) sin versión corregida; el arreglo que sugiere npm es bajar a `imap-simple@1.6.3`, que es absurdo. Solo se usa para leer buzones propios en nuestro Mailcow, no para aceptar conexiones de terceros. Pendiente de largo plazo: migrar a `imapflow`.
- Sin TypeScript — errores de tipo solo visibles en runtime
- README.md ausente
- `requireKey` middleware (server.js:16-20) es fail-closed: si `DASHBOARD_KEY` no está configurada, `process.exit(1)` al arrancar (server.js:10-13). `DASHBOARD_KEY` ya está documentada en `.env.example`.

## Próximas implementaciones 💡
- Agregar nuevos proyectos del ecosistema a PROYECTOS_DEF cuando se creen
- README.md (documentación mínima)

## Decisiones de arquitectura
- Sin framework frontend (HTML/CSS/JS vanilla) — herramienta interna, simplicidad sobre modernidad
- Sin BD — todo se lee dinámicamente de archivos .md y del filesystem
- SSE (no WebSockets) — updates unidireccionales del servidor son suficientes
- PROYECTOS_DEF con metadatos + calcularProyectos() dinámico — dos capas: estático + calculado

## Integraciones
- **ZYA Monitor** (monitor.zyaeti.mx) — iframe integrado
- **ZYA Changelog** (cambios.zyaeti.mx) — iframe integrado
- **deseimp/*.md** — lectura dinámica de backlog, pendientes, hilos
- **Mailcow** — /api/correo endpoint (MAILCOW_KEY en .env) + /api/inbox (IMAP directo, T257)

## Variables de entorno requeridas
- PORT=4600
- MAILCOW_KEY
- NODE_ENV=production
- INBOX_HOST / INBOX_PORT / INBOX_MAILBOXES (bandeja unificada, T257)

## Actualización S1543 (2026-09-24) — auditoría documental
- **A5 (commit ed49ac5, 2026-09-14):** `GET /api/tareas` ahora exige `requireKey` (`server.js:383`); no figuraba en este ESTADO.
- **T264 (2026-08-21):** fix del "Error al cargar bandeja" y auth autorreparable ante `DASHBOARD_KEY` vieja (commits 7fec17d, c14157a).
- **S1542 (2026-09-24):** 4 buzones agregados a bandeja/correo (commit 009b01c).
- **T260 sigue real:** `/api/stats` da `ultimo_commit:"sin-git"` en la mayoría de los proyectos porque git falla con "dubious ownership" bajo la cuenta SYSTEM. (El campo `git_sync` de `/api/stats` sí existe; lo que no existe es un endpoint aparte "Git sync".)
- **T260 resuelto (S1543):** `git -c safe.directory=*` en las tres invocaciones de git de `server.js`; `/api/stats` ya muestra el último commit real de los repos.
