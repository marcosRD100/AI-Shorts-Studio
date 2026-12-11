# Contrato de integración de proveedores

## Principio
El frontend nunca debe conocer claves privadas ni llamar directamente a APIs que las requieren. Todas las solicitudes pasan por el backend. Cada proveedor se integra mediante un adaptador común.

## Capacidades por modelo
Declarar explícitamente: texto-a-video, imagen-a-video, referencias de imagen/video, audio nativo, texto-a-voz, lip-sync, estilos probados, duraciones, resoluciones, relaciones de aspecto, FPS, idiomas, voces, precio, límites y formatos. La interfaz debe ocultar o deshabilitar opciones que el modelo no soporte.

## Operaciones del adaptador
Cada adaptador debe ofrecer operaciones equivalentes a: getCapabilities, estimateCost, createVideoJob, getJob, cancelJob (si existe), createSpeechJob y getSpeechJob. Normalizar estados a queued, running, succeeded, failed y canceled. Guardar el ID externo y errores sin exponer secretos.

## Solicitud y resultado
La solicitud incluye projectId, sceneId, prompt, duración, formato, referencias autorizadas, modelo y parámetros validados. El backend devuelve un ID interno y estado. No asumir que todos los proveedores aceptan los mismos campos. Traducir solo capacidades compatibles y devolver advertencias claras.

## Seguridad y fiabilidad
- Secretos solo en variables de entorno o gestor de secretos del hosting.
- Nunca poner claves en VITE_*, React, HTML, GitHub público o chats.
- Validar MIME, tamaño y duración de archivos.
- Aplicar límites de tasa, concurrencia, presupuesto y tamaño.
- Usar idempotencia para evitar trabajos duplicados.
- Aplicar timeouts y reintentos limitados solo a errores transitorios.
- Verificar firmas de webhooks si existen.
- Minimizar datos privados en logs.
- Borrar temporales según una política documentada.
- Separar errores de proveedor, validación, saldo, red y render.
- Permitir cancelación y limpieza de trabajos huérfanos.

## Flujo
1. Validar proyecto, permisos, límites y presupuesto.
2. Estimar coste y pedir confirmación antes de operaciones potencialmente pagadas.
3. Crear trabajo interno con clave de idempotencia.
4. Enviar solicitud al adaptador.
5. Actualizar progreso real por escena.
6. Guardar clip y metadatos en almacenamiento temporal privado.
7. Validar duración, resolución y decodificación.
8. Enviar el resultado a la línea de tiempo.
9. Limpiar temporales al finalizar o expirar.

## Prohibiciones
No exponer claves en frontend; no inventar progreso; no anunciar lip-sync, audio nativo o referencias sin verificar el modelo; no prometer uso gratuito/ilimitado ni duraciones que el modelo no permita; no llamar “generación completa” a imágenes fijas con zoom.
