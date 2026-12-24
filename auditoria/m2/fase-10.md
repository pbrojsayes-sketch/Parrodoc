# Fase 10 — Dependencias, cadena de suministro y funcionamiento autónomo (RC1 M2)

Fecha local de apertura: 24/12/2026, El Salvador. Rama `rc1-m2-seguridad`. Corte exacto `8b7ac938bde5ea0312173d81c2e18df594fc72c4`. Aceptación expresa del cierre condicionado registrada en [cierre-fase-9.md](cierre-fase-9.md). Última regresión con evidencia completa al abrir: [CI 51609349847](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51609349847), job 159517447062, 476/476 (68 lógica + 144 formularios + 264 Playwright). CI del cierre documental [51611382953](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51611382953): en curso al corte de apertura, sin anticipar conclusión. Se preservan 81 V / 56 P / 13 B de 051–200; bloqueos 066,091,096,107,118,119,120,124,125,127,130,139,178; 069 P y F19 bloqueada. La aceptación no elimina reservas R9-A–D ni autoriza promoción. Matriz literal intacta.

| Intervención | Requisitos | Alcance |
|---|---|---|
| P10.1 | 201–204 | Inventario de dependencias y versiones; revisión documental de vulnerabilidades. |
| P10.2 | 205–208 | Recursos externos, integridad, SHA de acciones y permisos mínimos, por lectura. |
| P10.3 | 209–210 | Exposición de secretos sin imprimir valores; procedimiento de actualización y regresión. |
| P10.4 | 211–216 | Auditoría de SW, cachés, actualización, confidencialidad, obsolescencia y pestañas mixtas. |
| P10.5 | 217–220 | Evidencia offline y ensayos diferenciales de conservación y aislamiento. |
| P10.6 | 201–220 | Dictamen individual y condiciones de cierre. |

## 1. P10.1 — Inventario y exposición al riesgo (corte documental)

| Nº | Requisito literal | Resultado provisional |
|---|---|---|
| 201 | Inventariar las dependencias utilizadas en producción. | V — inventario de recursos propios y plataforma en el candidato congelado; no significa que el navegador concreto esté actualizado. |
| 202 | Inventariar las dependencias utilizadas para pruebas. | P — directas, módulos, runtimes y acciones identificados; falta inventario exhaustivo de transitivas, binarios y componentes de runner. |
| 203 | Identificar y fijar las versiones correspondientes. | P — versiones directas de Playwright exactas; etiquetas de acciones, runtimes y plataformas flotantes; sin lock completo ni hashes de distribución. |
| 204 | Evaluar vulnerabilidades conocidas en las dependencias. | P — contraste de avisos concretos, brecha importante de navegador de CI y driver Python antiguo; no evaluación exhaustiva del grafo real. |

### 1.1 Alcance y método

Árbol Git recursivo no truncado: 78 blobs; 34 Markdown excluidos de la inspección de recursos; 44 recursos inventariados (43 código/configuración y recursos; 1 inventario JSON anterior). Los 44 SHA de contenido devueltos por GitHub coinciden con los del árbol; esta comprobación por metadatos no sustituye verificación criptográfica independiente de bytes distribuidos. Se revisaron referencias HTML, imports literales JS/Python, workflows y manifest. No se trata de un AST ni demuestra ausencia de dependencias dinámicas construidas por código. [Inventario por archivo y SHA](inventario-dependencias-p101.json). Se reutiliza inventario P9.1, sin repetir pruebas manuales. No se instalaron nuevos recursos, ni se ejecutaron aplicaciones o dependencias externas durante esta revisión de lectura.

### 1.2 Aplicación habitual V2

| Recurso | SHA de blob Git | Dependencia |
|---|---|---|
| icon.svg | `dc2784a2c0d850f92d5bdd69b926d15ecceb70cc` | SVG local |
| index.html | `9dcab42825ad59fa7fa519b482cb986fb1cffd48` | HTML/CSS/JS propios, manifest e icono locales |
| manifest.webmanifest | `1ccd9a9e9ea138071c3aeda76606fd41a6438ff1` | Metadatos PWA locales |
| sw.js | `877d02af265a08be00c037a1c9096d33be94bc1b` | Service Worker y Cache Storage nativos |

