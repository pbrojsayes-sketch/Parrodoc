# RC1 M2 — Matriz literal aprobada

Aprobación expresa sin observaciones. Todos los requisitos inicialmente pendientes. Numeración exclusiva de auditoría. Evidencias y estados en fase-1.md y sucesivos informes. Sin correlativos, fusión ni publicación.

## Área 1. Protección de la versión anterior

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 001 | Preservar íntegramente el código del RC1 Módulo 1. | Pendiente |
| 002 | Identificar el commit exacto que servirá como punto de partida. | Pendiente |
| 003 | Crear una referencia Git de la versión anterior. | Pendiente |
| 004 | Crear la rama independiente `rc1-m2-seguridad`. | Pendiente |
| 005 | Ejecutar la regresión inicial de las 254 pruebas existentes. | Pendiente |
| 006 | Guardar la matriz literal de las 250 comprobaciones antes de modificar el código funcional. | Pendiente |
| 007 | Preservar los 24 modelos documentales. | Pendiente |
| 008 | Establecer un procedimiento seguro de reversión. | Pendiente |
| 009 | Trasladar y documentar las comprobaciones pendientes del módulo 1. | Pendiente |
| 010 | Configurar GitHub Actions para pruebas sin despliegue ni fusión automática. | Pendiente |

## Área 2. Modelo de amenazas

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 011 | Identificar todas las categorías de información confidencial. | Pendiente |
| 012 | Identificar los puntos de acceso a los datos. | Pendiente |
| 013 | Evaluar los riesgos derivados del robo o pérdida del dispositivo. | Pendiente |
| 014 | Evaluar el acceso físico no autorizado. | Pendiente |
| 015 | Evaluar los riesgos de una sesión abandonada y desbloqueada. | Pendiente |
| 016 | Evaluar operaciones simultáneas entre pestañas. | Pendiente |
| 017 | Evaluar la manipulación de archivos cifrados y respaldos. | Pendiente |
| 018 | Evaluar la ejecución de código malicioso y dependencias comprometidas. | Pendiente |
| 019 | Clasificar las amenazas según gravedad, probabilidad e impacto. | Pendiente |
| 020 | Documentar los límites de protección ante dispositivos comprometidos. | Pendiente |

## Área 3. Contraseña maestra

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 021 | Establecer una longitud mínima de 12 caracteres para contraseñas nuevas. | Pendiente |
| 022 | Admitir contraseñas de hasta 128 caracteres. | Pendiente |
| 023 | Permitir mayúsculas, minúsculas, números y símbolos sin imponer combinaciones arbitrarias. | Pendiente |
| 024 | Admitir espacios, tildes, ñ y caracteres Unicode. | Pendiente |
| 025 | Impedir contraseñas vacías o inferiores a la longitud mínima establecida. | Pendiente |
| 026 | Incorporar un indicador orientativo de fortaleza. | Pendiente |
| 027 | Solicitar confirmación al establecer una contraseña nueva. | Pendiente |
| 028 | Incorporar controles para mostrar y ocultar temporalmente la contraseña. | Pendiente |
| 029 | Impedir truncamientos, transformaciones silenciosas y almacenamiento en texto plano. | Pendiente |
| 030 | Mantener el acceso a archivos anteriores con contraseñas válidas, ofreciendo su actualización segura. | Pendiente |

## Área 4. Derivación de claves criptográficas

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 031 | Auditar la implementación existente de PBKDF2. | Pendiente |
| 032 | Verificar el algoritmo hash utilizado en la derivación. | Pendiente |
| 033 | Evaluar el número de iteraciones criptográficas. | Pendiente |
| 034 | Medir el tiempo de derivación en dispositivos móviles y computadoras. | Pendiente |
| 035 | Generar sales mediante un generador criptográficamente seguro. | Pendiente |
| 036 | Garantizar sales independientes para los contextos criptográficos correspondientes. | Pendiente |
| 037 | Verificar la longitud de las claves derivadas. | Pendiente |
| 038 | Evaluar la resistencia frente a ataques de diccionario y fuerza bruta offline. | Pendiente |
| 039 | Mantener compatibilidad con los parámetros criptográficos anteriores. | Pendiente |
| 040 | Implementar un mecanismo seguro y versionado de actualización de parámetros. | Pendiente |

