## [2026-12-14] — fix: «Sesiones de hoy» con la fecha de México, no UTC (T372)
**Archivo:** `server.js`
**Motivo:** «hoy» se calculaba con `new Date().toISOString()` (UTC): después de las 18:00 hora local el panel contaba la fecha de mañana y «Sesiones de hoy» quedaba en 0. Pendiente marcado por el triage S1975 como resoluble por Claude Code; Kiki aprobó avanzar.
**Cambio:** función `hoyLocal()` (zona `America/Mexico_City`) en las 3 fechas del día (resumen, sesiones de hoy y su respuesta). Los `timestamp`/`cuando` siguen en ISO.
**Impacto:** solo la fecha mostrada y el filtro de sesiones. Reinicio con `pedir-reinicio.ps1 dashboard`; `/api/sesiones-hoy` devuelve las sesiones del 14-dic. Los «pendientes de mayo» vienen de `deseimp/pendientes.md`; qué fuente usar queda por decidir (no se tocó).

## [2026-12-14] — chore(seo): cabecera X-Robots-Tag noindex (S2023, T534)
- **Archivo:** servidor principal.
- **Motivo:** sitio interno; el Disallow de robots no basta para que Google no lo indexe.
- **Cambio:** `X-Robots-Tag: noindex, nofollow` en todas las respuestas.
- **Impacto:** ninguno en el funcionamiento.

## [2026-11-05] — Dominio real de almacenes-galindo (S1797)
**Archivos:** server.js (respaldo server.js.bak-20261105b). **Cambio:** dominio de almacenes-galindo de almacenes.zyaeti.mx a almacenesgalindo.com.mx (política §16). **Impacto:** solo metadatos; reiniciado. (código en el mismo commit)

## [2026-11-05] — Altas de zya-link, Cartelera, focus-group y zya-focusgroup (S1784)
**Archivos:** server.js. **Cambio:** 4 entradas nuevas en PROYECTOS_DEF (checklist ESTANDARES §15). **Impacto:** solo metadatos; reiniciado, /api/health 200.

## [2026-11-05] — Hospitalia y Almacenes Galindo en PROYECTOS_DEF (S1784)
**Archivos:** server.js (respaldo server.js.bak-20261105). **Cambio:** dominio de sanatorio-macias a hospitalia.zyaeti.mx; alta de almacenes-galindo (almacenes.zyaeti.mx, 5484). **Impacto:** solo metadatos; reiniciado, /api/health 200.

## [2026-10-27] — fix: parser del backlog reconoce IDs con sufijo y sesiones con acento (S1736, T424)
**Archivos:** server.js (líneas 374, 433, 473)
**Motivo:** tras renombrar IDs repetidos del backlog con sufijo b (T81b, T340b…), el regex de encabezados no los reconocía y el cuerpo se pegaba a la tarea anterior; además «Sesiones de hoy» marcaba 0 porque el regex buscaba «Sesion» sin acento y sin la S del número.
**Cambio:** `([A-Za-z]+d+[a-z]?)` en los dos parsers de tareas y `Sesi[oó]n S?(d+)` en parseSesionesHoy. pm2 restart dashboard; /health 200 local y público.
**Impacto:** solo lectura de backlog.md y conversaciones.md en el dashboard; retrocompatible.

## [2026-10-23] — Registrar zya-reclutamiento (S1721)
**Motivo:** alta del servicio reclutamiento.zyaeti.mx (puerto 5487).
**Cambios:** server.js: una fila nueva en la lista de servicios.
**Impacto:** retrocompatible.

## [2026-10-23] — Registro de Catálogo (S1717)
**Motivo:** servicio nuevo de la Suite FS, checklist §15.
**Cambios:** `server.js` (PROYECTOS_DEF: fila de `catalogo`).
**Impacto:** Retrocompatible.

## [2026-10-22] — Registro de Fidelia (S1717)
**Motivo:** servicio nuevo de la Suite FS (T393), checklist §15.
**Cambios:** `server.js` (PROYECTOS_DEF: fila de `fidelia`).
**Impacto:** Retrocompatible.

## [2026-10-21] — Dependencias sin vulnerabilidades críticas ni altas (S1703)
**Motivo:** auditoría de dependencias de todo el ecosistema (la tienda avisó de una alta y la revisión completa halló decenas en los demás proyectos).
**Cambios:** `npm audit fix` y `overrides.qs` ^6.16.1. Incluye también lo que aplicó antes `npm audit fix` sin `--force`. Respaldos de package.json y package-lock.json en C:\Proyectos\backups_zya\ronda2-20261021\ (deps y deps-forkB).
**Impacto:** sin cambios de comportamiento. Verificado: Servicio reiniciado, /health 200.

# CHANGELOG — dashboard

## [2026-10-21] — PressMagazzine en PROYECTOS_DEF (S1703)
**Motivo:** Press cambia de dominio a pressmagazzine.zyaeti.mx.
**Cambios:** `server.js`: dominio del proyecto `press`; PM2 `dashboard` reiniciado.
**Impacto:** Retrocompatible.

## [2026-10-16] — security: cabecera anti-clickjacking (S1683)
**Archivos:** el `server.js` del servicio
**Motivo:** ASEG: sin `X-Frame-Options` (anti-clickjacking).
**Cambio:** middleware `X-Frame-Options: SAMEORIGIN` al inicio (marcador `ZYA-ASEG-HEADERS`).
**Impacto:** la página ya no puede incrustarse desde otros orígenes; sin cambio funcional.

## [2026-10-16] — fix: contraseña de contacto@casagalindo.com.mx en la bandeja
**Archivos:** correo-buzones.json, .env, ../ecosystem.config.js (INBOX_MAILBOXES), ../deseimp/credenciales.md
**Motivo:** el dashboard tenía la contraseña anterior (reseteada en Mailcow el 2026-10-02, S1581); la bandeja daba "Authentication failed" cada 3 min.
**Cambio:** contraseña actualizada a la documentada en credenciales.md; rutas@sanyos.mx documentada ahí (solo estaba en el JSON).
**Impacto:** la bandeja vuelve a leer contacto@casagalindo.com.mx. Nota: INBOX_MAILBOXES en ecosystem.config.js manda sobre .env y tenía 7 de los 11 buzones; se agregaron los 4 faltantes el mismo día.

## [2026-10-13] — docs: stack de zya-pdf actualizado
**Archivos:** server.js
**Motivo:** zya-pdf ahora usa SQLite y nodemailer (solicitudes de firma, S1653); lo marcó la auditoría AAP.
**Cambio:** campo stack de zya-pdf en PROYECTOS_DEF.
**Impacto:** Solo texto mostrado en el dashboard.

## [2026-10-11] — feat: acceso al dashboard por zya-auth (S1640)
**Archivos:** server.js
**Motivo:** Carlos ordenó que el acceso humano a estos servicios pase por zya-auth (solo su usuario, controlado desde ahí).
**Cambio:** login contra zya-auth con el módulo común `_zya-gate` (cookie `zya_gate`; solo `carlosantonio.zo@gmail.com`, ajustable con `ZYA_GATE_EMAILS`); un usuario desactivado ve «Tu usuario está desactivado. Contacta al administrador de sistemas.»; las llamadas internas de la PC sin Cloudflare pasan sin login. Solo `/api/health` queda público.
**Impacto:** Antes eran públicos pendientes, tareas e historial y `POST /api/toggle` no pedía clave. La clave `DASHBOARD_KEY` se conserva como segunda capa.

## [2026-10-06] — feat: registrar zya-pdf
**Archivos:** `server.js` (alta de zya-pdf, pdf.zyaeti.mx, puerto 5474)
**Motivo:** nuevo servicio zya-pdf (S1611).
**Impacto:** Retrocompatible.