No se encuentra gestor de paquetes de producción, dependencia npm/PyPI funcional, CDN declarado, import remoto, fuente CSS externa declarada ni framework externo en los cuatro archivos. El HTML incluye un bloque script propio y enlaza icono/manifest locales. APIs de plataforma identificadas: Web Crypto, IndexedDB, localStorage, Service Worker/Cache Storage, BroadcastChannel, Web Locks, Blob, FileReader, URL, Canvas e impresión. El navegador, SO y sus componentes criptográficos/almacenamiento sí constituyen dependencia operativa; el usuario usa Windows/Chrome; su parche exacto no fue medido ahora. El servidor local sólo proporciona archivos estáticos en ensayos; no equivale a servidor de datos. La ausencia de paquetes de aplicación no prueba por sí sola ausencia de red en tiempo de ejecución (205/219), seguridad de SW (211–216) ni ausencia de vulnerabilidades del navegador.

### 1.3 Herramientas de auditoría y pruebas

| Componente | Declaración / versión | Evidencia y fijación |
|---|---|---|
| CI principal: Node.js y npm | Node 22; npm no fijado explícitamente | Log CI 51609349847: Node v22.23.5, npm 10.9.9; resolución variable en próximas ejecuciones. Node estándar, incluido `node:sqlite` experimental de la línea 22; no paquete sqlite externo declarado. |
| Playwright npm | `@playwright/test@1.56.1` | Dependencia exacta; manifiesto upstream de 1.56.1 enlaza `playwright@1.56.1` → `playwright-core@1.56.1`; `fsevents@2.3.2` opcional macOS. Log registra instalación de tres paquetes en Linux; no `npm ls` o SBOM completo. |
| Chromium CI, Headless Shell | 141.0.7390.37, revisión 1194 | Log de instalación de ambos artefactos. FFmpeg revisión 1011; versión upstream y componentes archivados no certificados. `--with-deps` instala/resuelve dependencias del SO. |
| Runner Linux | ubuntu-24.04 | En ejecución citada: 24.04.5 LTS, imagen 20261129.29.1; no imagen inmutable fijada. Python3 para HTTP estático, versión de parche no observada. |
| F17 Windows CI | `playwright==1.52.0`, Python 3.12, Windows-latest | Versión directa exacta, pero pyee >=13,<14 y greenlet >=3.1.1,<4.0.0 según manifiesto upstream; transitivas instaladas, driver Node incluido, pip, Chrome preinstalado y parche Python no constatados para ese runner aquí. El flujo F17 usa Chrome instalado, no instala navegador mediante Playwright. |
| Preparación Windows / laboratorios | PowerShell 5.1, Python 3 y navegador local Chrome/Edge | Scripts de biblioteca estándar, py.exe/python.exe, ejecutables localizados; no versiones exactas verificadas ahora. Workflow local launcher usa windows-latest, Git, PowerShell y Python preinstalado. |
| Acciones de CI | checkout v7/v4, setup-node v7, setup-python v5, upload-artifact v4 | Tags mayores móviles, no SHA fijado. En la ejecución citada checkout v7 resolvió `3d3c42e5aac5ba805825da76410c181273ba90b1`, setup-node v7 `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`. No equivalen a pin del YAML; restantes tags se deberán resolver en 207. |

