# Plan de generación de videos con IA

## Objetivo

Convertir AI Shorts Studio en un flujo de producción que cree videos animados desde prompts y referencias, con narración, música, subtítulos y exportación final. No debe limitarse a montar imágenes fijas.

## Proveedores candidatos verificados

| Necesidad | Proveedor | Capacidad documentada | Estado en el proyecto |
|---|---|---|---|
| Clips desde texto e imagen | Kling API | Texto-a-video, imagen-a-video y referencias multimodales. Kling 4.0 anuncia generaciones de hasta 30 segundos y audio nativo según el modo/modelo. | Catalogado; no conectado |
| Clips desde texto | Runway API | API de tareas asíncronas para generar video desde prompts; la duración depende del modelo. | Catalogado; no conectado |
| Acceso a varios modelos | fal.ai | API hospedada con modelos de texto-a-video, imagen-a-video y referencias; duración/audio varían por endpoint. | Catalogado; no conectado |
| Narración | ElevenLabs API | Texto-a-voz con varios idiomas y estilos de voz. | Catalogado; no conectado |
| Montaje final | FFmpeg | Unir clips, voz, música, subtítulos y exportar MP4. | Ya existe dependencia FFmpeg WebAssembly para exportación básica; falta pipeline multipista completo |

## Cómo producir un video de aproximadamente 60 segundos

1. El usuario escribe el tema, idioma, duración, formato y estilo, y puede adjuntar referencias.
2. Un modelo de texto convierte el prompt en un guion y una lista de escenas con duración y descripción visual.
3. El backend envía cada escena al proveedor de video elegido. Las escenas se generan como clips separados porque los límites dependen del modelo; luego se ensamblan.
4. Se genera la narración completa con TTS y, si se desea, música y efectos.
5. El editor alinea los clips con la narración, crea subtítulos, añade transiciones y renderiza el archivo final MP4.
6. La interfaz muestra progreso por escena, errores recuperables, duración final y consumo estimado antes de iniciar.

## Arquitectura requerida antes de activar generación

- Backend Node/TypeScript con endpoints propios para crear y consultar trabajos.
- Claves API almacenadas únicamente como variables de entorno del servidor o secretos del hosting.
- Adaptadores separados por proveedor; no llamar APIs privadas directamente desde React.
- Cola o almacenamiento de estado para trabajos asíncronos y reintentos controlados.
- Almacenamiento temporal seguro para clips y referencias, con política de borrado.
- Límites de duración, tamaño de archivos, concurrencia y presupuesto por proyecto.
- Confirmación visible del costo estimado antes de enviar trabajos pagados.

## Transparencia y límites

- El catálogo de `src/AIProviders.jsx` es informativo. Añadir un proveedor al catálogo NO lo conecta.
- No se debe mostrar un botón "Generar" como funcional hasta que el backend real esté configurado y probado.
- Un video de 60 segundos suele requerir varias generaciones y un montaje; no se debe prometer que cualquier modelo lo produzca en una sola solicitud.
- Duración, resolución, audio nativo, referencias, disponibilidad y precio cambian según modelo y cuenta. Consultar siempre la documentación y precios vigentes del endpoint seleccionado.
- Los proveedores externos pueden requerir cuenta, créditos o pago. La aplicación no puede prometer generación ilimitada y gratuita.
- Respetar las edades mínimas, términos de uso y permisos de las cuentas. No solicitar al usuario que pegue claves secretas en el chat o en el frontend.

## Documentación oficial consultada

- Kling API: https://kling.ai/dev/api
- Kling API updates: https://kling.ai/document-api/updates/api
- Runway API: https://docs.dev.runwayml.com/api/
- fal video APIs: https://fal.ai/video
- ElevenLabs text-to-speech: https://elevenlabs.io/docs/overview/capabilities/text-to-speech


## Estilos 2D/3D, personajes y diálogos

Los requisitos detallados de estilos visuales, guiones con varios personajes, voces diferenciadas, sincronización labial, criterios de aceptación y fases de implementación están en [docs/ANIMATION_AND_DIALOGUE_SPEC.md](./ANIMATION_AND_DIALOGUE_SPEC.md). Esta especificación amplía el pipeline: cada escena debe contener acciones, encuadre, cámara, personajes y turnos de diálogo; el sistema debe generar clips animados reales y no sustituirlos por imágenes fijas con zoom.