## Área 5. Cifrado principal del archivo

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 041 | Auditar la implementación de AES-GCM mediante Web Crypto API. | Pendiente |
| 042 | Verificar el uso de claves de 256 bits en el formato objetivo. | Pendiente |
| 043 | Generar vectores de inicialización criptográficamente seguros. | Pendiente |
| 044 | Impedir la reutilización de vectores de inicialización con una misma clave. | Pendiente |
| 045 | Verificar las etiquetas de autenticación criptográfica. | Pendiente |
| 046 | Autenticar los metadatos críticos mediante datos adicionales autenticados cuando corresponda. | Pendiente |
| 047 | Rechazar archivos cifrados alterados o incompletos. | Pendiente |
| 048 | Rechazar operaciones de descifrado con claves incorrectas. | Pendiente |
| 049 | Evaluar e implementar, si resulta viable, una clave de datos independiente protegida por la contraseña maestra. | Pendiente |
| 050 | Impedir que un fallo criptográfico sobrescriba o destruya el archivo válido. | Pendiente |

## Área 6. Gestión de claves criptográficas

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 051 | Impedir el almacenamiento de claves sin protección en localStorage. | Pendiente |
| 052 | Impedir la persistencia de claves de descifrado sin protección en IndexedDB. | Pendiente |
| 053 | Limitar la exposición de material criptográfico en memoria. | Pendiente |
| 054 | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | Pendiente |
| 055 | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | Pendiente |
| 056 | Impedir la reutilización de sesiones cerradas. | Pendiente |
| 057 | Utilizar claves CryptoKey no exportables cuando sea técnicamente posible. | Pendiente |
| 058 | Impedir la aparición de claves y contraseñas en registros de diagnóstico. | Pendiente |
| 059 | Evaluar la separación de claves según su finalidad criptográfica. | Pendiente |
| 060 | Documentar las limitaciones del borrado seguro de memoria en JavaScript. | Pendiente |

## Área 7. Autenticación y operaciones sensibles

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 061 | Verificar la creación y el desbloqueo del archivo protegido. | Pendiente |
| 062 | Rechazar contraseñas incorrectas sin modificar los datos. | Pendiente |
| 063 | Incorporar retrasos progresivos ante intentos fallidos, sin eliminar registros. | Pendiente |
| 064 | Impedir autenticaciones simultáneas incompatibles. | Pendiente |
| 065 | Permitir las seis operaciones ordinarias aprobadas durante una sesión válida. | Pendiente |
| 066 | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | Pendiente |
| 067 | Vincular cada autorización adicional a la operación concreta que la solicita. | Pendiente |
| 068 | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | Pendiente |
| 069 | Verificar la autenticación y las operaciones sensibles sin conexión. | Pendiente |
| 070 | Documentar que los límites locales de intentos no impiden ataques offline contra copias del archivo. | Pendiente |

## Área 8. Bloqueo automático y sesiones

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 071 | Mantener disponible el bloqueo manual. | Pendiente |
| 072 | Establecer el bloqueo predeterminado tras 10 minutos de inactividad. | Pendiente |
| 073 | Permitir configurar el tiempo de inactividad desde el panel de seguridad. | Pendiente |
| 074 | Establecer el bloqueo después de un minuto al abandonar o minimizar la aplicación. | Pendiente |
| 075 | Comprobar el tiempo transcurrido al regresar desde una suspensión del sistema. | Pendiente |
| 076 | Ocultar registros, búsquedas e historiales al bloquear. | Pendiente |
| 077 | Eliminar de la interfaz las vistas previas y fotografías confidenciales. | Pendiente |
| 078 | Gestionar de manera segura los formularios con modificaciones no guardadas. | Pendiente |
| 079 | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | Pendiente |
| 080 | Coordinar el bloqueo y la invalidación de sesiones entre pestañas cuando corresponda. | Pendiente |