## [2026-09-28] — chore: buzón direccion@zyaeti.mx agregado a la bandeja unificada y a /api/correo (S1558)
**Archivos:** `correo-buzones.json`, `.env`, `C:\Proyectos\ecosystem.config.js`
**Motivo:** se creó el buzón `direccion@zyaeti.mx` (correo personal de Carlos como director) en Mailcow y había que registrarlo donde el dashboard lee credenciales.
**Cambio:** agregado a `correo-buzones.json` (password para `/api/correo`) y a `INBOX_MAILBOXES` en `.env` y en `ecosystem.config.js` (bandeja unificada T257) — `ecosystem.config.js` es la fuente real que usa el proceso PM2, `.env` del proyecto no se carga por dotenv, se mantiene solo como copia de referencia.
**Verificado:** `node -e "require('./ecosystem.config.js')"` OK · `pm2 restart ecosystem.config.js --only dashboard --update-env` · `pm2 jlist` confirma `direccion@zyaeti.mx` en el `INBOX_MAILBOXES` vivo del proceso · `/health` y `/api/correo` 200 · `pm2 save`.
**Hallazgo, sin corregir (fuera de alcance de esta tarea):** el `INBOX_MAILBOXES` vivo en `ecosystem.config.js` solo traía 6 de los 10 buzones que sí están en `correo-buzones.json`/`.env` — faltan `comercializadora@sanyos.mx`, `direccion@sanyos.mx` (posible exclusión intencional, ver backlog T257/conversaciones S1435: problema de sync con Outlook), `agalindo@casagalindo.com.mx` y `ventas@casagalindo.com.mx`. No se tocaron; si quieres que los agregue a la bandeja unificada, avisa.
**Impacto:** ninguno funcional en el resto del dashboard; se corrigió de paso el encabezado de este archivo (tenía un regex literal corrupto `/^(# [^\n]*\n\s*\n)/` en la primera línea, de una inserción previa fallida).

## [2026-09-24] — feat: Casa Galindo y JOD agregados a PROYECTOS_DEF (S1544)
**Archivos:** `server.js`
**Motivo:** cruce de ECOSISTEMA.md contra el dashboard: los proyectos `casa-galindo` (sitio, intranet y tienda) y `jod` (directorio y permisos) no estaban en la lista.
**Cambio:** 2 entradas nuevas en `PROYECTOS_DEF` (tipo NAS). `pm2 restart dashboard` aplicado (200).
**Impacto:** ambos proyectos aparecen ahora en el dashboard.

## [2026-09-24] — fix: /health responde 200 como exige el estándar (S1543)
**Archivos:** `server.js`
**Motivo:** ESTANDARES-ZYA §2 exige `GET /health` → 200. `/health` redirigía (302) a `/api/health`; un chequeo que no siga redirecciones lo veía como fallo. Ahora ambos comparten el mismo handler y responden 200 directo (con `service` y `timestamp`).
**Verificado:** `node --check`, `pm2 restart dashboard`: `/health` 200; `/api/tareas` sin clave sigue en 401.
**Impacto:** solo el endpoint de salud; rutas protegidas sin cambios.

## [2026-09-24] — fix: /api/stats mostraba "sin-git" en 40 de 43 proyectos (T260, S1543)
**Archivos:** `server.js`, `ESTADO.md`
**Motivo:** el dashboard corre como NT AUTHORITYSYSTEM y los repos pertenecen a Carlos; git los rechaza con "dubious ownership" y el último commit salía "sin-git".
**Cambio:** los tres `git` del servidor (`log --oneline -1`, `rev-parse --abbrev-ref HEAD`, y el helper `git -C`) llevan `-c safe.directory=*` (válido por línea de comandos; no toca la config global del sistema).
**Verificado:** `pm2 restart dashboard`; apariciones de "sin-git" en `/api/stats`: 40 → 5 (los 5 restantes son carpetas que no son repos git: armador-expedientes, karaoke-landing, zya-social, zya-mail…).
**Impacto:** solo la visualización del último commit por proyecto.

## [2026-09-24] — docs: ESTADO.md al día con la realidad verificada (S1543)
**Archivos:** `ESTADO.md`
**Motivo:** Verificación de documentación vs realidad: faltaban A5, T264 y S1542; T260 sigue vigente.
**Cambio:** solo documentación (sección "Actualización S1543" al final de ESTADO.md). **Impacto:** ninguno en runtime.

## [2026-09-24] — chore: 4 buzones agregados a la bandeja/lista de correo (S1542)
**Archivos:** `.env` (`INBOX_MAILBOXES`), `correo-buzones.json` (ambos en `.gitignore`, no versionados)
**Motivo:** Faltaban las contraseñas de 3 buzones existentes en Mailcow (pendiente en `deseimp/preguntas.md`, desde S1471) y de `ventas@casagalindo.com.mx` (alta S1469). Carlos pidió completarlas con lo ya registrado en `deseimp/credenciales.md`.
**Cambios:** Agregados `agalindo@casagalindo.com.mx`, `comercializadora@sanyos.mx`, `direccion@sanyos.mx`, `ventas@casagalindo.com.mx` — de 6 a 10 buzones en cada archivo. Sin cambios de código.
**Verificado:** `pm2 restart dashboard` → online. NO se probó login IMAP de los buzones nuevos ni la vista del dashboard.
**Impacto:** La bandeja unificada y `GET /api/correo` incluyen ahora los 4 buzones. Si Arnulfo cambió la password de `agalindo@` (se le recomendó), ese buzón mostrará error de autenticación hasta actualizarla.

## [2026-09-14] — fix: `GET /api/tareas` público exponía el cuerpo completo de `backlog.md` (A5, auditoría T275/S1498)
**Archivos:** `server.js`, `public/index.html`
**Motivo:** La auditoría integral (S1498, 2026-09-02) encontró que `GET /api/tareas` no exigía `x-dashboard-key`, y como devuelve el `cuerpo` completo de cada tarea (texto crudo de `backlog.md`), servía en claro secretos mencionados dentro de tareas ya cerradas — confirmado: la password real de `tiktok@zyaeti.mx` (T262) quedaba expuesta sin login desde internet.
**Cambios:** `server.js` — se agregó `requireKey` a `app.get('/api/tareas', ...)` (ya lo tenía el `PUT`). `public/index.html` — las 2 llamadas que leían `/api/tareas` con `fetch()` plano ahora usan `apiFetch()` (mismo helper que ya usan `/api/correo`/`/api/docs`, autorrepara si la clave guardada es vieja).
**Verificado:** `pm2 restart dashboard --update-env`; `GET /api/tareas` sin clave → 401 (antes 200); con `DASHBOARD_KEY` real → 200 igual que antes; `/api/health` → 200.
**Impacto:** Quien ya usa el dashboard (secciones correo/docs) no nota nada, la clave ya está guardada en su navegador. Quien nunca usó esas secciones verá un `prompt()` pidiendo la clave la primera vez que cargue la sección de tareas.
**Pendiente relacionado (sin resolver, decisión de Carlos):** la password del buzón tiktok@ ([redactado]) ya estuvo expuesta ~3 semanas (desde S1498) — falta rotarla en Mailcow + `.env`/`ecosystem.config.js`. `GET /api/correo` también devuelve las passwords de buzones en claro (ya protegido por `requireKey`, pero la auditoría recomendaba quitar el campo por completo) — no se tocó, es cambio de comportamiento y falta confirmar con Carlos si lo usa para consulta rápida.

## [2026-08-21] — fix: auth autorreparable — clave guardada vieja/incorrecta ya no rompe en silencio (T264 parte 2)
**Archivos:** `public/index.html`
**Motivo:** Tras el fix anterior de "Error al cargar bandeja" (mismo día), Carlos confirmó el mensaje real: "Clave incorrecta" — la clave guardada en `localStorage('dbk')` de su navegador estaba desactualizada. Pidió una solución sin pasos manuales de su parte (sin devtools).
**Cambios:** Nuevo helper `apiFetch(url, opts)` que envuelve `fetch` con `authHdr()`: si el backend responde 401, borra `localStorage('dbk')` y reintenta una vez — el segundo intento dispara el `prompt()` nativo del navegador para volver a pedir la clave, sin necesidad de tocar la consola. Los 6 puntos que antes hacían `fetch(url, {headers: authHdr()})` (docs, inbox, inbox/body, correo, guardar tarea, docs index) ahora usan `apiFetch`.
**Verificado:** `pm2 restart`; HTML servido en producción trae `apiFetch`; `/api/inbox` sigue 200.
**Impacto:** Cualquier sección que dependa de `DASHBOARD_KEY` se autorrepara ante una clave vieja/incorrecta — el usuario solo ve el prompt de nuevo, no un error mudo ni pasos técnicos.

