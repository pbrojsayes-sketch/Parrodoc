# Pruebas reproducibles en navegador
Trabajar con copia local de la rama y datos ficticios. No usar el origen de producción.
1. git clone --branch rc1-m1-auditoria https://github.com/pbrojsayes-sketch/Parrodoc.git
2. cd Parrodoc
3. node auditoria/pruebas-rc1-m1.cjs
4. node auditoria/formularios.cjs
5. python -m http.server 8765 --bind 127.0.0.1
6. Abrir http://127.0.0.1:8765/ en un perfil de navegador nuevo.
7. Crear archivo cifrado ficticio, configurar institución ficticia, comprobar cada modelo: campos obligatorios, vista previa, guardado, expedición, corrección, reimpresión, anulación y consulta histórica.
8. Comprobar impresión/PDF, modo offline, bloqueo, dos pestañas, respaldo JSON y .pdoc y restauración en perfil separado.
9. Registrar navegador, versión, modelo, resultado esperado y observado. No publicar ni utilizar datos reales.
Este procedimiento no ha sido ejecutado en navegador en fase 8.

## Playwright (fase 9)
En copia local desechable: npm install --no-save @playwright/test; npx playwright install chromium. Con servidor local anterior activo: npx playwright test auditoria/documentos.spec.cjs. Los 24 casos simulan sesión únicamente en memoria para probar vista previa; no prueban autenticación, persistencia ni expedición. No ejecutados todavía. No utilizar origen público.