## Área 9. Cambio de contraseña maestra

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 081 | Exigir autenticación mediante la contraseña vigente. | Pendiente |
| 082 | Validar la longitud y características de la contraseña nueva. | Pendiente |
| 083 | Solicitar confirmación de la nueva contraseña. | Pendiente |
| 084 | Generar nuevos parámetros criptográficos cuando corresponda. | Pendiente |
| 085 | Proteger nuevamente la clave de datos o recifrar el archivo según la arquitectura adoptada. | Pendiente |
| 086 | Conservar registros, fotografías, documentos e historiales. | Pendiente |
| 087 | Verificar la conservación de la configuración institucional. | Pendiente |
| 088 | Simular interrupciones durante el cambio de contraseña. | Pendiente |
| 089 | Impedir cambios concurrentes incompatibles. | Pendiente |
| 090 | Comprobar que la contraseña nueva funciona y que la anterior deja de permitir el acceso al archivo activo. | Pendiente |

## Área 10. Recuperación de contraseña

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 091 | Incorporar una clave de recuperación como función opcional. | Pendiente |
| 092 | Generar claves de recuperación con suficiente entropía criptográfica. | Pendiente |
| 093 | Mostrar la clave únicamente durante su generación o regeneración autorizada. | Pendiente |
| 094 | Solicitar confirmación de que el usuario ha guardado la clave. | Pendiente |
| 095 | Impedir el almacenamiento de la clave de recuperación en texto plano. | Pendiente |
| 096 | Permitir establecer una nueva contraseña mediante una clave de recuperación válida. | Pendiente |
| 097 | Rechazar claves incorrectas, alteradas o revocadas para el archivo activo. | Pendiente |
| 098 | Permitir regenerar o desactivar la recuperación mediante autenticación adicional. | Pendiente |
| 099 | Impedir contraseñas universales, puertas traseras y mecanismos externos de recuperación. | Pendiente |
| 100 | Documentar la pérdida irreversible de acceso cuando no se dispone de ninguna credencial válida, así como las limitaciones de revocación respecto a respaldos anteriores. | Pendiente |

## Área 11. Protección de IndexedDB

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 101 | Inventariar todas las bases de datos y almacenes utilizados. | Pendiente |
| 102 | Identificar los datos persistidos en cada almacén. | Pendiente |
| 103 | Verificar el cifrado de los registros sacramentales y administrativos. | Pendiente |
| 104 | Verificar el cifrado de documentos e historiales. | Pendiente |
| 105 | Verificar el cifrado de fotografías y transcripciones. | Pendiente |
| 106 | Revisar los índices y metadatos visibles sin autenticación. | Pendiente |
| 107 | Detectar y eliminar persistencia innecesaria de información confidencial en texto plano. | Pendiente |
| 108 | Auditar registros temporales, datos huérfanos y procesos de limpieza. | Pendiente |
| 109 | Comprobar la integridad de las operaciones transaccionales. | Pendiente |
| 110 | Verificar la protección de los datos después de cerrar y volver a abrir el navegador. | Pendiente |

## Área 12. Protección de localStorage y sessionStorage

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 111 | Inventariar todas las claves de almacenamiento local y de sesión. | Pendiente |
| 112 | Identificar información institucional almacenada sin cifrar. | Pendiente |
| 113 | Impedir el almacenamiento de contraseñas. | Pendiente |
| 114 | Impedir el almacenamiento de claves criptográficas sin protección. | Pendiente |
| 115 | Detectar registros sacramentales o administrativos almacenados en texto plano. | Pendiente |
| 116 | Limitar las preferencias sin cifrar a información no confidencial. | Pendiente |
| 117 | Auditar los marcadores persistentes de recuperación transaccional. | Pendiente |
| 118 | Migrar de forma segura la configuración institucional confidencial hacia almacenamiento cifrado. | Pendiente |
| 119 | Limpiar los datos temporales y restos de migraciones cuando sea posible. | Pendiente |
| 120 | Verificar el comportamiento ante manipulación del almacenamiento local. | Pendiente |