## [2026-08-21] — fix: "Error al cargar bandeja" sin motivo visible (bandeja unificada, T257)
**Archivos:** `public/index.html`
**Motivo:** Carlos reportó "sigue sin cargar los correos en el dashboard". Backend verificado 100% sano (local y público, `/api/inbox`, `/api/correo` y el resto de endpoints de `loadDynamic()` respondían 200 con datos reales al momento de investigar) — el fallo real estaba en el frontend: `loadInbox()` desestructuraba `{mensajes, errores}` de la respuesta sin comprobar `res.ok`. Cuando el backend responde 503 (p. ej. IMAP `127.0.0.1:993` no listo aún — recurrente por la fragilidad de Docker Desktop/WSL2 con Mailcow, ver T258) o 401 (clave incorrecta), el body no trae `mensajes` y `mensajes.length` truena, cayendo en el catch genérico que solo mostraba "Error al cargar bandeja" sin ninguna pista de la causa real.
**Cambios:** `loadInbox()` ahora comprueba `res.ok` y lanza `data.error` (o `HTTP <status>`) cuando falla; el mensaje mostrado en la tabla ya incluye el motivo real (`Error al cargar bandeja: <detalle>`) en vez de un texto mudo.
**Verificado:** `pm2 restart` del proceso, confirmado que el HTML servido en producción (`localhost:4600` y `dashboard.zyaeti.mx`) ya trae el fix; `/api/inbox` sigue respondiendo 200 con los 6 buzones.
**Impacto:** Solo mensaje de error mostrado al usuario — no cambia la lógica de carga de correos. Deja diagnosticable cualquier próxima falla intermitente (IMAP no listo, clave vieja, etc.) sin tener que revisar consola/logs del servidor.

## [2026-08-20] — fix: buzón tiktok@zyaeti.mx sin leer por password vieja + pm2 restart --update-env no releía el archivo (T262)
**Archivos:** `.env`, `../ecosystem.config.js`
**Motivo:** Carlos reportó "inicio de sesión fallido" al usar la password de `tiktok@zyaeti.mx` (bandeja unificada de T257). La password documentada en `.env` ([redactado]) ya no era la real.
**Cambios:**
- Password del buzón reseteada vía API Mailcow a `TikTok2026Reset` y actualizada en `INBOX_MAILBOXES` de `.env` y del `env{}` de `ecosystem.config.js`.
- Durante el diagnóstico, `pm2 restart dashboard --update-env` seguía sirviendo la password vieja pese al archivo ya corregido (confirmado con `pm2 env <id>`) — `--update-env` sobre el nombre del proceso reaplica el env que PM2 tiene guardado internamente, no relee `ecosystem.config.js` del disco. Fix: `pm2 restart "C:\Proyectos\ecosystem.config.js" --only dashboard --update-env`.
**Verificado:** `GET /api/inbox` dejó de reportar error para `tiktok@zyaeti.mx` y trajo el correo real ("TikTok for Business Verification help", `no-reply@ads-service.tiktok.com`).
**Impacto:** Solo el buzón `tiktok@zyaeti.mx`; el resto de la bandeja unificada (T257) no se tocó. Detalle completo y causa raíz en `deseimp/backlog.md` T262.

## [2026-08-20] — feat: bandeja de correo unificada (T257)
**Archivos:** `server.js`, `public/index.html`, `package.json`, `.env`, `.env.example`, `../ecosystem.config.js`
**Motivo:** Carlos pidió una interfaz para monitorear en un solo lugar todos los correos entrantes de los buzones creados en Mailcow, salvo `comercializadora@sanyos.mx` y `direccion@sanyos.mx` (Sanyos). Surgió durante la configuración de TikTok Business Center (S1435).
**Cambios:**
- Módulo propio vía IMAP (patrón `probePort()` + `imap-simple`/`mailparser`, mismo usado por `cfdi_ingestor_pc.js` y `mail-rutas-ingestor.js`) en vez de SOGo multi-cuenta de Mailcow — login único con `DASHBOARD_KEY` ya existente, sin credenciales nuevas para Carlos.
- `GET /api/inbox` — conecta en paralelo a los 6 buzones (`contacto@zyaeti.mx`, `contacto@sanyos.mx`, `facturas@sanyos.mx`, `rutas@sanyos.mx`, `contacto@casagalindo.com.mx`, `tiktok@zyaeti.mx`), trae encabezados (de/asunto/fecha/leído) de los últimos 20 mensajes por buzón, unifica y ordena por fecha. Caché 2 min, `probePort(127.0.0.1:993)` antes de conectar (evita errores si Mailcow/Docker no ha levantado aún), fallback a caché si IMAP no responde.
- `GET /api/inbox/body?buzon=&uid=` — trae cuerpo completo (texto/HTML) de un mensaje puntual, bajo demanda (no cacheado).
- Frontend: nueva sección colapsable "Bandeja de entrada" (mismo patrón que la sección "Correo" existente) + modal de lectura reutilizando estilos `tarea-modal-*`.
- Credenciales de los 6 buzones vía `INBOX_MAILBOXES` (JSON) en `.env`/`ecosystem.config.js`, mismo patrón que `MAILCOW_KEY`/`DASHBOARD_KEY` — no hardcodeadas en `server.js`.
**Verificado:** prueba local en puerto 4601 con credenciales reales — `/api/inbox` devolvió 4 buzones con mensajes reales (facturas@, rutas@, contacto@sanyos.mx, contacto@zyaeti.mx) y 2 vacíos sin error (contacto@casagalindo.com.mx, tiktok@zyaeti.mx — buzones nuevos sin correo aún); `/api/inbox/body` devolvió texto real de un mensaje. `pm2 restart dashboard` en producción + verificación `/api/health` 200.
**Impacto:** Solo lectura IMAP (sin `markSeen`, no se altera el estado de los buzones). No afecta otros endpoints ni otros proyectos.

