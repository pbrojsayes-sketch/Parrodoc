# Fase 8 — Seguridad de respaldos y restauración (RC1 M2)
Fecha de apertura: 22/12/2026, El Salvador. Aceptación expresa del cierre condicionado de fase 7 registrada en cierre-fase-7.md. Rama de auditoría `rc1-m2-seguridad`; corte inicial `901ce07bf47e886a55743f2f01ad9213aa87dab4`. El candidato de aplicación permanece congelado.

## 1. Alcance y continuidad

Se conserva el dictamen previo 55 V / 43 P / 12 B sobre requisitos 051–160; bloqueos 066,091,096,107,118,119,120,124,125,127,130,139; 069 P y F19 bloqueada. Ninguna transición de estado por la aceptación del cierre. La matriz literal queda intacta; 161–180 se evaluarán individualmente mediante evidencias, no por presencia de pruebas. No equivale a aptitud productiva.

Congelamientos de referencia: V2 `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`, D07 `8734630c1a248d9fa9436d34af2022890b82df1b`, E05 `38979b566b0098af346603c37979ed01e2ece8ba`, E06 `5822e49b06944eb75a6b5f989a4c815871c36b5d`, P6.3 `b7bc028b6d1d3655576ebbd13e42f8fafe5337c2` (blob de diagnóstico `bf94bb0045fef53b51b03287ea105f9047db9bd7`), P7.2 `dd1742cee32288348737e7d048c91529b0d01c39` (blob de diagnóstico `308c0a73cc5a96ccc2a89098aec152ee496711c3`). Sin integración de prototipos, cambios en V2, datos reales, limpieza, migración principal, correlativos, activación, fusión ni publicación. Referencia previa: CI P7.6 452/452, [51111361549](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51111361549).

| Intervención | Requisitos | Alcance |
|---|---|---|
| P8.1 | 161–165 | Formatos, categorías, campos, metadatos y límites de verificación. |
| P8.2 | 166–170 | Contraseña de copia, verificación sin aplicar, registro/recordatorio, custodia externa y vigencia de credenciales. |
| P8.3 | 171–176 | Autorización adicional, estructura, diagnósticos y copia preventiva; revisión sin modificar origen. |
| P8.4 | 177–178 | Recuperación transaccional, marcadores manipulados y puertas pendientes. |
| P8.5 | 179–180 | Interrupción, repetición, concurrencia y recuperación en entorno descartable. |
| P8.6 | 161–180 | Dictamen individual, puertas, congelamiento y recomendación siguiente. |

## 2. P8.1 — Contrato de los formatos V2

No repetir E02/E03/E06, P6.1/P6.3 ni P7.2–5: se reutiliza evidencia de credenciales, anomalías semánticas, manipulación y copias históricas auténticas. Tres pruebas nuevas de caracterización (no constituyen nuevas operaciones reales). 

| Requisito literal | Foco adicional |
|---|---|
| 161. Auditar el formato de respaldo JSON. | Envoltura, carga autenticada, campos extra, fecha y fotos ausentes. |
| 162. Auditar el formato de respaldo .pdoc. | Cabecera, bloques meta/fila/foto/final, orden y detección por contenido. |
| 163. Cifrar todo el contenido confidencial de ambos formatos. | Marcadores ficticios, logotipos y datos históricos en carga cifrada, distinción explícita de envoltura pública. No prueba de inexistencia de fugas en todos los entornos. |
| 164. Incorporar registros, fotografías, documentos e historiales protegidos. | Corpus mixto de 24 modelos, revisiones, expediciones, reimpresión/anulación y asociaciones de fotografías incluidas las eliminaciones registradas. |
| 165. Incorporar la configuración institucional y el logotipo protegidos. | Configuración de seis campos, logotipo vigente y copia de configuración histórica con otro logotipo; caracterizar validación incompleta. |

### Inventario de formatos observado en el código congelado

JSON (versión interna 1): envoltura de texto con formato, salt, iv y ciphertext; una carga descifrada con version, created, rows, config y photos. PDOC (ParroDoc-blocks-v1): cabecera pública de formato, salt e id; líneas de iv/ct con meta cifrada, filas, fotografías asociadas cuando existen originales o bajas, y bloque final con contador. El identificador y la posición se usan como datos adicionales en los bloques. El formato no es idéntico al del archivo V2 activo ni al laboratorio D07/E05. La extensión no es la verificación de formato. El contrato de emisión y el de lectura no son necesariamente equivalentes.

Configuración vigente incluye parish, place, priest, diocese, contact, locality, logo y letterhead cuando presentes en origen; copia histórica se conserva dentro de expedición. Fotos originales y registro de bajas corresponden a partidas sacramentales, no a documentos administrativos; miniaturas derivadas no son originales y quedan fuera. Se trata del conjunto lógico activo, no de imagen forense del perfil del navegador, ni de inventario completo de residuos, preferencias, almacenes anteriores, claves, contraseña maestra, datos de sesión y credenciales. E06 y sus límites siguen separados. Tamaño y cantidad de bloques pueden ser observables; la envoltura no es confidencial y los extras públicos ignorados no se convierten en contenido protegido por agregarlos al archivo. No atribuir firma, procedencia, vigencia, completitud, descarga física o autorización de restauración al mero éxito de lectura.

### Pruebas incorporadas (pendientes de CI)

- P8.1.1 — un conjunto sintético de 4 modelos sacramentales y 20 administrativos, 3 fotos originales, 2 bajas, 3 asociaciones, 2 revisiones, 4 expediciones con copia histórica, una reimpresión y una anulación. Comprobación exacta por cuatro rutas de lectura y de 29 bloques cifrados PDOC; ausencia de miniatura derivada, marcadores y credenciales ficticias en serialización externa; inventario final idéntico después de leer. Sin exportación de archivos a disco ni aplicación.
- P8.1.2 — contraejemplos de envolturas JSON y PDOC con campos públicamente añadidos e ignorados; detección por contenido frente a extensión; contraste de lector PDOC directo y despachador genérico al variar espacios de cabecera. Caracterización de compatibilidad, no declaración de validación estricta ni de autenticidad de extras.
- P8.1.3 — 15 variantes autenticadas de metadatos y configuración (versión, fecha, fotos ausentes, campo raíz y fila extra, configuración nula/parcial/tipo incorrecto, logo ausente/externo/no decodificable, tipo letterhead y clave extra). Son contraejemplos de límites de validación; las discrepancias esperadas se registran como caracterización, no como aprobación semántica. Sin restaurar; inventario intacto.

Ejecución prevista: 68 pruebas de lógica + 144 de formularios + 243 de navegador = 455. Comprobación local: sintaxis de seguridad.spec.cjs con node --check, satisfactoria. Resultados de navegador pendientes de GitHub Actions; ningún estado de 161–165 se declara V hasta contrastar el resultado con el requisito literal. La auditoría no corrige las brechas observadas en esta intervención; próximas intervenciones deben cerrar el dictamen sin confundir evidencia parcial con garantía completa.

No se solicita intervención manual en P8.1. Solo se ejecutarán ensayos en perfiles ficticios descartables. Siguiente: P8.2 después de comprobar el CI y registrar resultados de P8.1.
