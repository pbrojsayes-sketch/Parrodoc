# RC1 · M2 · R03.3 — Protección de imágenes institucionales

- Base autorizada: `7258a723290c5d679614495a8e193ad0a2d311a8`, árbol `67f362d30430528bf15e9f0e98e141e2305e2df4`. R03.2f1: ejecución 52772520539 exitosa (68 lógica + 144 formularios + 334 navegador = 546).
- Solo rama `rc1-m2-remediacion`; candidato congelado `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`, matriz 148 V / 87 P / 15 B, SW, manifiesto, icono y controles anteriores intactos. Sin migración principal, correlativos, fusión, publicación ni datos reales.

## Intervención
- En el editor atómico explícito, validar firma, formato, estructura, dimensiones, ausencia de animación y decodificación del PNG/JPEG/WebP institucional mediante el control de R03.1. El límite de selección y sustitución nueva es de 2 MiB; para originales preexistentes rigen los límites de admisión gráfica de R03.1 (12 MiB, 60 megapíxeles y 12000 píxeles por lado). No se transforma el original.
- Revalidar la sustitución nueva en el commit autenticado. Una selección inválida, cancelada o tardía no sustituye el original. La revocación de sesión impide publicar una selección tardía.
- Revisar las fuentes gráficas únicas al abrir el editor; solo las admitidas se muestran en la vista previa, membrete, informes y copias históricas. Las referencias históricas no admitidas tienen un marcador textual en vez de la imagen. No modificar las expediciones ni borrar un logotipo antiguo al guardar otros campos. Eliminación o sustitución requiere acción explícita.
- Avisos de revisión gráfica en generación y verificación de JSON/PDOC y en restauración/reinicialización; conservar las imágenes antiguas no admitidas y sus referencias íntegras. Confirmación consciente antes de recuperar. La validación de estructura de expediciones ya no asigna SRC en el modo atómico. El informe cuenta ocurrencias, no personas ni expedientes.
- No se acredita identidad gráfica, autenticidad canónica, firma, fidelidad absoluta de impresión, ni aptitud para expedición. No habilitar nuevas expediciones atómicas ni cambiar numeración. No se cambian rutas legadas. Diagnóstico depende del decodificador de navegador; originales no admitidos siguen recuperables. El marcador visual no equivale a copia gráfica fiel.

## Pruebas
Cinco casos focalizados sintéticos: PNG/JPEG/WebP de canvas y reapertura; MIME falso y bytes corruptos más rechazo de commit; conservación y reemplazo explícito con histórico; restauración JSON/PDOC con rechazo y aceptación; bloqueo durante decodificación. Regresión exigida: 339 casos de navegador + 68 de lógica + 144 formularios = 551. Diecisiete identidades aisladas para laboratorios CSP/SW, 272 rechazos cruzados y comprobación exacta de alcance. Resultado pendiente de Actions.