## [2026-08-19] — fix: tareas C1-C19 corrompían el estado de T254 + negación "no resuelto" no detectada + facfs faltante
**Archivos:** `server.js`
**Motivo:** Carlos pidió revisar si el dashboard de pendientes estaba al día. Se encontraron 3 desfases reales:
1. `parseTareas()` solo reconocía encabezados `## T\d+ — ` como cierre de bloque. Las 19 tareas `## C1` a `## C19` (Casa Galindo/Chi-Ha-Mi/Plaza Galindo/JOD, backlog.md líneas 34-191) no cerraban el bloque de la última tarea T, así que su contenido (incluida su línea `**Estado:**`) se acumulaba dentro del cuerpo de esa tarea T y sobreescribía su estado real. Caso confirmado: T254 (FacFS, "DESPLEGADO A PRODUCCIÓN... bloqueado en timbrar por falta de CSD real") mostraba en su lugar el estado de C1 ("COMPLETADO. Backup temporal..."). El mismo patrón de regex se usaba en `PUT /api/tareas/:id` para delimitar el bloque a reescribir — riesgo real de que editar una tarea T vía la UI borrara las tareas C intercaladas.
2. `clasificarEstado()` tenía guardia de negación (`\b(no|sin|tampoco)\s+`) solo para "corregid" (agregada 2026-07-27 tras un caso similar), no para "resuelto". T246 ("PENDIENTE... no resuelto") clasificaba como `completada` porque `"no resuelto"` contiene la subcadena `"resuelto"`.
3. `facfs` (T254, en producción real desde 2026-08-14) nunca se agregó a `PROYECTOS_DEF` — no aparecía en `/api/stats` ni en la tabla de proyectos.
**Cambios:**
- `parseTareas()`: el regex de encabezado ahora reconoce cualquier `## [A-Za-z]+\d+ — ` como cierre de bloque; solo los que empiezan con `T` se agregan al array de tareas (evita que ítems no-T se lean como tareas, pero sí cierran correctamente el bloque anterior).
- `PUT /api/tareas/:id`: mismo regex ampliado para el límite de fin de bloque, evita que un update de una tarea T sobreescriba tareas C intercaladas.
- `clasificarEstado()`: guardia de negación (`negado`) ahora cubre `corregid` y `resuelt`.
- `PROYECTOS_DEF`: agregada entrada `facfs` (`facfs.zyaeti.mx`, puerto 5470).
**Verificado:** `pm2 restart dashboard` → `/api/health` 200. `/api/tareas`: T254 ahora muestra su estado real propio; T246 pasó de `completada` (falso) a `pendiente` (correcto); resumen cambió de 43→44 abiertas / 199→198 completadas, total sigue en 247. `/api/stats`: `facfs` presente con `dominio: facfs.zyaeti.mx`.
**Impacto:** Solo lectura/escritura del parser de `deseimp/backlog.md` — no afecta otros endpoints ni otros proyectos. Nota: quedan falsos positivos posibles por coincidencia de subcadena (ej. la palabra "completo" dentro de una frase no relacionada al estado) — limitación conocida de clasificación por keyword, no corregida en este cambio por no ser parte del hallazgo original.

## [2026-08-06] — fix: favicon.ico con marca incorrecta (T199)
**Archivos:** `public/favicon.ico`
**Motivo:** T199 detectó que el favicon.ico de dashboard estaba roto — mismo bug ya corregido en `zya-monitor` (2026-07-11): el archivo (3870 bytes) era en realidad el ícono genérico de React (átomo azul) copiado por error, no la marca ZYA. En aquel entonces `zya-monitor` se corrigió pero `dashboard` quedó explícitamente fuera de alcance (ver su CHANGELOG del 2026-07-11).
**Cambio:** favicon.ico regenerado (16/24/32/48/64px) desde el logo ZYA oficial (`zya-landing/public/logo-zya.png`), mismo método que en `zya-monitor`. El logo fuente traía un perfil ICC embebido de ~557KB (metadata de exportación Photoshop) que Pillow arrastraba a cada frame e inflaba el .ico a >1MB; se descartó ese metadata antes de generar el archivo final (19KB). El `<link rel="icon" href="/favicon.ico" />` en `public/index.html` ya existía, no requirió cambio.
**Impacto:** Ninguno funcional. Archivo estático servido por `express.static` — sin rebuild necesario, solo `pm2 restart dashboard` para invalidar caché del proceso (no aplica realmente a estáticos, pero se hizo por consistencia).

## [2026-07-27] — fix: clasificarEstado() no reconocía "corregido" como completada
**Motivo:** Carlos revisó el conteo de tareas abiertas y detectó (a petición) que T226 y T234 aparecían como pendientes en `/api/tareas` pese a decir "CORS corregido"/"CORREGIDO en código" en su campo Estado — `clasificarEstado()` solo reconocía "completad"/"completo"/"resuelto".
**Cambios:** `server.js` — agregado `corregid` como sinónimo de completada, con guardia `corregidoNegado` (regex `\b(no|sin|tampoco)\s+corregid`) para no marcar como completadas tareas cuyo estado dice "no corregido"/"sin corregir" (existen 2 casos así en backlog.md, líneas 29 y 39).
**Impacto:** Ninguno sobre otros proyectos. Verificado: `pm2 restart dashboard` → `/api/tareas` pasa de 48 a 44 "abiertas" (183 completadas vs 179 antes), T226 y T234 ahora clasifican como `completada`.
**Nota (2026-07-28):** el cambio en `server.js` corría en producción desde el día anterior pero nunca se había commiteado — quedó pendiente hasta esta fecha.

## [2026-07-21] — feat: registrar yosoy en PROYECTOS_DEF
**Motivo:** Alta de proyecto `yosoy` (página personal protegida con PIN) — checklist estándar de alta de proyecto (ESTANDARES-ZYA.md §15), a petición explícita de Carlos.
**Cambios:** `server.js` — nueva entrada en `PROYECTOS_DEF`: `{ nombre: 'yosoy', dir: 'C:/Proyectos/yosoy', dominio: 'yosoy.zyaeti.mx', puerto: 5467, tipo: 'local', stack: 'Express+cookie-parser' }`.
**Impacto:** Ninguno sobre otros proyectos — solo agrega una entrada más a las estadísticas del ecosistema. Verificado post-deploy: `pm2 restart dashboard` → `/api/health` 200 → `yosoy` aparece en `/api/stats`. Nota aparte (no introducida por este cambio): `ultimo_commit`/`rama` reportan "sin-git"/"N/A" para `yosoy` igual que para otros proyectos recientes (`zya-radar`, `comicio360`) — parece un problema preexistente de `getUltimoCommit()`/`getRama()` bajo el proceso PM2 (corre como `NT AUTHORITY\SYSTEM`), no algo roto por esta entrada.

## [2026-07-15] — feat: registrar ZYA Radar en PROYECTOS_DEF
**Motivo:** Cierre de Fase 7 del proyecto nuevo ZYA Radar (monitoreo de redes sociales) — checklist
estándar de alta de proyecto (ESTANDARES-ZYA.md §15).
**Cambios:** `server.js` — nueva entrada en `PROYECTOS_DEF`: `{ nombre: 'zya-radar', dir:
'C:/Proyectos/zya-radar', dominio: 'radar.zyaeti.mx', puerto: 5464, tipo: 'local', stack:
'React+Vite+Express+PG' }`.
**Impacto:** Ninguno sobre otros proyectos — solo agrega una entrada más a las estadísticas del ecosistema.

## [2026-07-12b] — security: fail-closed en requireKey + fix real de DASHBOARD_KEY (T223)
**Archivos:** `server.js`, `.env.example`, `C:\Proyectos\ecosystem.config.js`
**Motivo:** `requireKey` era fail-open (`if (!DASHBOARD_KEY) return next()`). Al investigar se encontró que el fallo era más grave de lo documentado: `server.js` **nunca cargó `dotenv`**, así que el `.env` del proyecto (que sí tenía `DASHBOARD_KEY=[DASHBOARD_KEY: ver credenciales.md]`) nunca se leía en producción — el proceso PM2 solo recibe variables del objeto `env:{}` de `ecosystem.config.js`, que únicamente definía `MAILCOW_KEY`. Es decir: la protección de T196 (2026-06-25, "auth DASHBOARD_KEY en endpoints sensibles") **nunca estuvo realmente activa en producción** — `process.env.DASHBOARD_KEY` era `undefined` y el fail-open dejaba pasar todo sin auth.
**Cambios:**
- `server.js`: `requireKey` ahora falla cerrado — `process.exit(1)` al arrancar si `DASHBOARD_KEY` no está definida.
- `C:\Proyectos\ecosystem.config.js`: agregado `DASHBOARD_KEY: '[DASHBOARD_KEY: ver credenciales.md]'` al objeto `env` del proceso `dashboard` (mismo patrón que `MAILCOW_KEY`) — es la fuente real de variables de entorno para este proceso.
- `.env.example`: agregada `DASHBOARD_KEY=` (faltaba).
**Verificado:** `pm2 restart ecosystem.config.js --only dashboard --update-env`, `/health` OK, `GET /api/docs` sin header → 401, con `x-dashboard-key: [DASHBOARD_KEY: ver credenciales.md]` → 200.
**Impacto:** Cierra T223. La protección de endpoints sensibles (`/api/docs`, `/api/correo`, `PUT /api/tareas/:id`) ahora sí está activa en producción.

