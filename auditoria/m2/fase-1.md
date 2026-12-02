# Fase 1 — protección y modelo de amenazas

Base exacta: c36199b73776e577820d190bf38ac8ce4763d8e2. Referencia adicional rc1-m1-cierre-referencia (rama, no protección administrativa ni etiqueta inmutable). Aprobación expresa de los 250 enunciados sin observaciones. Matriz f440775d0b1f1b10239ae5511a4e5e028577b2ad, 250 filas consecutivas verificadas. CI d752f886e75bf0297d775b6135d4fd615395ea33, ejecución [70](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/46910031234) en curso al registrar. No se modifica código funcional.

## Evidencia individual
| Nº | Resultado esperado / método | Estado y evidencia |
|---|---|---|
| 001 | Conservar código; comparar blobs | Verificado: comparación GitHub base...15c2626 solo cambia CI y dos documentos; código intacto |
| 002 | Identificar SHA de origen; consultar rama | Verificado: c36199b73776e577820d190bf38ac8ce4763d8e2 |
| 003 | Referencia Git separada | Verificado: creación rc1-m1-cierre-referencia desde SHA base; no es referencia inmutable |
| 004 | Rama M2 independiente | Verificado: creación rc1-m2-seguridad desde SHA base |
| 005 | 254 pruebas en CI M2 | Verificado: ejecuciones 70 y 71, 254/254 cada una |
| 006 | Matriz literal antes de código funcional | Verificado: f440775, 250 filas consecutivas, 25 áreas |
| 007 | Mantener catálogo de 24 modelos | Verificado: index.html idéntico y regresión de catálogo aprobada |
| 008 | Procedimiento de reversión | Verificado documentalmente: procedimiento inferior; ensayo de restauración de datos pendiente M3 |
| 009 | Trasladar pendientes M1 | Verificado documentalmente: sección pendientes inferior; no certifica requisitos originales |
| 010 | CI solo pruebas | Verificado por inspección: d752f88, push M2, condición de rama, contents: read, sin despliegue; ejecución en curso |
| 011 | Inventario de categorías | Parcial: inventario preliminar inferior; inventario exhaustivo de almacenamiento en áreas 11–12 |
| 012 | Identificar superficies de acceso | Parcial: revisión de seal/unseal, photoWrite, storagePut, lockVault, makeBackup, blockEncode, rcSnapshot; inventario completo posterior |
| 013 | Evaluar pérdida o robo | Verificado como análisis de amenaza T1 |
| 014 | Evaluar acceso físico | Verificado como análisis T2 |
| 015 | Evaluar sesión abandonada | Verificado como análisis T3 |
| 016 | Evaluar concurrencia | Verificado como análisis T4; pruebas nuevas pendientes |
| 017 | Evaluar manipulación | Verificado como análisis T5 |
| 018 | Evaluar código y dependencias | Verificado como análisis T6 |
| 019 | Clasificar amenazas | Verificado documentalmente: tabla inferior; probabilidad cualitativa estimada |
| 020 | Documentar límites | Verificado documentalmente: sección límites |

## Inventario preliminar y superficies
Activos: registros sacramentales y administrativos, datos de menores y familiares, fotografías y transcripciones, referencias originales, documentos expedidos y copias históricas, correcciones, reimpresiones, anulaciones, responsables declarados, configuración institucional y logotipo, credenciales y claves, respaldos, exportaciones, metadatos. Superficies: DOM y memoria de sesión, formularios y vistas previas, IndexedDB (archivo y fotos), localStorage (configuración), caché SW, importación JSON/.pdoc, descargas CSV/PDF, impresión, pestañas y actualizaciones. Inspección de código confirma AES-GCM con IV de 12 bytes en seal/photoWrite, AAD en ambos, lectura v1/v2 en unseal, snapshot de configuración local y marcador @restore-config. No se certifica todavía seguridad criptográfica.

## Amenazas (estimaciones cualitativas, no vulnerabilidades demostradas)
| ID | Escenario | Probabilidad | Impacto | Prioridad | Tratamiento previsto |
|---|---|---|---|---|---|
| T1 | Robo/pérdida y copia del almacenamiento para ataque offline | Media | Alto | Alta | KDF, cifrado, credenciales y custodia; 21–60 |
| T2 | Acceso físico a sesión o archivos descargados | Media | Alto | Alta | Bloqueo, reautenticación, advertencias; 61–80, 221–230 |
| T3 | Sesión abandonada; suspensión retrasa temporizadores | Alta | Alto | Alta | Reloj transcurrido, ocultación y bloqueo; 71–80 |
| T4 | Pestañas concurrentes o antiguas, escrituras y autorizaciones obsoletas | Media | Alto | Alta | Exclusión, identidad de sesión, pruebas; 55–80, 179, 216 |
| T5 | Alteración, sustitución o rollback de archivo/respaldo | Media | Alto | Alta | AEAD, validación, recuperación, límites rollback; 41–50, 158–180 |
| T6 | XSS, código servido comprometido, dependencia o extensión maliciosa | Media | Crítico | Crítica | CSP, DOM seguro, dependencias, control de distribución; 181–210 |
| T7 | Pérdida de credenciales o eliminación de almacenamiento | Media | Alto | Alta | Recuperación opcional, respaldos y custodia; 91–100, 161–180 |
| T8 | Configuración institucional visible en localStorage y marcador de restauración | Media | Medio | Media | Migración cifrada; 112–120 |
| T9 | Exposición mediante PDF, CSV, impresión o copias externas | Media | Alto | Alta | Reautenticación, advertencias y custodia; 221–230 |

## Límites
El cifrado en reposo no protege frente a código ejecutado en el mismo origen durante sesión abierta, extensiones privilegiadas, malware, capturas o control del sistema. JavaScript no garantiza borrado físico de memoria o disco. Un archivo local autenticado puede ser sustituido por una copia antigua válida sin ancla externa confiable. Los respaldos antiguos conservan credenciales antiguas. El retraso de intentos local no limita ataques offline. No usar datos reales antes de validación integral.

## Reversión
Detener cambios y pruebas; conservar rama M2 para diagnóstico. Usar un checkout separado del SHA base o rama de referencia, sin reset destructivo ni fusión. Para futuras migraciones, exportar respaldo preventivo verificado con credenciales disponibles y restaurar únicamente en perfil aislado compatible; nunca abrir datos migrados con código anterior sin verificar compatibilidad. La reversión del código no revierte automáticamente los datos.

## Pendientes heredados
Cotejo literal M1: no recuperado, conservar matriz provisional y no certificar. Validación manual: no acreditada, M8 y requisito 249. Cuota física, cortes eléctricos, respaldos históricos reales y recuperación: M3, 130/170/179 según alcance. Pestañas antiguas: 216 y M7. Seguridad criptográfica: M2. Revisión visual y rendimiento: M4–M6. Sin correlativos, fusión ni publicación.

## Validación posterior
Logs directos: ejecución 70 job 143562636260, 68+144+42, Chromium 27.1 s, success; ejecución 71 job 143563161409, 68+144+42, Chromium 29.9 s, success. Comparación completa de base a 15c2626: solo CI y dos documentos. 18 verificados, 2 parciales (011–012, inventario exhaustivo en áreas 11–12). Se inicia fase 2 sin certificar esos dos requisitos.
