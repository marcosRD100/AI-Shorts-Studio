# Arquitectura técnica

## Capas
1. React/Vite: editor, storyboard, personajes y referencias.
2. Contrato de proyecto: JSON validado en backend con límites de entrada.
3. Orquestador: separa guion, imagen, video, voz, análisis y control de calidad.
4. Adaptadores: conectores aislados por proveedor; secretos solo en backend.
5. Cola de trabajos: cola en memoria para render local, un trabajo activo y hasta dos en espera; no persiste tras reiniciar.
6. Generación: ComfyUI/Wan/LTX u otro proveedor; requiere GPU o servicio configurado.
7. Composición: HyperFrames para HTML/CSS/JS y Three.js para escenas procedurales.
8. Postproducción: FFmpeg para montaje, audio, subtítulos y codificación.
9. Control de calidad: duración, resolución, audio, subtítulos e integridad.
10. Publicación: OAuth oficial, permisos mínimos y aprobación humana.

## Flujo objetivo
Idea → guion → biblia de personajes → storyboard → generación de clips/voz → revisión → montaje → control de calidad → exportación → aprobación → publicación.

## Estado real
- Activo: React/Vite, editor local, storyboard con guardado automático, personajes, referencias visuales, exportación JSON/TXT/SRT, previsualización de diálogos con las voces del navegador, Three.js/Canvas, FFmpeg WebAssembly y render HyperFrames por código.
- Diagnóstico local: endpoint de salud del render y detección de ComfyUI.
- Adaptador ComfyUI: importa workflows API, reemplaza el marcador {{PROMPT}}, envía trabajos a /prompt, consulta /history y muestra salidas locales.
- Catálogo/documentación: proveedores externos, OpenCode, OmniRoute, ComfyUI y modelos de voz/video.
- Pendiente: adaptadores generativos adicionales para proveedores de video/imagen, TTS exportable, lip-sync, cola persistente, QA automático y publicación social. ComfyUI ya puede ejecutar workflows que el usuario haya instalado y configurado.

## Restricciones de laptop
Mantener render ligero, evitar modelos grandes descargados por defecto, limitar workers y mostrar requisitos/costes antes de usar servicios externos.

## Seguridad
Validar JSON, escapar HTML, limitar tamaños y duraciones, mantener el servidor ligado a localhost, restringir CORS y no guardar claves API en frontend ni GitHub. Añadir autenticación y protección CSRF antes de exponer el backend a Internet.