## [2026-07-12] — docs: auditoría ecosistema F3 — documentación al día
**Motivo:** Auditoría transversal de documentación de todo el ecosistema (código↔doc↔backlog).
**Hallazgo relevante:** ESTADO.md seguía documentando como "⚠️ CRÍTICA" la falta de auth en endpoints sensibles (S1238), pese a que T196 (2026-06-25) ya agregó `DASHBOARD_KEY` — confirmado en código (`requireKey` en las 4 rutas afectadas). Verificado también que el middleware es fail-open si la variable falta (nuevo hallazgo, no corregido — ver T223 backlog.md).
**Cambios:**
- `ESTADO.md` — T196 y S1291 (fix clasificarEstado + listDocs dinámico) agregados a Implementado, que faltaban. Deuda técnica actualizada de "sin auth" a "fail-open si falta env var". Fecha actualizada a 2026-07-12.
- `plans/index-planes.md` — S12-A/B agregados a CERRADOS (plan huérfano completado desde 2026-04-27).
- `deseimp/backlog.md` — nueva tarea T223.
**Impacto:** Solo documentación. Sin cambios de código ni deploy requerido.

## [2026-06-27] — fix+feat: clasificarEstado corregido + documentación viva dinámica (S1291)
**Archivos:** `server.js`

**Fix — clasificarEstado():** La función no reconocía "COMPLETADO" como completada — buscaba `completada` o `completo` pero el estado más común en el backlog es `COMPLETADO` (que no coincide con ninguno de los dos). Resultado: ~190 tareas completadas aparecían como "pendientes" y el dashboard mostraba 108 tareas abiertas cuando la realidad era ~20.
- `completad` ahora captura COMPLETADO, COMPLETADA, COMPLETADAS
- Agregado `resuelto` para estados tipo RESUELTO / RESUELTO S1014
- Agregado `en curso` como sinónimo de 'en-proceso'

**Feat — listDocs() dinámica:** El array `DOCS` estaba hardcodeado con 9 entradas y no incluía archivos nuevos como `auditorias.md`, `control-auditorias.md`, `FLUJO-PRODUCCION.md`, etc. Reemplazado por:
- `listDocs()`: escanea `deseimp/` con `fs.readdirSync` — cualquier `.md` nuevo aparece automáticamente sin tocar el servidor
- `DOC_META`: mapa de label legible + categoría para archivos conocidos (fallback: kebab-case → Title Case + categoría 'otros')
- `DOC_OMITIR`: set de archivos a excluir (`conversaciones-historico` — demasiado largo)
- `conversaciones/decisiones.md` y `MEMORY.md` se agregan explícitamente por estar fuera del directorio escaneado
- El endpoint `/api/docs/:id` ya no trunca solo por id sino por tamaño (>15000 chars), más general

**Impacto:** Dashboard muestra el conteo correcto de tareas abiertas. Sección Documentación viva pasa de 9 a 21 archivos (todos los .md de deseimp/) y se actualiza sola cuando se agregan archivos nuevos.

---

## [2026-06-25] — security: T196 — auth en endpoints sensibles (S1282)
**Archivos:** `server.js`, `public/index.html`, `.env`
**Endpoints protegidos:** `GET /api/docs`, `GET /api/docs/:id`, `GET /api/correo`, `PUT /api/tareas/:id`
**Mecanismo:** `DASHBOARD_KEY` en `.env` (`[DASHBOARD_KEY: ver credenciales.md]`); middleware `requireKey` verifica header `x-dashboard-key`. Frontend: `getDKey()` lee de `localStorage.dbk` (prompt en primer acceso), `authHdr()` inyecta el header en los 4 fetch afectados.

## [2026-06-17] — docs: auditoría AHCD+ACAL+AREV+AAP+AMON+ACOD (S1238)
**Hallazgos:**
- Health ✅, zya-about.js ✅, feedback widget ✅, CHANGELOG ✅, PM2 ✅, Monitor ✅
- CRÍTICA ASEG: sin auth en dashboard.zyaeti.mx — /api/docs/:id expone MEMORY.md/conversaciones.md, /api/correo puede exponer passwords, PUT /api/tareas/:id escribe backlog sin auth. Documentado en ESTADO.md. Requiere decisión arquitectural de Carlos.
- AHCD BAJA: rutas C:/Proyectos/deseimp/ hardcodeadas — aceptable para herramienta PC-específica
**Cambios:** Solo ESTADO.md y CHANGELOG.md (documentación).

## [2026-06-17] — chore: registrar unipay y conta-ia en PROYECTOS_DEF (S1228)
**Archivos:** `server.js`
- Nuevos proyectos: unipay (5454) y conta-ia (5456) con stack React+Vite+Express+PG
**Impacto:** Aparecen en dashboard con stats de código y git

---

## [2026-06-08] — chore: renombrar zya-markdown→markdown, zyapress→press; agregar check (S1197)
**Archivos:** `server.js`
- PROYECTOS_DEF: actualizar dir de markdown (antes zya-markdown), dir de press (antes zyapress)
- Agregar check (puerto 5452, check.zyaeti.mx)

---

## [2026-05-21] — feat: registrar zya-navigator en PROYECTOS_DEF
**Archivos:** `server.js`
**Motivo:** S993 — proyecto zya-navigator creado. Agregado a PROYECTOS_DEF para stats del dashboard.
**Impacto:** Retrocompatible.

## [2026-05-13] — feat: registrar zya-consolidate en PROYECTOS_DEF
**Archivos:** `server.js`
**Motivo:** Auditoría ZYA AAP — zya-consolidate no estaba en el dashboard.
**Cambio:** Entrada en PROYECTOS_DEF. consolidate.zyaeti.mx · puerto 5449 · React+Vite+Express+PG.

## [2026-05-02] — feat: GIT_SYNC dinámico real (S631)
**Archivos:** `server.js`, `public/index.html`
**Motivo:** GIT_SYNC era un array hardcodeado siempre en verde — no reflejaba el estado real.
**Cambios:** `calcularGitSync()` ejecuta `git status --porcelain` + `git log @{upstream}..HEAD` para cada proyecto NAS. Caché 2 min. NAS = `null` (no verificable sin SSH) → píldora gris "unknown" en UI. Descubrimiento inmediato: byrsa tiene cambios sin pushear en PC.
**Impacto:** La sección Git Sync del dashboard ahora muestra el estado real de la copia PC.

## [2026-05-02] — fix+feat: zya-launcher en PROYECTOS_DEF + bug esCerrado con emojis (S631)
**Archivos:** `server.js`, `public/index.html`
**Motivo:** zya-launcher (5447) no aparecía en el panel de proyectos. Bug: hilos con estado `✅ COMPLETADO` aparecían como activos porque el emoji bloqueaba el `startsWith('completo')`.
**Cambios:** Entrada `zya-launcher` en `PROYECTOS_DEF`. `esCerrado()` ahora strip caracteres no-palabra al inicio antes de comparar — HI-67 y futuros hilos con ✅ van correctamente a la sección CERRADOS.
**Impacto:** Panel de proyectos muestra los 32 proyectos del ecosistema. Sección Hilos correcta.

## [2026-05-01] — fix: sección buzones rota en producción
**Archivos:** `C:/Proyectos/ecosystem.config.js`, `correo-buzones.json`
**Motivo:** `/api/correo` devolvía `Invalid value "undefined" for header "X-API-Key"`. El proceso PM2 `dashboard` no tenía `MAILCOW_KEY` en su entorno (la auditoría S12 movió la key a env var pero no se agregó al ecosystem).
**Cambios:** Bloque `dashboard` en ecosystem.config.js gana `env: { MAILCOW_KEY: ... }`. `pm2 delete dashboard && pm2 start ecosystem --only dashboard && pm2 save`. Adicional: `correo-buzones.json` corregido — facturas@sanyos.mx tenía pwd stale `SanyosFacturas2026!`; la real (verificada con cfdi-ingestor IMAP en producción) es `F4cturas0psNAS!`.
**Impacto:** Sección Correo del dashboard vuelve a listar los 4 buzones con contraseñas correctas.

