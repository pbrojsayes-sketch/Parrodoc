# C06 — Inicio de pruebas físicas (Windows primero)

Candidato congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf. CI264 y CI271: 353/353 pruebas automatizadas. Windows 8: preparación aislada aprobada, NO ejecución física. Utilizar datos ficticios. No desplegar, publicar ni fusionar.

## 1. Obtener los archivos
Preferir el paquete de prueba de GitHub Actions si está disponible y la ejecución de su preparación terminó en éxito. Contiene únicamente los cuatro archivos funcionales exactos, el lanzador actualizado en auditoria/m2 y esta guía. Es un artefacto temporal de CI, no una aplicación publicada ni una release. Si no está disponible, descargar el ZIP del commit dfafb4c28aaa2fe4e0df07d96c5a4ff8e973472f, que contiene los recursos del candidato y el lanzador actualizado. No usar el lanzador anterior del ZIP c22bebe. Si la integridad no coincide, detenerse y seguir el método git cat-file del protocolo.

## 2. Preparar en Windows
Extraer el ZIP en una carpeta nueva. Abrir esa carpeta en el Explorador (debe contener index.html y auditoria). Abrir PowerShell en esa ubicación escribiendo powershell en la barra de direcciones del Explorador. Ejecutar:

```powershell
.\auditoria\m2\preparar-pruebas.ps1 -PrepareOnly
```

Resultado: Verified audited files. Test folder: ... El archivo preparation.json debe indicar base c22bebe y PREPARED_NOT_TESTED. Si aparece Integrity mismatch, Missing o bloqueo por política de ejecución, no desactivar protecciones ni modificar recursos. Registrar mensaje y usar protocolo manual si procede.

## 3. Abrir la aplicación aislada
Necesita Python 3 y Edge o Chrome. Comprobar con `py -3 --version` o `python --version`. Si no se reconoce, instalar Python desde python.org o Microsoft Store; no ejecutar instaladores no verificados.

```powershell
.\auditoria\m2\preparar-pruebas.ps1 -Browser Edge
```

Chrome: sustituir Edge por Chrome. Si el puerto 18765 está ocupado o ya fue usado para otro archivo real, elegir uno nuevo con -Port. Mantener la consola abierta. El lanzador crea un perfil independiente, sirve solo los cuatro archivos y abre http://127.0.0.1:18765/ (o puerto elegido). No usar el navegador habitual ni datos reales. Al finalizar, pulsar Enter para detener solo el servidor, cerrar el perfil aislado y conservar la carpeta de prueba. No reiniciar el lanzador entre casos que requieren conservar datos: cada ejecución crea un perfil nuevo.

## 4. Primera ronda de pruebas
Anotar modelo/SO, versión navegador, URL y modo de ejecución. Esperar recursos offline preparados y verificar que se ofrece crear archivo, no abrir un archivo real existente. Si se ofrece acceso a archivo existente inesperado, detenerse.

| Caso | Realizar | Evidencia mínima |
|---|---|---|
| F01 | Crear archivo con contraseña ficticia de 12–128 caracteres; guardar partidas FICTICIO A y B y una imagen ficticia; bloquear y volver a ingresar. | Conteos y fotografía conservados; captura sin contraseña. |
| F02 | Bloquear, introducir tres contraseñas erróneas, observar espera; repetir después de espera, luego ingresar correctamente. | Tiempo observado y registros intactos. |
| F03 | Crear, consultar, ver foto, buscar, expedir y reimprimir; anotar si exige reautenticación. | Resultado por operación; impresión física solo si se realiza. |
| F04 | Verificar SW/recursos offline; con el mismo perfil y puerto, detener servidor y desconectar red; reabrir desde PWA o URL en ese perfil y crear C. | Modo instalado/navegador, captura offline y registro C tras recarga. |

F01–F04 son la primera ronda, no sustituyen F05–F18. F03 requiere repetición offline tras F04. Para retomar servidor en la MISMA carpeta y perfil sin perder el entorno, seguir el procedimiento manual del protocolo usando la carpeta site ya preparada, el mismo puerto y perfil. No iniciar el lanzador para continuar una sesión previa. No ejecutar F15 (eliminación) en esta ronda.

## 5. Entrega de evidencia
Enviar inicialmente captura del resultado Verified audited files, y captura de la pantalla de creación de archivo sin mostrar contraseña. Luego completar resultados-dispositivos.md con PASS/FAIL/NO REPRODUCIDO/NO APLICA/PENDIENTE, fecha, duración y observación por caso. No adjuntar credenciales ni respaldos con datos reales. No se acredita ningún caso hasta observar su resultado. Android se realizará después con ADB reverse según protocolo y origen nuevo, sin servidor público.

Referencia completa: protocolo-dispositivos.md y resultados-dispositivos.md del repositorio. F19 bloqueado por V3 no integrada.
