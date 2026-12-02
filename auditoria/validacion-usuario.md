# Validación funcional RC1 M1

Solo perfil de navegador aislado y datos ficticios; no usar archivo parroquial real. No publicar ni fusionar para ejecutar este protocolo.

- [ ] Crear archivo, bloquear, desbloquear y rechazar contraseña incorrecta.
- [ ] Configurar institución y logotipo; recargar y verificar.
- [ ] Crear y revisar los 24 modelos; imprimir a PDF y revisar márgenes, textos largos y referencias originales.
- [ ] Crear partida con tomo VII, folio 023 y partida 0042; adjuntar foto ficticia.
- [ ] Corregir, expedir, reimprimir y anular; verificar historial y copia histórica.
- [ ] Buscar, filtrar, exportar y comparar totales.
- [ ] Crear respaldos JSON y pdoc; modificar archivo y configuración; restaurar cada formato y comparar fotos, registros e institución.
- [ ] Cancelar restauración tras respaldo preventivo; comprobar estado anterior.
- [ ] Abrir dos pestañas y verificar rechazo de operaciones incompatibles.
- [ ] Instalar desde entorno de prueba, desconectar, escribir, recargar y verificar persistencia.
- [ ] Registrar navegador, dispositivo, versión, resultado y evidencia de cada caso.

Cierre condicionado a CI verde en último código, cotejo literal de 250 requisitos, resolución de defectos críticos/altos y aprobación del usuario. No se certifica corte físico ni seguridad criptográfica integral en M1.

## Fase 22 — cierre condicionado
Evidencia #53: Node 22.23.5, 68 + 144 casos; Chromium 42/42 en 27.2 s; total 254/254. Se verificaron las 250 filas consecutivas y las 25 áreas de la matriz, pero no se recuperó el texto literal original: cotejo individual bloqueado. El usuario marcó 13/13 apartados en la lista interactiva; no consta dispositivo, versión ni evidencia por caso, por lo que se registra como lista marcada, no certificación de ejecución manual. Riesgos residuales: cuota física y cortes eléctricos no ensayados; respaldo histórico real no ensayado; pestañas con código antiguo; revisión criptográfica integral pendiente M2. CI usa Node 22 para suites; checkout/setup-node v4 emiten advertencia de runtime Node 20, sin fallo. No se cambia dependencia sin validar versión y permisos; actualizar en intervención separada. No se detectó nueva incidencia reproducible de producción. Regresión por push, resultado pendiente. Sin correlativos, fusión ni despliegue.