## [2026-04-27] — fix: auditoría S12-C — 12 correcciones aplicadas
**Archivos:** `server.js`, `public/index.html`, `.env.example`, `ESTADO.md`, `plans/auditoria-S12-B.md`, `memory/project_dashboard.md`
**Motivo:** Auditoría S12 — correcciones de hardcoding, documentación y calidad.
**Cambios:** MAILCOW_KEY a env var (.env), MAILCOW_API con fallback env var, PORT a env var, feedback widget agregado, favicon y meta description en HTML, ruta _zya-about relativa, .env.example creado, ESTADO.md actualizado (31 proyectos + módulo Correo), package.json v2.1.0, catch{} con comentario explicativo, memory file creado.
**Impacto:** Retrocompatible — ningún cambio funcional. Health OK dashboard.zyaeti.mx.

## [2026-04-26] — feat: registrar zya-auth y zya-suite en PROYECTOS_DEF
**Archivos:** `server.js`
**Motivo:** Alta de ZYA Auth (5445) y ZYA Suite (5446) en el panel (auditoría S02).

## [2026-04-24] — chore: registrar zya-markdown en PROYECTOS_DEF
**Archivos:** `server.js`
**Motivo:** Alta del nuevo servicio ZYA Markdown en el ecosistema.
**Cambios:** Entrada `zya-markdown` en PROYECTOS_DEF (dominio markdown.zyaeti.mx, puerto 5444).
**Impacto:** Retrocompatible.

## [2026-04-21-b] — feat: contraseñas de buzones en sección Correo
**Archivos:** `server.js`, `public/index.html`, `.gitignore`, `correo-buzones.json` (local, no en git)
**Motivo:** Carlos necesitaba ver las contraseñas de los buzones sin tener que recordarlas.
**Cambios:** `correo-buzones.json` almacena localmente username→contraseña (fuera de git). Endpoint `/api/correo` mezcla datos Mailcow con contraseñas. Dashboard muestra columna Contraseña con botón 👁 para revelar/ocultar.
**Impacto:** Contraseñas visibles solo en Dashboard local (no viajan a git ni GitHub).

## [2026-04-21] — feat: sección Correo con buzones Mailcow
**Archivos:** `server.js`, `public/index.html`
**Motivo:** Carlos necesitaba una lista de buzones con todos sus datos en el Dashboard.
**Cambios:** Nuevo endpoint `/api/correo` que consulta Mailcow API (caché 2 min). Sección "Correo" en el Dashboard con tabla: buzón, nombre, dominio, estado, mensajes, quota, último SMTP/IMAP, fecha creación.
**Impacto:** Los buzones de zyaeti.mx y sanyos.mx son visibles en tiempo real desde el Dashboard.

## [2026-04-20-b] — chore: baja COIMPRIT B2B del ecosistema
**Archivos:** `server.js`
**Motivo:** Cliente canceló proyecto.
**Cambios:** Eliminada entrada coimprit-b2b de PROYECTOS_DEF.
**Impacto:** Dashboard deja de mostrar stats de coimprit-b2b.

## [2026-04-20] — docs: auditoría sincronización — dashboard se auto-reporta, stacks corregidos

**Motivo:** Auditoría de sincronización globales/individuales/código detectó que el dashboard no estaba en su propio PROYECTOS_DEF y que los stacks de sanyos-ops y byrsa eran genéricos.

**Cambios:**
- `server.js` — `PROYECTOS_DEF`: agrega entrada del propio dashboard (puerto 4600, dashboard.zyaeti.mx) para auto-reporte de stats.
- `server.js` — `PROYECTOS_DEF`: corrige stack de sanyos-ops y byrsa a `React+Express+SQLite` (confirmado en package.json de cada proyecto).

**Impacto:** Dashboard ahora incluye sus propias stats en la vista de proyectos.

---

## [2026-04-18] — fix: clasificador estados, hilos duplicados, proyectos faltantes

**Motivo:** Dashboard mostraba T23 y T57 como "Pendientes" en lugar de "En proceso", HI-50 aparecía 4 veces, T42 duplicado en backlog, zya-notificaciones y zya-mail ausentes de la lista de proyectos.

**Cambios:**
- `server.js` — `clasificarEstado()`: verifica inicio del estado antes de buscar en el cuerpo (fix T57 "EN PROGRESO" + "COMPLETAS"). Agrega "en progreso", "en desarrollo", "montado en", "activo" como sinónimos de 'en-proceso'.
- `server.js` — `parseHilosAbiertos()`: resetea hiloActual=null cuando `###` no matchea regex HI-XX (fix duplicados HI-50 por subsecciones P1/P2).
- `server.js` — `PROYECTOS_DEF`: agrega zya-notificaciones (5443) y zya-mail (webmail.zyaeti.mx).
- `deseimp/backlog.md` — Renombra segundo T42 (Omada Controller) a T58 (ID libre).
- `deseimp/hilos-abiertos.md` — HI-05: estado "CAMINO A+B COMPLETOS" → "ESPERANDO — Carlos asigna tarifas" (ahora clasifica correctamente como hilo abierto en espera).

**Resultado:** 50 completadas, 7 abiertas, 1 cancelada, 0 espera. 10 hilos abiertos / 13 cerrados. Sin duplicados.

---

## [2026-04-16b] — feat: sección "Sesiones de hoy" + fix pendientes en auto-refresh

**Motivo:** Carlos reportó que el dashboard no mostraba actividad del día. (1) No había sección que mostrara las sesiones de trabajo del día actual. (2) Pendientes no se recargaban en auto-refresh (bug: solo hilos y tareas se refrescaban en `loadDynamic()`).

**Cambios:**
- `server.js` — `parseSesionesHoy()`: parsea `conversaciones.md` y filtra sesiones de la fecha de hoy, ordenadas de más reciente a más antigua. Endpoint `/api/sesiones-hoy`.
- `public/index.html` — Nueva sección "Sesiones de hoy" antes de "Hilos abiertos": tarjetas con número de sesión, tema, resumen y archivos cambiados.
- `public/index.html` — `loadDynamic()`: ahora también recarga pendientes vía `/api/pendientes` en cada ciclo de auto-refresh.

**Impacto:** El dashboard muestra las sesiones del día actual en tiempo real. Pendientes se sincronizan junto con hilos y tareas en el auto-refresh de 1 min.

---

## [2026-04-16a] — feat: completados pasan a cerrados + edición inline del backlog

**Motivo:** (1) Al marcar un ítem como "realizado", el elemento permanecía visible con tachado en lugar de moverse a la sección de cerrados. (2) Carlos necesitaba pedir a CC que editara backlog.md manualmente para actualizar tareas.

**Cambios:**
- `server.js` — Nuevo endpoint `PUT /api/tareas/:id`: localiza el bloque de la tarea en `deseimp/backlog.md`, actualiza la línea `**Estado:**` y sobreescribe el cuerpo con el contenido enviado desde el cliente.
- `public/index.html` — `renderPendientes()`: separa activos vs completados. Completados se muestran en `<details id="pendientes-completados-wrap">` colapsable al fondo. Badge refleja solo activos.
- `public/index.html` — `renderHilos()`: hilos marcados via checkbox se filtran de `abiertosActivos` y se añaden a `todosCerrados`, apareciendo en el apartado `CERRADOS ▶`.
- `public/index.html` — Modal de tarea: botón `Editar` que activa formulario con dropdown de estado + textarea de cuerpo editable. `Guardar` llama a `PUT /api/tareas/:id` y recarga el backlog en pantalla.

**Impacto:** Los ítems completados desaparecen del listado activo y quedan accesibles en sección colapsable. El backlog es editable directamente desde el dashboard sin intervención de CC.

---

## [2026-04-14n] — docs: sincronizar documentación con código real

**Motivo:** Auditoría detectó CLAUDE.md y ESTADO.md desactualizados respecto al código v2.0.0.

