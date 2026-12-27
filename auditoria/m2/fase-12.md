# Fase 12 — Validación final, trazabilidad y dictamen RC1 M2

Fecha local: 26/12/2026, El Salvador. Rama rc1-m2-seguridad. Apertura autorizada expresamente por el titular registrada en [cierre-fase-11.md](cierre-fase-11.md) §6. Corte base a8e3451b0d011c3e087e66b4484be1a14c8e3336. Candidato funcional V2 congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf. CI de cierre [#453](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52046944348), job 160928687132, success, logs directos: **481/481** (68 lógica, 144 formularios, 269 Playwright). P105_OFFLINE_ISOLATION conserva 0 inesperadas/bloqueadas/WebSocket en recorrido calibrado; P112_CSV_BYTES ambas rutas con aviso, reauth y bytes exactos; P112_DA_PRINT_LIMITATION vuelve a detectar el ancestro oculto, P112_PRINT_BOUNDARY conserva no visibilidad del índice/pdfText:unavailable, limpieza, revocación y payload exacto. No se ha reparado R11-A ni implementado R11-B. No contar regresiones repetidas ni pruebas de caracterización como correcciones.

## Plan de intervención

| Intervención | Requisitos | Alcance |
|---|---|---|
| P12.1 | 241–242 | Preservar matriz literal, consolidar 250 enunciados, método individual, estado y evidencia/faltantes. Recuperar estados históricos 001–050, conservar 051–240. |
| P12.2 | 243–246 | Reconciliar inventario inicial 254 y actuales 481, justificar adaptaciones, incluir pruebas específicas, Chromium CI y negativas, concurrencia e interrupciones. Reutilizar logs, no duplicar ensayos. |
| P12.3 | 247–248 | Consolidar vulnerabilidades, severidad, riesgos/reservas y condiciones de remediación; no certificar resolución sin evidencia, ni corregir de oficio candidato. |
| P12.4 | 249 | Consolidar F01–F19 y laboratorios separados, ratificaciones Windows/Chrome, F17 parcialmente trazable, F19 bloqueada, Android fuera de alcance; no repetir campaña salvo brecha real imprescindible y autorización. |
| P12.5 | 250 | Informe definitivo, verificación de condiciones y dictamen: aprobar sólo si se satisfacen requisitos de promoción, de otro modo mantener M2 no aprobado y proponer plan. Solicitar aceptación/decisión expresa, no anticiparla. |

## P12.1 — Consolidación de la matriz

### Preservación literal (241)

Se recuperó [matriz-250.md](matriz-250.md) en commit de aprobación f440775d0b1f1b10239ae5511a4e5e028577b2ad, candidato congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf y corte a8e3451. Los tres tienen idéntico blob Git **5f6769f06c6f4b946a8fe896a18888fd66a822d0**, texto UTF-8 idéntico y 250 filas consecutivas 001–250 con requisito literal intacto. No es comprobación de un paquete local instalado. Se conserva ese documento sin editar. 241 V documental. La comparación c22bebe→a8e3451 registra 189 commits por delante, 61 cambios de rutas: documentación/ensayos de auditoría y dos workflows auxiliares históricos (.github/workflows/rc1-m2-f17.yml y rc1-m2-local-launcher.yml); no cambios a los cuatro recursos activos desde congelación. No tocar los workflows ni laboratorios en esta intervención.

### Trazabilidad individual (242)

Se crea [matriz-consolidada-001-250.md](matriz-consolidada-001-250.md), separada de la fuente literal. 250 filas, 250 identificadores únicos consecutivos, correspondencia exacta de texto literal 250/250, método individual no vacío 250/250, evidencia/hito de evidencia no vacío 250/250 y cinco celdas por fila, verificado mediante script sobre texto en memoria antes de commit. No significa 250 pruebas ejecutadas. Los métodos describen comprobación aplicable/esperada, incluidos controles aún pendientes. Se recuperan íntegros los estados de fase-1 y cierre-fase-2, no se asigna V por inferencia a sus parciales aunque exista material posterior. Fase 2: conservar 050 P pese a corrección 616af6d y CI100–102 269/269 por alcance de integración, cuota y migración; 034 P mediciones físicas faltantes. 011–012 P conservados, candidatos a revisión únicamente con evidencia específica y dictamen, no por asociación. Se cotejaron textos 021–240 con el literal; los textos de 001–020 se obtuvieron de matriz literal y sus estados/métodos/evidencia de fase-1. Se conservan límites y fuentes por fase. No se modifica matriz anterior ni se reevalúan estados por una corrida verde. Ninguna fila N/A por decisión de excluir Android de validación manual.

| Rango histórico | V | P | B | Total |
|---|---:|---:|---:|---:|
| 001–020 | 18 | 2 | 0 | 20 |
| 021–050 | 22 | 8 | 0 | 30 |
| 051–080 | 20 | 9 | 1 | 30 |
| 081–100 | 10 | 8 | 2 | 20 |
| 101–120 | 13 | 3 | 4 | 20 |
| 121–140 | 6 | 9 | 5 | 20 |
| 141–160 | 6 | 14 | 0 | 20 |
| 161–180 | 14 | 5 | 1 | 20 |
| 181–200 | 12 | 8 | 0 | 20 |
| 201–220 | 9 | 11 | 0 | 20 |
| 221–240 | 11 | 8 | 1 | 20 |
| **001–240** | **141** | **85** | **14** | **240** |

051–240 coincide con cierre P11.5 (101/75/14). Las primeras 50 incorporan 40 V y 10 P, no son ensayos nuevos ni levantan bloqueos. **Balance provisional de las 250 filas:** 142 V (incluido 241), 86 P (incluido 242), 14 B y 8 sin dictamen (243–250). 242 P provisional: completada la estructura de trazabilidad de las 250 filas; referencias y evidencia final de 243–250, así como verificación individual de condiciones de fase 12, todavía pendientes. La verificación de campos y número de filas no certifica el contenido de cada resultado ni constituye una nueva prueba funcional. Las versiones históricas de los documentos fuente contienen evidencia temporal que se complementa según sus propios cierres, no se confunde con una ejecución vigente.

14 bloqueos conservados: 066,091,096,107,118,119,120,124,125,127,130,139,178,236. R11-A condición adicional de promoción, R11-B 236 B, 069 P, 199 P, F19 bloqueada. Reservas anteriores de custodia, entrega, vulnerabilidades y demás controles permanecen. Módulo no aprobado para explotación/activación; la matriz no constituye certificación externa. No solicitar secretos ni abrir archivos reales. No nuevas pruebas funcionales en P12.1, no intervenir PC del titular. El commit documental dispara CI ordinario, no anticipar resultado. Próxima intervención P12.2 (243–246), reconciliar pruebas M1 y evidencia automatizada actual sin repetir campaña manual.
