# Autopilot y publicación programada

## Objetivo de producto
Permitir que una persona entregue una idea o referencia y que el sistema coordine: concepto, guion, diálogos, storyboard, generación visual/2D/3D, video, voz, música, edición, subtítulos, control de calidad y publicación. La meta diaria configurable incluye dos videos por día.

## Ejemplo funcional de referencia
La interfaz incluye un ejemplo de un taxi nocturno: idea, dirección visual y cinco escenas con diálogo. Es un ejemplo de guion estructurado, no un video generado por IA.

## Estado de esta entrega
- [x] Interfaz para seleccionar 1, 2 o 3 videos por día.
- [x] Horarios configurables para las entregas.
- [x] Selección de YouTube, Instagram, TikTok y X.
- [x] Opción de exigir aprobación humana antes de publicar.
- [x] Ejemplo de taxi con premisa, dirección visual, escenas y diálogos.
- [ ] Guardar configuración en servidor y ejecutar trabajos aunque el navegador esté cerrado.
- [ ] Generar realmente con proveedores de texto, imagen, video, voz y música.
- [ ] Montaje, subtítulos, control de calidad y almacenamiento automáticos.
- [ ] Conexión OAuth y publicación mediante APIs oficiales.
- [ ] Reintentos, alertas, límites de gasto y prevención de publicaciones duplicadas.

## Arquitectura necesaria
1. API backend autenticada para proyectos, preferencias, consentimientos y conexiones sociales.
2. Scheduler persistente (cron/cola programada) con zona horaria IANA elegida por el usuario; nunca depender de setTimeout o de que la pestaña esté abierta.
3. Cola de trabajos con estados, idempotency keys, reintentos con backoff, cancelación y límites de concurrencia.
4. Orquestador que divide la idea en tareas tipadas y pasa contexto/artefactos entre especialistas.
5. Adaptadores por proveedor con capacidades declaradas, validación, seguimiento de tareas asíncronas, costes y alternativas compatibles.
6. Almacenamiento privado de medios y artefactos; claves y tokens cifrados en servidor, nunca en el frontend o Git.
7. Pipeline: guion -> storyboard -> clips -> voz/música -> edición -> subtítulos -> revisión -> aprobación opcional -> publicación.
8. Adaptadores oficiales de cada red; respetar permisos, cuotas, revisión de aplicaciones y políticas de publicación.
9. Panel de historial con estados, enlaces publicados, consumo, errores y botón de pausa global.

## Seguridad y publicación
Por defecto, mantener aprobación humana activada. El usuario debe elegir explícitamente publicación sin aprobación, horarios, redes y límites. No solicitar ni almacenar contraseñas de redes; usar OAuth oficial. Si la plataforma no autoriza publicación automática, ofrecer exportación y publicación manual.

## Costos y disponibilidad
No prometer dos videos diarios garantizados ni generación gratuita ilimitada. Los límites de proveedor, colas, créditos, duración, calidad y permisos de cada red pueden impedir una entrega. Mostrar estimación de coste y solicitar autorización antes de cualquier gasto.
