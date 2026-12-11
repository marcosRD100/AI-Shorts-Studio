# HyperFrames integrado en AI Shorts Studio

HyperFrames forma parte del proyecto como dependencia de desarrollo y tiene una composición de ejemplo real en `video-engine/hyperframes/index.html`.

## Requisitos

Node.js 22.19 o superior y FFmpeg disponible en PATH. HyperFrames también necesita un navegador headless; el comando de preparación lo descarga si hace falta.

## Preparación local

Desde la carpeta raíz:

```bash
npm install
npm run video:doctor
npm run video:browser
```

## Usar el motor

```bash
npm run video:preview
npm run video:check
npm run video:render
```

La previsualización abre HyperFrames Studio con la composición de ejemplo. El render genera `renders/ai-shorts-demo.mp4`. El comando usa un trabajador para reducir el uso de memoria; en equipos con 8 GB de RAM esto es importante.

## Skills para agentes

`npm run video:skills` instala las instrucciones oficiales de HyperFrames para agentes compatibles. OpenCode puede editar la composición y pedir al CLI que la revise y renderice. OpenCode es el agente; HyperFrames es el motor de composición y render.

## Arquitectura

- HyperFrames: composiciones HTML/CSS/JS, previsualización y exportación MP4.
- Three.js: escenas WebGL/3D dentro de composiciones compatibles.
- FFmpeg: codificación y procesamiento multimedia.
- ComfyUI, LTX y Wan: motores de generación IA independientes; requieren instalación o un proveedor/API configurado.

## Alcance actual

La composición incluida es una demostración animada funcional, no un generador de video por prompt ni una integración de modelos generativos. La aplicación React existente aún no envía automáticamente sus storyboards a HyperFrames: esta entrega instala el motor, añade un proyecto de composición y comandos reproducibles para abrir, comprobar y renderizarlo. El render todavía debe probarse en la computadora local, donde se validan Node, FFmpeg y el navegador.