No hay package.json, package-lock.json, requirements.txt ni lock de Python del proyecto en el corte. La instalación principal deshabilita el lock (`npm install --no-save --package-lock=false`). Los manifests upstream explican el grafo declarado, no verifican el contenido real de los paquetes, dependencias incorporadas al binario ni integridad de descarga. No se logró consultar ejecuciones históricas por filtro de workflow auxiliar mediante el conector; sus declaraciones no se presentan como observación de ejecución actual. Referencias upstream: [test](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright-test/package.json), [playwright](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright/package.json), [core](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright-core/package.json), [Python 1.52.0](https://raw.githubusercontent.com/microsoft/playwright-python/v1.52.0/pyproject.toml).

### 1.4 Vulnerabilidades: evaluación documental, no certificado de seguridad

Fuentes consultadas el 24/12/2026:

| Componente / referencia | Contraste con corte |
|---|---|
| [GHSA-7mvr-c777-76hp / CVE-2025-59288](https://github.com/advisories/GHSA-7mvr-c777-76hp) | Aviso npm sobre autenticación TLS de instaladores, con rango publicado anterior a 1.55.1. npm 1.56.1 está fuera de dicho rango; [aviso complementario](https://github.com/SocketDev/security-research/security/advisories/GHSA-qxm8-4v54-964r) identifica corrección adicional desde 1.56.0. No extender automáticamente la clasificación npm a PyPI: 1.52.0 amerita inspección del driver integrado/actualización. F17 no invoca instaladores de navegador afectados. |
| Chromium 141.0.7390.37 | Versión observada de CI anterior a las compilaciones estables [141.0.7390.65 del 07/10/2025](https://chromereleases.googleblog.com/2025/10/stable-channel-update-for-desktop.html) (incluye CVE-2025-11458, -11460 y -11211) y [141.0.7390.107 del 14/10/2025](https://chromereleases.googleblog.com/2025/10/stable-channel-update-for-desktop_14.html) (CVE-2025-11756). Brecha de antigüedad constatada; sin demostrar alcance exacto de cada CVE en build Playwright/headless ni equivalencia de ramas Chromium/Chrome. Priorizar actualización controlada del navegador de CI; no extrapolar al Windows/Chrome habitual del titular. |
| [Node v22.23.5](https://nodejs.org/en/blog/release/v22.23.5) | El parche observado es una edición de seguridad del 11/11/2026. El [aviso de diciembre 2026 sobre JSON.parse](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability) excluye la línea 22; no demuestra ausencia de otros CVE ni del Node embebido en driver o acciones. |
| [Política de actualización de Playwright](https://github.com/microsoft/playwright/blob/main/UPDATE_POLICY.md) | Versiones de navegadores vinculadas a release de Playwright; se publican correcciones de dependencias, navegador y runtimes empaquetados. La revisión requiere inventario exacto, no sólo un npm audit. |
| GitHub Actions / SO / Python / FFmpeg / navegador del titular | No hay inventario de binarios y parches completo en el corte. Sin dictamen libre de CVE; [orientación de GitHub para fijación SHA](https://learn.github.com/learning-pathways/ghes-actions) se tratará en 207. |

Riesgo de cadena de suministro permanece abierto incluso con CI verde. El navegador de automatización antiguo y la versión Python del framework no constituyen prueba de vulneración de la PWA de producción. Decisión de auditoría: no actualizar ni fijar los YAML en esta intervención; planificar en P10.2/P10.3 un conjunto de versiones y SHA verificables, lock/registro de integridad, inventario transitivo y comprobación de avisos OSV/GHSA del conjunto resuelto más avisos de navegador y runtime, en ambiente separado autorizado. Mantener el uso de fixtures y auditoría aislada; no recomendar ejecución de archivos o sitios no confiables en el navegador antiguo. P10.4/5 reusarán evidencia ya válida.

## 2. Continuidad

Siguiente P10.2 (205–208). Revisar recursos externos declarados y solicitudes en evidencias válidas; comparar los bytes/huellas de los cuatro artefactos V2 y el paquete C06; identificar referencias inmutables de acciones y mínimos permisos. Ningún cambio funcional, de cadena de suministro o workflows se autoriza en este registro documental. No se promueve, fusiona, publica, activa migración, incorporan correlativos, limpian cachés o usan archivos parroquiales reales. No hay instrucciones manuales nuevas para el titular; el CI ordinario se disparará por el commit documental, y se verificará sin anticipar éxito.