## Área 13. Cifrado y protección de fotografías

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 121 | Cifrar las fotografías antes de almacenarlas persistentemente. | Pendiente |
| 122 | Verificar su autenticación criptográfica. | Pendiente |
| 123 | Impedir que fotografías originales descifradas permanezcan en cachés persistentes de la aplicación. | Pendiente |
| 124 | Validar los formatos de imagen admitidos. | Pendiente |
| 125 | Rechazar imágenes dañadas o archivos que simulen ser fotografías. | Pendiente |
| 126 | Evaluar los metadatos EXIF sin alterar indebidamente las imágenes originales. | Pendiente |
| 127 | Proteger las miniaturas y demás representaciones derivadas. | Pendiente |
| 128 | Revocar las URL temporales y liberar recursos cuando corresponda. | Pendiente |
| 129 | Cerrar y limpiar el visor fotográfico al bloquear. | Pendiente |
| 130 | Mantener compatibilidad con las fotografías de archivos anteriores. | Pendiente |

## Área 14. Protección de registros sacramentales

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 131 | Proteger los registros de bautismo. | Pendiente |
| 132 | Proteger los registros de confirmación. | Pendiente |
| 133 | Proteger los registros de matrimonio. | Pendiente |
| 134 | Proteger los registros de primera comunión. | Pendiente |
| 135 | Proteger los datos personales de padres, padrinos, testigos y demás personas registradas. | Pendiente |
| 136 | Proteger las transcripciones literales de las partidas. | Pendiente |
| 137 | Preservar y proteger las referencias originales de tomo, folio y partida. | Pendiente |
| 138 | Proteger las notas marginales y observaciones. | Pendiente |
| 139 | Impedir consultas y búsquedas sacramentales desde sesiones bloqueadas. | Pendiente |
| 140 | Impedir la exposición de información sacramental en registros técnicos y mensajes de error. | Pendiente |

## Área 15. Protección de documentos administrativos

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 141 | Proteger las constancias de charlas prebautismales. | Pendiente |
| 142 | Proteger las delegaciones matrimoniales. | Pendiente |
| 143 | Proteger los permisos de bautismo. | Pendiente |
| 144 | Proteger los permisos de confirmación. | Pendiente |
| 145 | Proteger las licencias matrimoniales. | Pendiente |
| 146 | Proteger las ocho modalidades de cartas y correspondencia. | Pendiente |
| 147 | Proteger las siete modalidades de constancias. | Pendiente |
| 148 | Proteger identificaciones personales y datos de contacto. | Pendiente |
| 149 | Proteger los textos libres y las observaciones administrativas. | Pendiente |
| 150 | Verificar individualmente la confidencialidad de los 20 modelos administrativos. | Pendiente |

## Área 16. Protección del historial documental

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 151 | Cifrar las revisiones históricas de los registros. | Pendiente |
| 152 | Proteger los motivos y justificaciones de las correcciones. | Pendiente |
| 153 | Proteger los documentos expedidos. | Pendiente |
| 154 | Conservar las copias históricas independientes del registro vigente. | Pendiente |
| 155 | Proteger el historial de solicitudes de reimpresión. | Pendiente |
| 156 | Proteger el historial de anulaciones. | Pendiente |
| 157 | Proteger la identidad declarada de los responsables. | Pendiente |
| 158 | Detectar alteraciones externas del contenido cifrado. | Pendiente |
| 159 | Impedir modificaciones ordinarias de las copias históricas desde la interfaz. | Pendiente |
| 160 | Documentar los límites de inmutabilidad, autenticidad y detección de restauraciones de versiones antiguas en un archivo local. | Pendiente |

## Área 17. Seguridad de respaldos

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 161 | Auditar el formato de respaldo JSON. | Pendiente |
| 162 | Auditar el formato de respaldo .pdoc. | Pendiente |
| 163 | Cifrar todo el contenido confidencial de ambos formatos. | Pendiente |
| 164 | Incorporar registros, fotografías, documentos e historiales protegidos. | Pendiente |
| 165 | Incorporar la configuración institucional y el logotipo protegidos. | Pendiente |
| 166 | Permitir respaldos protegidos mediante la contraseña maestra. | Pendiente |
| 167 | Permitir respaldos protegidos mediante una contraseña independiente. | Pendiente |
| 168 | Implementar la verificación criptográfica del respaldo sin restaurarlo. | Pendiente |
| 169 | Incorporar recordatorios locales y registrar la fecha del último respaldo generado, sin afirmar que se guardó físicamente si no puede comprobarse. | Pendiente |
| 170 | Documentar la custodia externa de respaldos y la vigencia de sus credenciales originales. | Pendiente |