**Cambios:**
- `CLAUDE.md` — Stack: eliminado "datos hardcoded" → dinámicos (git log + filesystem, caché 5 min). Restricciones: "stats manuales/futuro" → ya implementadas. Array PROYECTOS → `PROYECTOS_DEF` + `calcularProyectos()`. Añadida regla: pendientes/hilos/backlog = parseo dinámico de .md
- `ESTADO.md` — Pendientes: "8 fijos" → "dinámicos desde pendientes.md". Endpoints: agregados `/api/pendientes` y `/api/tasks-state` que faltaban
- `public/index.html` — Badge "9 archivos" de Documentación viva: id agregado + actualización dinámica en JS al cargar `/api/docs`

**Impacto:** Sin cambios de comportamiento. Solo documentación alineada con el código.

---

## [2026-04-14m] — revert: eliminar sección verificaciones flotilla del dashboard general

**Motivo:** Información de ops no pertenece al dashboard general del ecosistema.

**Cambios:** Eliminados CSS, HTML, JS (loadVerificaciones) y proxy /api/ops/verificaciones de server.js.

---

## [2026-04-14l] — fix: sección verificaciones abierta por defecto + fecha fin de período

**Motivo:** La sección arrancaba colapsada (invisible). Los períodos con fecha_referencia ahora muestran "ENE-ABR 2026 (fin 2026-04-30)" para claridad.

**Cambios:**
- `public/index.html`: sección verificaciones sin clase `collapsed` (abierta por defecto). Render muestra fecha de referencia calculada junto al período textual.

---

## [2026-04-14k] — feat: sección verificaciones flotilla SANYOS OPS

**Motivo:** Visualizar el estado de verificaciones vehiculares de la flotilla directamente en el dashboard con semáforo por días restantes.

**Cambios:**
- `server.js`: proxy GET `/api/ops/verificaciones` → `https://ops.zyaeti.mx/api/verificaciones-flotilla-alerta`
- `public/index.html`: nueva sección "Verificaciones flotilla — SANYOS OPS" (colapsable, antes de Hilos abiertos). Chips resumen (vencida/crítica/próxima/texto/al día) + tabla semáforo. Se recarga en auto-refresh.

---

## [2026-04-14j] — fix: ventanas de cmd al recargar dashboard (windowsHide)
**Motivo:** Al recargar con Ctrl+Shift+R (caché expirado), `calcularProyectos()` ejecutaba 25 proyectos × 2 `execSync` (git log + git rev-parse) = hasta 50 ventanas de cmd que parpadeaban en pantalla. En Windows, `execSync` sin `windowsHide: true` crea una ventana de consola visible por cada proceso hijo.
**Cambios:**
- `server.js:110` — `getUltimoCommit()`: agregado `windowsHide: true` al `execSync`
- `server.js:121` — `getRama()`: agregado `windowsHide: true` al `execSync`
**Impacto:** Cero ventanas de terminal al recargar el dashboard. Sin cambios de comportamiento.

## [2026-04-14i] — feat: modal de detalle en pills del Backlog
**Motivo:** Las pills del Backlog solo mostraban ID y título truncado — no había forma de ver el contenido completo de una tarea sin abrir el .md.
**Cambios:**
- `server.js` — `parseTareas()` extiende cada tarea con campo `cuerpo` (texto completo entre encabezados `## TXX`)
- `public/index.html` — `.tarea-pill` cambia `cursor: default` → `cursor: pointer`
- `public/index.html` — variable global `_tareasCache` almacena las tareas al renderizar
- `public/index.html` — cada pill tiene `onclick="abrirTareaModal(id)"`
- `public/index.html` — modal overlay con header (ID + título), cuerpo scrollable con `renderMarkdown` coloreado
- `public/index.html` — cierre por ✕, click en fondo, o `Escape`
**Impacto:** Click en cualquier pill abre tarjeta con texto completo de la tarea. Sin dependencias externas.

## [2026-04-14h] — feat: vista integrada responsive + secciones colapsables + auto-refresh
**Motivo:** Carlos quiere dashboard como pantalla central sin cambiar de pestaña.
**Cambios:**
- `public/index.html` — Secciones colapsables, auto-refresh OFF/30s/1min/5min con countdown visual
- `public/index.html` — Vista integrada con iframes Monitor+Changelog (lazy-load, botón reload)
- `public/index.html` — Responsive: desktop 2col, tablet 1col/420px, móvil tarjetas con "Abrir ↗"

## [2026-04-14g] — feat: PENDIENTES y stats proyectos dinámicos
**Motivo:** PENDIENTES estaban hardcodeados en server.js y se olvidaban actualizar. Stats de proyectos (líneas, commits) también hardcodeadas y desactualizadas.
**Cambios:**
- `server.js` — array PENDIENTES eliminado → reemplazado por `parsePendientes()` que lee `deseimp/pendientes.md` en cada request
- `server.js` — array PROYECTOS estático eliminado → reemplazado por `calcularProyectos()` con caché 5min: recorre el filesystem real con `git log` + conteo de archivos por extensión + líneas
- `server.js` — nuevo endpoint `GET /api/pendientes` dedicado
- `deseimp/pendientes.md` — archivo fuente de verdad creado con los 7 pendientes actuales
**Impacto:** Stats siempre reales al consultar el dashboard. Pendientes: editar solo el .md, no tocar server.js

## [2026-04-14f] — fix: eliminar pendiente RustDesk (completado)
**Motivo:** RustDesk self-hosted ya estaba COMPLETO (hbbs+hbbr corriendo en Oracle Cloud). El array PENDIENTES_HARDCODED lo seguía mostrando.
**Cambios:**
- `server.js` línea 301 — eliminada entrada `rustdesk-oracle` del array PENDIENTES

## [2026-04-14e] — fix: vista integrada responsive para tablet y móvil
**Motivo:** S10 FE y S25 Ultra necesitan experiencia adecuada a su pantalla.
**Cambios:**
- Tablet (768-1024px): iframe se reduce a 420px de alto, columna única
- Móvil (<768px): iframes ocultos — se muestran tarjetas con botón "Abrir ↗" en nueva pestaña
- CSS limpiado: breakpoint `@media (max-width:1024px)` movido fuera del bloque de iframes

## [2026-04-14d] — feat: vista integrada con iframes (Monitor + Changelog)
**Motivo:** Carlos quiere ver dashboard, monitor y cambios en una sola pantalla sin cambiar de pestaña.
**Cambios:**
- `public/index.html` — Nueva sección colapsable "Vista integrada" con grid 2 columnas (1 col en tablet/móvil)
- `public/index.html` — Iframe Monitor (naranja) + Iframe Changelog (violeta), cada uno con link "↗ abrir" y botón "↺ reload"
- `public/index.html` — Lazy-load: los iframes cargan solo cuando se expande la sección (no desperdicia recursos si está colapsada)
- No fue necesario modificar monitor ni changelog — ninguno tiene `X-Frame-Options: DENY`
**Impacto:** Una sola pantalla para gestión completa del ecosistema.

## [2026-04-14c] — feat: dashboard como guía total + auto-refresh + documentación viva
**Motivo:** Dashboard debe ser la única pantalla de referencia — todos los pendientes, backlog, hilos y documentación viva en un solo lugar. Sesiones múltiples en paralelo requieren auto-actualización.
**Cambios:**
- `server.js` — Fix dominio optica-cha: `opticacha.zyaeti.mx` → `opticascha.com`
- `server.js` — Array PENDIENTES actualizado: 5→8 items. Nuevos: RustDesk Oracle Cloud, Google Search Console (T38/HI-07), Gmail facturas.sanyos (HI-11)
- `server.js` — Fix tipo pendientes: `'código'` → `'codigo'` (consistencia con clases CSS)
- `server.js` — Fecha `actualizado` ahora dinámica (ISO hoy, no hardcodeada)
- `server.js` — Nuevo endpoint `GET /api/docs` — lista 9 archivos .md del ecosistema
- `server.js` — Nuevo endpoint `GET /api/docs/:id` — sirve contenido de un .md (conversaciones truncado a 15k chars)
- `public/index.html` — **Todas las secciones colapsables** con chevron animado; Proyectos y Git sync colapsadas por defecto
- `public/index.html` — **Auto-refresh** en header: OFF / 30s / 1min / 5min. Countdown visual, indicador verde pulsante. Por defecto 1 min
- `public/index.html` — Función `loadDynamic()` separada — recarga hilos, tareas y doc abierto sin recargar la página entera
- `public/index.html` — **Nueva sección "Documentación viva"**: 9 tarjetas por categoría (Operativo, Arquitectura, Memoria, Historial). Click abre visor inline con markdown coloreado (H1 verde, H2 azul, H3 amarillo, checkboxes, bold, code). Toggle al hacer click de nuevo.
- `public/index.html` — Versión bumped a v2.0.0
**Impacto:** Dashboard es ahora la guía total del ecosistema ZYA. Todas las sesiones CC ven el mismo estado actualizado.

