# Herramientas GitHub investigadas

| Proyecto | Función | Decisión |
|---|---|---|
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Composición HTML/CSS/JS y render | Ya añadido |
| [ComfyUI](https://github.com/comfyanonymous/ComfyUI) | Workflows de generación de imagen/video | Motor opcional; no descargar modelos pesados automáticamente |
| [Remotion](https://github.com/remotion-dev/remotion) | Video programático con React | Alternativa futura; revisar licencia antes de integrar |
| [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Montaje, audio y codificación | Ya utilizado en el pipeline |
| [OpenMontage](https://github.com/slm/openmontage) | Referencia de pipelines, skills y agentes | Estudiar arquitectura, no copiar el proyecto entero |
| [Zod](https://github.com/colinhacks/zod) | Validación JS/TS | Evaluado; se usa validación nativa ligera |
| [awesome_ai_video_creation](https://github.com/ZanePoe/awesome_ai_video_creation) | Catálogo de proyectos de video IA | Referencia |
| [awesome-video-toolkit](https://github.com/romanticamaj/awesome-video-toolkit) | Herramientas por etapa de producción | Referencia |

## Criterios
Revisar mantenimiento, licencia, requisitos de GPU/RAM, dependencias y seguridad. Separar agentes de desarrollo (OpenCode/Codex), generadores (ComfyUI/Wan/LTX) y renderizadores (HyperFrames/FFmpeg/Remotion). No declarar conectada una herramienta hasta probarla de extremo a extremo.