## Área 18. Seguridad de la restauración

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 171 | Exigir autenticación adicional antes de sustituir el archivo activo. | Pendiente |
| 172 | Autenticar criptográficamente el respaldo antes de activarlo. | Pendiente |
| 173 | Validar su estructura, versión y referencias internas. | Pendiente |
| 174 | Comprobar la integridad de registros, documentos e historiales. | Pendiente |
| 175 | Comprobar la integridad de fotografías y configuración institucional. | Pendiente |
| 176 | Generar un respaldo preventivo protegido antes de la restauración. | Pendiente |
| 177 | Auditar la seguridad del mecanismo persistente de recuperación transaccional. | Pendiente |
| 178 | Rechazar marcadores inconsistentes o manipulados. | Pendiente |
| 179 | Comprobar recuperación repetida, concurrencia e interrupciones. | Pendiente |
| 180 | Garantizar que una restauración fallida no exponga datos ni destruya el archivo válido. | Pendiente |

## Área 19. Protección frente a inyección de código

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 181 | Auditar todos los usos de `innerHTML`. | Pendiente |
| 182 | Auditar todos los usos de `insertAdjacentHTML`. | Pendiente |
| 183 | Auditar los usos de `eval`, `Function` y mecanismos equivalentes. | Pendiente |
| 184 | Revisar la construcción dinámica de elementos y atributos. | Pendiente |
| 185 | Verificar el tratamiento seguro de caracteres especiales. | Pendiente |
| 186 | Probar entradas que contengan etiquetas HTML maliciosas. | Pendiente |
| 187 | Probar atributos de eventos y scripts maliciosos. | Pendiente |
| 188 | Rechazar direcciones y protocolos ejecutables no autorizados. | Pendiente |
| 189 | Probar contenido malicioso introducido mediante respaldos importados. | Pendiente |
| 190 | Verificar que las vistas previas, búsquedas y documentos no ejecuten código introducido por el usuario. | Pendiente |

## Área 20. Política de seguridad del contenido

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 191 | Diseñar una política CSP compatible con ParroDoc. | Pendiente |
| 192 | Restringir los orígenes autorizados de scripts. | Pendiente |
| 193 | Restringir las conexiones externas innecesarias. | Pendiente |
| 194 | Restringir contenido incrustado no autorizado. | Pendiente |
| 195 | Revisar y reducir los scripts y estilos en línea cuando corresponda. | Pendiente |
| 196 | Restringir el envío de formularios hacia destinos externos. | Pendiente |
| 197 | Evaluar mecanismos de protección contra la inclusión de ParroDoc en marcos externos. | Pendiente |
| 198 | Comprobar compatibilidad con fotografías, logotipos y recursos locales. | Pendiente |
| 199 | Comprobar compatibilidad con la generación documental y la impresión. | Pendiente |
| 200 | Documentar las limitaciones de las políticas de seguridad disponibles en GitHub Pages. | Pendiente |

## Área 21. Dependencias y cadena de suministro

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 201 | Inventariar las dependencias utilizadas en producción. | Pendiente |
| 202 | Inventariar las dependencias utilizadas para pruebas. | Pendiente |
| 203 | Identificar y fijar las versiones correspondientes. | Pendiente |
| 204 | Evaluar vulnerabilidades conocidas en las dependencias. | Pendiente |
| 205 | Eliminar recursos externos innecesarios. | Pendiente |
| 206 | Verificar la integridad de los recursos distribuidos. | Pendiente |
| 207 | Evaluar y aplicar referencias SHA inmutables para las acciones de CI cuando corresponda. | Pendiente |
| 208 | Mantener los permisos mínimos necesarios en GitHub Actions. | Pendiente |
| 209 | Impedir la exposición de contraseñas, secretos o información parroquial en el repositorio y en CI. | Pendiente |
| 210 | Establecer un procedimiento controlado de actualización y regresión de dependencias. | Pendiente |