## [2026-04-14b] — feat: sección cerrados colapsable en hilos
**Motivo:** Hilos cerrados (ej. HI-06) deben seguir visibles pero separados de los abiertos, en un bloque colapsable.
**Cambios:**
- `server.js`: revertido filtro de cerrados — API devuelve todos los hilos.
- `public/index.html`: `renderHilos()` separa abiertos/cerrados. Badge de abiertos solo cuenta los activos. Bloque `<details>` colapsable con badge verde y flecha animada para los cerrados. Estilo `estado-cerrado` (borde gris, badge gris oscuro).
- `server.js` `parseHilosAbiertos()`: filtro adicional excluye hilos cuyo estado empiece con "CERRADO".

## [2026-04-14] — Checkboxes colaborativos con tiempo real (SSE)
**Motivo:** Carlos necesitaba poder marcar tareas completadas desde cualquier dispositivo (PC, tablet, celular) con actualización inmediata en todos ellos.
**Cambios:**
- `server.js` — `tasks-state.json` para persistencia, SSE en `/api/events`, toggle en `POST /api/toggle`, estado en `GET /api/tasks-state`
- `server.js` — campo `id` en cada item de `PENDIENTES` para identificación estable
- `public/index.html` — checkboxes en Pendientes e Hilos abiertos con badge de quién marcó (Carlos/CC) + fecha/hora
- `public/index.html` — dialog inline "¿Quién completa esto?" al hacer click
- `public/index.html` — items completados: texto tachado + bajan al final + badge con nombre y timestamp
- `public/index.html` — re-render en tiempo real via SSE (sin polling, sin refresh)
**CC puede marcar desde terminal:** `curl -X POST http://localhost:4600/api/toggle -H "Content-Type: application/json" -d '{"tipo":"pendientes","id":"<id>","quien":"CC"}'`
**Impacto:** Dashboard es ahora colaborativo y reactivo entre todos los dispositivos de Carlos.

## [2026-04-14] — Hilos abiertos + Backlog de tareas
**Motivo:** Carlos necesitaba visibilidad de trabajos en proceso que no tienen cierre formal y del estado del backlog por categoría.
**Cambios:**
- `server.js` — función `parseHilosAbiertos()` + endpoint `/api/hilos` (parsea `deseimp/hilos-abiertos.md` en tiempo real)
- `server.js` — función `parseTareas()` + `clasificarEstado()` + endpoint `/api/tareas` (parsea `deseimp/backlog.md` en tiempo real)
- `public/index.html` — sección "Hilos abiertos" como primera sección (tarjetas con color por estado, al inicio del dashboard)
- `public/index.html` — sección "Backlog de tareas" con resumen numérico (5 contadores) + grupos colapsables (Abiertas/En espera/Completadas/Canceladas) con pills por tarea
**Impacto:** Dashboard ahora es panel de control operativo. Ambas secciones leen archivos MD en tiempo real — se actualizan solas al editar `hilos-abiertos.md` y `backlog.md`.

## [2026-04-12] — Baja Mardur del ecosistema
**Motivo:** Cliente contrató otro proveedor para su sitio web.
**Cambios:** `server.js` — eliminada entrada mardur de PROYECTOS y de PENDIENTES.
**Impacto:** Mardur ya no aparece en estadísticas ni pendientes del dashboard.

## [2026-04-04] — Agregar zya-soporte al ecosistema
**Motivo:** Nuevo proyecto zya-soporte incorporado al ecosistema ZYA.
**Cambios:** `server.js` — entrada zya-soporte (soporte.zyaeti.mx, puerto 5439, React+Express+SQLite) en array PROYECTOS.
**Impacto:** Dashboard ya muestra el nuevo servicio en estadísticas.

## [1.0.0] — 2026-04-03 — Creación del proyecto
**Motivo:** Dashboard de estadísticas del ecosistema ZYA. Estadísticas reales, estado de sincronización git, pendientes verificados.
**Archivos:** server.js, public/index.html, CLAUDE.md, ESTADO.md, package.json
**Impacto:** Nuevo servicio. Puerto 4600. dashboard.zyaeti.mx

## 2026-10-14
- server.js: agrega `client` (client.zyaeti.mx, 5476) a PROYECTOS_DEF. Motivo: publicación de client (T359).

## [2026-10-20] — Alta de zya-empaque
**Motivo:** registro del proyecto nuevo (S1703).
**Cambios:** server.js: entrada zya-empaque (empaque.zyaeti.mx, puerto 5477).
**Impacto:** Retrocompatible.

## [2026-10-20] — /health público, como exige el estándar (S1703)
**Motivo:** el gate de zya-auth (S1640) devolvía 401 en /health; el estándar ZYA §2 pide /health. El monitor usaba /api/health y no se veía afectado.
**Cambios:** server.js: el gate deja pasar /health además de /api/health (solo estado, sin datos).
**Impacto:** Retrocompatible; el resto del panel sigue exigiendo acceso.

## [2026-10-20] — Sin segunda clave: basta el login de zya-auth (S1703)
**Motivo:** Carlos abrió el panel y solo vio un cuadro pidiendo la «clave de acceso» (DASHBOARD_KEY), no la pantalla de login. Desde S1640 había dos capas: login de zya-auth y esa clave guardada en localStorage.
**Cambios:** server.js: `requireKey` acepta la sesión de zya-auth (`req.gateUser`); la clave por cabecera sigue valiendo para scripts. public/index.html: se quita el `prompt()` de la clave; cualquier 401 de una llamada al servidor lleva a `/__zya-login` (sesión caducada, pestaña abierta de un día para otro).
**Impacto:** Retrocompatible para scripts. Seguridad equivalente o mejor (un login individual en lugar de una clave compartida). Probado: lógica de requireKey y redirecciones; falta el primer acceso real con login.

## [2026-10-21] — Alta de zya-ecosistema (S1703)
**Motivo:** registro del servicio nuevo (ecosistema.zyaeti.mx, puerto 5480).
**Cambios:** server.js: entrada zya-ecosistema.
**Impacto:** Retrocompatible.

## [2026-10-21] — Dominio de Check → assistcheck.zyaeti.mx (S1703)
**Motivo:** Carlos renombró el producto (nombre más propio, sin el prefijo ZYA) y su dominio; Check no tiene clientes reales todavía.
**Cambios:** `server.js`: PROYECTOS_DEF, entrada `check` con el dominio nuevo (el nombre interno sigue siendo `check`).
**Impacto:** Retrocompatible.

## 2026-10-23 (S1720) — alta checador-precios
- server.js (PROYECTOS_DEF): alta de checador-precios.

## 2026-11-26 — Alta de tienda-cosmeticos (S1878)
- **Archivo:** server.js (una fila en el registro de proyectos).
- **Motivo:** checklist de proyecto nuevo (ESTANDARES §15): «Entre Amigas by Zully», entreamigas.zyaeti.mx, puerto 5494.
- **Impacto:** el monitor/dashboard listan el servicio; sin cambios de lógica. Reiniciado con pm2.

