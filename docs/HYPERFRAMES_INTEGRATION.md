# Integración de HyperFrames

HyperFrames se incorpora como herramienta de producción local para convertir composiciones HTML/CSS/JavaScript en videos. Complementa el editor React y el motor Three.js existente; no los reemplaza.

## Requisitos

- Node.js 22.19 o superior.
- FFmpeg instalado y disponible en PATH.
- Dependencias del proyecto instaladas con `npm install`.
- Espacio en disco para Chromium y los archivos renderizados.

En Windows, instala FFmpeg desde su sitio oficial y comprueba `ffmpeg -version`. Después ejecuta `npm install` en la raíz del proyecto.

## Comandos

- `npm run video:preview`: abre el estudio de previsualización HyperFrames.
- `npm run video:check`: valida la composición HyperFrames del directorio actual.
- `npm run video:render`: renderiza la composición actual a `renders/video.mp4`.
- `npm run video:skills`: instala o actualiza las skills oficiales de HyperFrames para agentes compatibles.

Para crear un proyecto HyperFrames independiente: `npx hyperframes init mi-video`, entra en esa carpeta y usa `npx hyperframes preview` o `npx hyperframes render`.

## Uso con OpenCode

OpenCode puede actuar como agente de programación y autor de composiciones. Desde la raíz del proyecto, ejecuta `npm run video:skills` para instalar las instrucciones de trabajo de HyperFrames. Luego pídele que cree o edite una composición, revise los fotogramas y ejecute el render. OpenCode no es el motor de renderizado: HyperFrames y FFmpeg hacen esa parte.

## Arquitectura prevista

- HyperFrames: composiciones HTML animadas, timeline, previsualización y render MP4.
- Three.js: escenas 3D interactivas/procedurales y contenido WebGL.
- FFmpeg: conversión, montaje y procesamiento de audio/video.
- ComfyUI y modelos como LTX/Wan: generación IA opcional, ejecutada aparte o mediante un proveedor remoto compatible.

## Límites importantes

Esta integración añade la herramienta CLI al entorno de desarrollo. No instala automáticamente Chromium, FFmpeg, ComfyUI ni los pesos de modelos de IA; tampoco crea un servidor de renderizado público ni conecta APIs de generación. La renderización HyperFrames se ejecuta en un entorno Node local o en infraestructura preparada para ello, no dentro del navegador estático de la aplicación. Los modelos grandes requieren hardware potente o un proveedor remoto y pueden tener cuotas/costos.

HyperFrames requiere Node.js >=22.19 y FFmpeg. Consulta la documentación oficial antes de actualizar: https://hyperframes.heygen.com/ y https://github.com/heygen-com/hyperframes.