## Área 22. Service worker y funcionamiento autónomo

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 211 | Auditar los recursos almacenados en caché. | Pendiente |
| 212 | Impedir el almacenamiento persistente de información confidencial descifrada en la caché de la aplicación. | Pendiente |
| 213 | Revisar el alcance y comportamiento del service worker. | Pendiente |
| 214 | Comprobar la actualización segura de recursos. | Pendiente |
| 215 | Eliminar cachés obsoletas sin eliminar los archivos parroquiales. | Pendiente |
| 216 | Evaluar los riesgos de pestañas abiertas con versiones anteriores. | Pendiente |
| 217 | Verificar el desbloqueo sin conexión. | Pendiente |
| 218 | Verificar el bloqueo automático y manual sin conexión. | Pendiente |
| 219 | Impedir la sincronización externa no autorizada de información parroquial. | Pendiente |
| 220 | Comprobar la conservación de datos y funciones después de actualizar la aplicación. | Pendiente |

## Área 23. Impresión, PDF y exportaciones

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 221 | Exigir una sesión válida para generar documentos. | Pendiente |
| 222 | Permitir la expedición y reimpresión de documentos vigentes sin autenticación adicional. | Pendiente |
| 223 | Impedir la reimpresión ordinaria de documentos anulados. | Pendiente |
| 224 | Proteger y limpiar las vistas previas al bloquear la aplicación. | Pendiente |
| 225 | Gestionar de forma segura los recursos temporales de impresión. | Pendiente |
| 226 | Advertir que los PDF generados pueden contener información sin cifrar. | Pendiente |
| 227 | Exigir autenticación adicional para exportaciones CSV confidenciales y advertir sobre su protección. | Pendiente |
| 228 | Impedir la ejecución de fórmulas maliciosas mediante exportaciones CSV. | Pendiente |
| 229 | Impedir correlativos, códigos QR, códigos de barras e identificadores técnicos impresos. | Pendiente |
| 230 | Documentar los límites de protección de la cola de impresión, archivos descargados y documentos físicos. | Pendiente |

## Área 24. Panel de seguridad, privacidad y autonomía

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 231 | Incorporar un panel centralizado que muestre el estado real de protección del archivo. | Pendiente |
| 232 | Incorporar controles para cambiar la contraseña maestra. | Pendiente |
| 233 | Incorporar controles para configurar el bloqueo automático y ejecutar el bloqueo manual. | Pendiente |
| 234 | Incorporar controles para administrar la recuperación opcional de acceso. | Pendiente |
| 235 | Incorporar accesos para generar, verificar y restaurar respaldos protegidos. | Pendiente |
| 236 | Incorporar un historial local protegido de acontecimientos de seguridad, sin contraseñas ni datos sacramentales. | Pendiente |
| 237 | Exigir autenticación adicional para modificar la configuración de seguridad y eliminar completamente el archivo local. | Pendiente |
| 238 | Verificar la ausencia de publicidad, telemetría, rastreadores y transmisión automática de datos parroquiales. | Pendiente |
| 239 | Revisar la minimización de datos personales, especialmente los relativos a menores y documentación sacramental. | Pendiente |
| 240 | Preparar orientaciones de custodia, privacidad y conservación de la información parroquial, distinguiendo las limitaciones técnicas de las responsabilidades institucionales. | Pendiente |

## Área 25. Pruebas, documentación y cierre

| Número | Requisito literal | Estado inicial |
|---|---|---|
| 241 | Conservar la matriz literal de las 250 comprobaciones bajo control de versiones. | Pendiente |
| 242 | Asignar a cada comprobación un resultado esperado, método de verificación y evidencia individual. | Pendiente |
| 243 | Ejecutar la regresión de las 254 pruebas del módulo 1, justificando cualquier adaptación necesaria. | Pendiente |
| 244 | Implementar pruebas automatizadas específicas de seguridad y criptografía. | Pendiente |
| 245 | Ejecutar las pruebas integrales en Chromium mediante GitHub Actions. | Pendiente |
| 246 | Realizar pruebas negativas, de manipulación, concurrencia e interrupción. | Pendiente |
| 247 | Resolver las vulnerabilidades críticas y altas conocidas antes de aprobar el módulo. | Pendiente |
| 248 | Documentar los riesgos residuales, limitaciones y comprobaciones no aplicables. | Pendiente |
| 249 | Ejecutar y documentar la validación funcional manual del usuario. | Pendiente |
| 250 | Elaborar el informe definitivo, verificar las condiciones de cierre y solicitar aprobación expresa del módulo 2. | Pendiente |
