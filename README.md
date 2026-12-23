> **Estado real de esta rama:** el renderizador de storyboard tiene 11 presets de movimiento y 5 transiciones, además de un equipo de dieciséis agentes especializados. Los agentes pueden usar el proveedor principal configurado y recurrir a Gemini si se ha configurado una clave y el principal falla. También se admite Ollama local mediante API compatible con OpenAI, sin créditos de nube; los modelos locales consumen recursos del equipo. La generación de clips visuales con IA requiere instalar y configurar ComfyUI y sus modelos. La ejecución de CI y el render completo deben comprobarse antes de considerar esta rama lista.
>
> **Próximas piezas pendientes:** generador real con proveedor de video conectado, línea de tiempo multipista completa, transcripción automática del audio (ASR), voces separadas por personaje y lip-sync, backend remoto seguro si se quiere usar desde el teléfono, y pruebas visuales/audio de videos exportados. Los subtítulos del diálogo escrito ya se sincronizan con la duración real de cada clip.
>
# AI Shorts Studio

Editor de videos cortos de código abierto, diseñado para empezar a trabajar desde el navegador.

## Funciones de la primera versión

- Interfaz de edición en español.
- Importación local de videos.
- Vista previa y controles de recorte (inicio y final).
- Exportación del fragmento seleccionado a MP4 con FFmpeg WebAssembly.
- Reencuadre central real y exportación MP4 fija en máxima calidad Full HD 1080p (H.264 CRF 15, preset slow, audio AAC 320 kbps).
- Selector de formato de proyecto vertical (9:16) u horizontal (16:9).
- Procesamiento local en el navegador: los videos no se suben a un servidor de este proyecto.

 > Nota: el reencuadre usa el centro de la imagen; todavía no detecta automáticamente rostros ni sigue sujetos en movimiento. La exportación 1080p no inventa detalle que no exista en el video original y puede consumir más memoria.

## Ejecutar en Windows

1. Instala Node.js LTS desde https://nodejs.org/.
2. Descarga este repositorio desde GitHub o clónalo.
3. Abre PowerShell dentro de la carpeta del proyecto.
4. Ejecuta:

```bash
npm install
npm run dev
```

5. Abre la dirección local que Vite muestra en la terminal.
6. Para revisar si el equipo tiene los componentes de video necesarios, ejecuta `npm run doctor` en otra terminal.
7. Con `npm run dev:full`, se inician la interfaz y el servidor local; el diagnóstico también queda disponible en `http://127.0.0.1:4174/api/diagnostics`.

Para compilar una versión de producción:

```bash
npm run build
npm run preview
```

## Herramientas

- **React + Vite** para la interfaz.
- **FFmpeg WebAssembly** para exportar recortes de video en el navegador.
- **OpenCode** es una herramienta externa opcional para desarrollo, no una función de edición o generación de video: https://opencode.ai/
- **OmniRoute** está documentado como posible pasarela opcional para modelos de IA; todavía no está conectado a la aplicación: https://github.com/cheaper-inference/OmniRoute

## Estado

- [x] Base de aplicación React/Vite.
- [x] Importación y vista previa de video.
- [x] Recorte de un clip.
- [x] Exportación MP4 en navegador.
- [x] Reencuadre central real a 9:16 y 16:9 en exportación MP4.
- [ ] Reencuadre inteligente con seguimiento de rostros y sujetos.
- [ ] Línea de tiempo multipista.
- [x] Subtítulos temporizados del diálogo escrito y exportación SRT/MP4.
- [ ] Transcripción automática del audio (ASR) y subtítulos para voz que no esté en el guion.
- [ ] Conectores opcionales de IA.
- [ ] Generación de video mediante un proveedor compatible.

## Privacidad y costos

La aplicación no contiene claves API ni requiere una suscripción para las funciones locales incluidas. Los proveedores externos de IA pueden tener límites, requerir cuentas o cobrar por uso. Nunca pongas claves privadas en archivos del frontend ni las publiques en GitHub.

Consulta [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) para conocer las integraciones previstas.


## Editor animado (v0.2)

- Títulos superpuestos con animación de aparición o deslizamiento.
- Texto secundario configurable, color y tamaño del título.
- Vista previa de las capas de texto en la línea de tiempo.
- Exportación de la composición como WebM mediante Canvas y MediaRecorder (incluye audio cuando el navegador permite capturarlo).
- Exportación MP4 del recorte original mediante FFmpeg WebAssembly, sin títulos. La exportación MP4 usa siempre 1080p con codificación lenta de alta calidad; puede tardar más y no inventa detalle de una fuente de baja resolución.

**Limitaciones actuales:** todavía no genera escenas animadas desde un prompt de texto, no crea imágenes o personajes con IA, no dispone de subtítulos automáticos ni de varias pistas de video. El render WebM requiere un navegador compatible y el formato vertical/horizontal adapta el encuadre recortando al centro. OpenCode y OmniRoute siguen documentados como integraciones futuras, no como funciones activas.


## Controles creativos (v0.3)

- Cinco estilos de entrada para títulos: desvanecer, deslizar, zoom, rebote y máquina de escribir.
- Posición del título configurable: arriba, centro o abajo.
- Contorno del texto opcional para mejorar la lectura sobre fondos claros.
- Los efectos seleccionados se incluyen en el render WebM; el MP4 básico exporta el recorte sin capas de texto y aplica el formato seleccionado con reencuadre central.

La vista previa muestra el estilo general del efecto; la exportación renderiza la animación cuadro a cuadro. La opción máquina de escribir revela el título durante los primeros segundos.


## Centro de integraciones IA (v0.4)

La aplicación incorpora un catálogo organizado de servicios y modelos para:
- Generación de video e imagen a video: Veo, Runway, Kling, Luma, Pika, Hailuo, Firefly y otros.
- Imágenes y personajes: FLUX, Stability AI, Midjourney, Ideogram, Leonardo, Recraft, Replicate y Hugging Face.
- Voz y transcripción: ElevenLabs, Cartesia, PlayHT, Deepgram, AssemblyAI y Whisper.
- Música y efectos: Suno, Udio, Stable Audio y Mubert.
- Guiones y modelos de texto: OpenAI, Claude, Gemini, Mistral, Groq, Cohere, DeepSeek y OpenRouter.
- Infraestructura: OmniRoute, fal.ai, Together AI, Fireworks AI y Cloudflare Workers AI. OpenCode es una herramienta de desarrollo, no un generador de videos.

**Importante:** el catálogo contiene enlaces oficiales; no significa que esas APIs ya estén conectadas. Para ejecutar generaciones desde el editor hace falta implementar adaptadores por proveedor y un backend seguro que guarde las claves API. Los servicios pueden tener límites, requisitos de edad/cuenta, listas de espera o costos.


## Creador de videos animados desde imágenes (v0.5)

El editor incluye un módulo local para crear videos animados a partir de hasta 20 imágenes:
- Movimiento Ken Burns (zoom cinematográfico), paneo lateral, zoom suave o imagen fija.
- Transiciones de fundido cruzado, deslizamiento o corte.
- Título y subtítulo superpuestos.
- Duración configurable de 2 a 8 segundos por imagen.
- Formatos vertical 9:16 y horizontal 16:9.
- Exportación WebM a 30 FPS con Canvas y MediaRecorder, sin enviar imágenes a un servidor.

Este módulo crea una secuencia animada real desde imágenes. No es generación de escenas nuevas por IA. La generación IA de video desde texto o imagen requiere un proveedor externo y credenciales seguras; por ejemplo, Google documenta generación de video Veo en su plataforma Gemini y Runway documenta tareas de generación asíncronas. Esos servicios pueden tener costos y límites, y no están conectados automáticamente por este módulo.


## Audio para videos animados (v0.6)

El creador de videos desde imágenes permite añadir una pista de música local:
- Importa un archivo de audio compatible con el navegador.
- Ajusta el volumen de la música antes de exportar.
- La pista se mezcla en el video WebM y se repite si el audio es más corto que el montaje.
- El audio se procesa localmente en el navegador y no se envía a un servidor.

La exportación de esta función sigue siendo WebM. Para generación real de video por IA desde texto o imagen todavía hace falta configurar un proveedor externo, un backend seguro y credenciales; el catálogo de proveedores no equivale a conexiones activas.


## Ruta de generación real de video con IA

Se identificaron proveedores con APIs para generar clips animados y voces, y se documentó el flujo de producción para videos de aproximadamente un minuto en [docs/VIDEO_AI_PIPELINE.md](docs/VIDEO_AI_PIPELINE.md).

**Estado honesto:** esta versión todavía no genera videos desde prompts. El centro de IA muestra proveedores y capacidades, pero no ejecuta sus APIs. La siguiente fase técnica es implementar el backend seguro, los adaptadores, la cola de trabajos y el montaje automático de clips + narración + música + subtítulos. La generación puede tener costos por clip y no se garantiza un uso gratuito o ilimitado.


## Animación 2D/3D y diálogos (especificación)

El objetivo de producto incluye estilos 2D y 3D, personajes consistentes, guiones editables, conversaciones entre varios personajes, voces diferenciadas, subtítulos sincronizados y sincronización labial cuando el proveedor lo soporte. Consulta [docs/ANIMATION_AND_DIALOGUE_SPEC.md](docs/ANIMATION_AND_DIALOGUE_SPEC.md) para los requisitos, arquitectura y fases de implementación.

**Estado:** estos requisitos están documentados, pero todavía no son funciones activas. La generación real necesita backend, adaptadores de proveedores y pruebas de extremo a extremo.


## Equipo de 12 agentes especializados

El flujo secuencial coordina investigación de tendencias (sin fingir navegación), verificación de hechos, guion y gancho, retención, storyboard, planificación de recursos visuales, continuidad, dirección de animación, diseño de sonido, subtítulos, revisión de originalidad/derechos y control final de calidad. Cada agente recibe el trabajo anterior y entrega recomendaciones concretas. La verificación no sustituye fuentes externas: marca afirmaciones pendientes cuando no hay navegación o evidencia. El número de agentes aumenta la especialización, pero también consume más llamadas y tokens del proveedor configurado.

## Mejoras de calidad y producción

Se añadieron guías técnicas para elevar la calidad de los videos:
- [Guía de calidad audiovisual](docs/VIDEO_QUALITY_PLAYBOOK.md): guion natural, storyboard, continuidad visual, actuación, diálogos, mezcla de audio, subtítulos, exportación y controles de calidad.
- [Contrato de adaptadores de proveedores](docs/PROVIDER_ADAPTER_CONTRACT.md): arquitectura segura para conectar modelos de video y voz, capacidades por modelo, trabajos asíncronos, control de costes y manejo de errores.
- [Plantillas de prompts de animación](docs/ANIMATION_PROMPT_TEMPLATES.md): prompts para escenas 2D/3D, diálogos y continuidad entre clips.

Estas guías amplían el alcance y sirven como especificación de implementación. No activan por sí solas la generación real ni sustituyen la integración y las pruebas de los proveedores.


## Laboratorio de programación con IA

La sección **Programa el estudio con IA** reúne enlaces oficiales a Claude Code, OpenCode, OpenAI Codex, Gemini CLI, Cursor, Windsurf, Cline, Roo Code, Continue y Aider. Incluye filtros y un prompt inicial copiable para pedir a un agente que trabaje en este repositorio.

**Importante:** son herramientas externas de desarrollo. Esta sección no las ejecuta ni las conecta automáticamente. Cada una tiene sus propios requisitos, límites y posibles costos.


## Constructor de guiones y storyboard

La sección **Guiones y storyboard inteligente** permite crear un proyecto, elegir estilo 2D/3D, formato, idioma y tono; añadir escenas; definir escenario, acciones, cámara, personaje y diálogo; calcular duración aproximada; copiar un prompt completo y descargar el storyboard como JSON. Todo se prepara localmente en el navegador.

**Límite actual:** prepara el material creativo, pero no llama a modelos de video ni genera voces. Las integraciones reales siguen siendo una fase aparte.


## Referencia visual de video

El storyboard permite cargar un video de referencia local (hasta 150 MB), previsualizarlo y extraer tres fotogramas representativos (inicio, mitad y final) como JPG. Los fotogramas pueden descargarse para adjuntarlos a un generador compatible y el prompt indica que deben guiar el estilo, la composición y el movimiento. Por privacidad, el video y los fotogramas no se suben a ningún servidor ni se incrustan en el JSON; el proyecto guarda solamente los metadatos del archivo.

**Límite importante:** esta función prepara referencias; no analiza automáticamente el contenido con un modelo ni envía los fotogramas a un motor de generación. La generación de video sigue pendiente de un backend/proveedor real. La guía oficial de ComfyUI documenta un flujo Wan 2.2 5B de texto e imagen a video, pero requiere descargar los modelos y disponer de hardware compatible: https://docs.comfy.org/tutorials/video/wan/wan2_2


## Productora autónoma y videos diarios

Se añadió una pantalla de planificación para definir una meta de 1, 2 o 3 videos diarios, horarios, redes sociales y aprobación antes de publicar. Incluye un ejemplo de corto animado sobre un taxi con premisa, dirección visual, cinco escenas y diálogos editables. Consulta [docs/AUTOPILOT_AND_SCHEDULED_PUBLISHING.md](docs/AUTOPILOT_AND_SCHEDULED_PUBLISHING.md).

**Estado honesto:** esta entrega incorpora la interfaz de planificación y el ejemplo de guion, pero no ejecuta todavía generación autónoma ni publicación programada. Para que los trabajos continúen con la página cerrada se necesita un backend persistente, una cola/scheduler, adaptadores reales de generación y OAuth oficial para cada red. La opción de aprobación se muestra como preferencia; no autoriza por sí sola a publicar. No hay garantía de generación gratuita ilimitada ni de dos publicaciones diarias hasta integrar y probar proveedores y permisos.


## Escenas procedurales 2D/3D: taxi nocturno

El generador por código incluye ahora una escena seleccionable de taxi amarillo nocturno:
- Modelo de taxi 3D construido con geometría, cristales, luces, ruedas y rótulo TAXI.
- Movimiento del vehículo y giro de ruedas durante el render.
- Versión 2D dibujada en Canvas con movimiento lateral.
- Campo editable de diálogo/subtítulo que se integra visualmente en el render.
- Se conserva la escena alternativa de ciudad con personaje caminando.
- Exportación local WebM a 30 FPS en vertical u horizontal.

**Alcance:** es una animación procedural creada por código, no un modelo 3D generado por IA ni una película completa. Todavía no incluye pasajeros con actuación facial, diálogos hablados, voces, lip-sync ni generación de escenas desde texto. El objetivo es que esta escena sirva como base para conectar más adelante un motor de video IA real.


## Motor de producción HyperFrames (v0.8)

Se añade HyperFrames como dependencia de desarrollo y comandos npm para previsualizar, validar y renderizar composiciones HTML a MP4, además de instalar sus skills para agentes como OpenCode. Esta integración es una herramienta local de producción; no significa que el renderizado ya esté conectado a un servicio web público ni que los modelos generativos estén instalados. Consulta [docs/HYPERFRAMES_INTEGRATION.md](docs/HYPERFRAMES_INTEGRATION.md) para requisitos, comandos y límites.


## HyperFrames integrado (v0.8.1)

HyperFrames está instalado como dependencia de desarrollo y se incluye una composición HTML animada de demostración en `video-engine/hyperframes/index.html`.

Comandos desde la raíz del proyecto:

- `npm run video:doctor`: revisa los requisitos locales.
- `npm run video:browser`: prepara el navegador headless.
- `npm run video:preview`: abre HyperFrames Studio con la composición de ejemplo.
- `npm run video:check`: comprueba la composición.
- `npm run video:render`: exporta `renders/ai-shorts-demo.mp4`.
- `npm run video:skills`: instala las instrucciones de HyperFrames para agentes compatibles.

Requiere Node.js 22.19 o superior y FFmpeg. La integración actual incluye el motor y una composición de prueba; no conecta todavía automáticamente los prompts/storyboards del editor React ni instala modelos generativos como ComfyUI, LTX o Wan. Consulta [docs/HYPERFRAMES_INTEGRATION.md](docs/HYPERFRAMES_INTEGRATION.md).


## Renderizador local conectado al storyboard (v0.9)

El botón **Renderizar MP4 con HyperFrames** del constructor de storyboard envía el proyecto al servidor local de este repositorio. El servidor construye una composición HTML/CSS a partir de las escenas, los textos, los diálogos y sus duraciones, y solicita a HyperFrames que la renderice a MP4.

### Arranque en Windows

1. Instala Node.js 22.19 o superior y FFmpeg.
2. En la carpeta del proyecto ejecuta `npm install`.
3. En una terminal ejecuta `npm run server`.
4. En otra terminal ejecuta `npm run dev`.
5. Abre la dirección local de Vite y pulsa **Renderizar MP4 con HyperFrames** en el storyboard.

También puedes iniciar ambos procesos con `npm run dev:full`.

El servidor escucha solo en `127.0.0.1:4174), limita el proyecto a 30 escenas y 180 segundos, escapa el texto para evitar inyección HTML y elimina el MP4 temporal después de enviarlo al navegador. Si falla, ejecuta `npm run video:doctor` y revisa que FFmpeg y el navegador de HyperFrames estén preparados.

**Límite importante:** este es un render real por código de una composición animada basada en el storyboard. No es un modelo generativo: no inventa imágenes, personajes 3D, voces, actuación facial ni escenas cinematográficas a partir del prompt. La generación de video IA y la conexión real de Claude/ChatGPT/OmniRoute siguen pendientes de proveedores y credenciales configuradas en un backend seguro.


## Arquitectura y herramientas investigadas (v0.10)

Se añade validación del storyboard en el backend y pruebas automatizadas para entradas válidas, escenas inválidas y límites de duración. Ejecuta npm test. La arquitectura está en docs/ARCHITECTURE.md y el catálogo GitHub en docs/GITHUB_TOOLKIT.md. Las referencias no implican que los modelos externos estén instalados o conectados.


## Ejecución preparada para Windows (v0.11)

- Requisito: Node.js 22.19 o superior.
- Ejecuta `START-WINDOWS.bat` para comprobar Node.js, instalar/actualizar dependencias y abrir la interfaz junto al servidor local.
- Ejecuta `CHECK-WINDOWS.bat` para lanzar pruebas y compilar.
- El render usa una cola ligera con un trabajo activo y hasta dos en espera.
- El endpoint `/api/providers/comfyui/status` detecta una instalación local opcional de ComfyUI en `127.0.0.1:8188`. No descarga modelos ni inicia ComfyUI automáticamente.
- En una laptop con 8 GB de RAM, la generación local de video con modelos grandes no está recomendada; HyperFrames y el editor local son las rutas de ejecución más ligeras.


## Mejoras de producción local (v0.12)

- Comprobación desde el centro de integraciones del servidor local y detección opcional de ComfyUI.
- La comprobación distingue entre que ComfyUI esté respondiendo y que existan workflows/modelos listos: detectar el servicio no equivale a generar video.
- Previsualización gratuita de los diálogos usando las voces instaladas en el navegador/Windows. Es una escucha de referencia; no crea un archivo de voz ni se mezcla automáticamente en el MP4.
- Limpieza más segura de carpetas temporales cuando falla un render HyperFrames.
- Cola de render local limitada a un trabajo activo y dos en espera; se reinicia al cerrar el servidor.

## Estado honesto de generación IA

El render HyperFrames produce una composición animada a partir de textos y escenas del storyboard; no es un modelo generativo. ComfyUI ya tiene un adaptador local para enviar workflows API y consultar sus salidas, pero requiere instalar ComfyUI, modelos y nodos compatibles por separado. No se incluyen modelos ni se promete generación de video rápida en equipos con poca memoria. Las conexiones a servicios externos siguen requiriendo adaptadores y credenciales seguras.


## Generación local con ComfyUI (v0.13)

El centro de integraciones ahora incluye un adaptador real para workflows locales de ComfyUI:
- Importa un workflow exportado en formato API.
- Escribe `{{PROMPT}}` en el nodo de prompt positivo para que AI Shorts Studio lo sustituya.
- Envía el workflow a la cola de ComfyUI y consulta su estado.
- Muestra enlaces a los archivos de imagen, video, GIF o audio devueltos.

La aplicación no instala modelos ni nodos personalizados. Consulta [la guía de ComfyUI](docs/COMFYUI_SETUP.md). La generación depende de los recursos y modelos instalados localmente; no se promete generación de video rápida en equipos con poca memoria.


## Generar clips por escena y unirlos (v0.14)

El panel de storyboard ahora puede importar un workflow API de video de ComfyUI, enviar cada escena en orden, consultar automáticamente el estado de cada trabajo y mostrar los resultados. Cuando el workflow devuelve clips de video compatibles, el usuario puede unirlos en un MP4 vertical u horizontal usando FFmpeg instalado en el equipo.

- El workflow debe incluir el marcador `{{PROMPT}}` en el prompt positivo.
- ComfyUI, modelos de video y nodos personalizados se instalan por separado.
- La unión usa el ejecutable `ffmpeg` disponible en PATH y reescala los clips a 1080×1920 o 1920×1080 a 30 fps.
- La primera versión de ensamblado conserva el video pero omite el audio. La mezcla de voces, música y efectos queda pendiente.
- El workflow de ejemplo incluido genera imágenes, no video.


### Audio durante el ensamblado (v0.15)

El montaje final detecta las pistas de audio con `ffprobe`, conserva el audio de cada clip y lo normaliza a AAC estéreo de 48 kHz. Si un clip no incluye audio, se agrega silencio durante su duración para mantener la sincronización. Instala una distribución completa de FFmpeg que incluya tanto `ffmpeg` como `ffprobe`, ambos disponibles en PATH. Esto conserva el sonido incluido en los clips, pero todavía no crea narración, doblaje, música ni mezcla independiente.


## Control técnico de calidad del montaje (v0.16)

El ensamblado con ComfyUI ahora inspecciona el MP4 final mediante ffprobe antes de descargarlo. Verifica resolución vertical/horizontal, H.264, 30 FPS, audio AAC estéreo a 48 kHz y duración válida. Si no cumple, informa el problema en lugar de presentar el archivo como finalizado. Esta validación comprueba especificaciones técnicas; no juzga la calidad artística ni reemplaza una revisión visual.


## Exportación Full HD 1080p a 30 FPS (v0.17)

El montaje final normaliza el formato elegido a 1080×1920 vertical (9:16), 1920×1080 horizontal (16:9) o 1080×1080 cuadrado (1:1), a 30 FPS, H.264 y audio AAC estéreo de 48 kHz. El archivo se verifica antes de entregarse. La resolución de exportación no añade detalle real a clips generados o importados con baja resolución.


## Voces locales con Piper (v0.18)

El centro de integraciones incluye un adaptador opcional de texto a voz con Piper:
- Convierte hasta 1500 caracteres por solicitud en un archivo WAV.
- El texto se envía al proceso local Piper, no a un proveedor externo.
- El servidor valida el archivo WAV, limita el tamaño y elimina los temporales.
- No se descarga ningún modelo automáticamente. Debes instalar Piper y configurar `PIPER_BIN`, `PIPER_MODEL_ES_PATH` para español y/o `PIPER_MODEL_EN_PATH` para inglés. Cada idioma necesita su propio modelo ONNX.
- El WAV se descarga por separado; la mezcla automática de narración con el MP4 final queda pendiente.

Consulta [docs/PIPER_VOICE_SETUP.md](docs/PIPER_VOICE_SETUP.md). Puedes seleccionar español o inglés; la disponibilidad y calidad dependen de los modelos que instales.


### Voces bilingües (v0.19)
El generador Piper permite elegir Español o English y utiliza modelos ONNX separados mediante `PIPER_MODEL_ES_PATH` y `PIPER_MODEL_EN_PATH`. La comprobación informa qué idiomas están configurados. Consulta [docs/PIPER_VOICE_SETUP.md](docs/PIPER_VOICE_SETUP.md).


### Narración integrada en video (v0.20.0)

El montaje del storyboard permite añadir una voz en off en español o inglés con Piper. El servidor genera la narración localmente y la mezcla con el audio original de los clips durante la exportación MP4. Requiere Piper y el modelo de voz del idioma seleccionado; consulta [la guía de Piper](docs/PIPER_VOICE_SETUP.md) y [la guía de ComfyUI](docs/COMFYUI_SETUP.md). La función no equivale todavía a doblaje por personaje ni sincronización labial.


## Diagnóstico local (v0.20.1)

Ejecuta `npm run doctor` desde PowerShell para revisar Node.js, FFmpeg, FFprobe, Piper, modelos de voz, ComfyUI y memoria RAM. El diagnóstico no instala nada ni descarga modelos; solo comprueba lo que ya tienes configurado. FFmpeg y FFprobe son necesarios para ensamblar los clips de ComfyUI; Piper y ComfyUI son opcionales.


## Aplicación web pública (v0.21.0)

El repositorio incluye un flujo de GitHub Actions para publicar la interfaz en GitHub Pages. Consulta [docs/PUBLIC_WEB_DEPLOYMENT.md](docs/PUBLIC_WEB_DEPLOYMENT.md) y configura **Settings → Pages → Source: GitHub Actions** una sola vez.

La web pública ofrece la interfaz y las funciones que se ejecutan dentro del navegador. GitHub Pages no ejecuta el servidor Express, ComfyUI, Piper, FFmpeg ni HyperFrames; esas funciones necesitan un backend separado. La versión pública bloquea las llamadas al servidor local y muestra esta limitación en pantalla. Por tanto, publicar la interfaz no significa que la generación IA remota ya esté desplegada.


## Instalación como aplicación web

La interfaz incluye manifiesto PWA, icono y caché ligera del shell para abrir la aplicación instalada y recuperar la interfaz básica sin conexión después de una primera visita. Los archivos de video del usuario y las llamadas al backend no se guardan en esa caché. La edición, los modelos IA y la generación de video no se vuelven offline por instalar la PWA.


## Skill reutilizable: productor y estratega de YouTube

Se añadió una Skill de trabajo persistente en `.agents/skills/youtube-growth-producer/SKILL.md` y la especificación operativa en [docs/AUTONOMOUS_CREATOR_WORKFLOW.md](docs/AUTONOMOUS_CREATOR_WORKFLOW.md). Cubre estrategia del canal, nicho, competencia, ideas, guiones, ganchos, miniaturas, descubrimiento de YouTube, producción, monetización, estadísticas y mejora continua. Instruye al agente a aplicar el flujo automáticamente y reutilizar el contexto del canal sin pedir que el usuario repita las instrucciones.

El flujo también contempla investigación proactiva de tendencias públicas: temas, formatos, voces (rasgos de narración), animación, historias y señales de audiencia en YouTube, TikTok, Instagram y fuentes públicas. Las tendencias deben incluir fecha, fuente y evidencia; no se inventan métricas ni se clonan voces. La Skill es una guía de operación reutilizable: **no conecta por sí sola redes sociales, cuentas privadas, APIs, analíticas ni motores de generación**. Esas funciones requieren integraciones oficiales, permisos y pruebas reales. La publicación siempre queda pendiente de aprobación explícita.


## Video production toolchain
The agent's tool-selection matrix is documented in [docs/VIDEO_TOOLCHAIN.md](docs/VIDEO_TOOLCHAIN.md). It covers Remotion, HyperFrames, video-use, ffmpeg-skill, Manim, Agent Video Toolkit (renamed from Claude Code Video Toolkit), and optional OpusClip integration. These are documented choices, not all pre-installed dependencies. Paid APIs, cloud GPU use, account connections, and third-party media transcription require explicit approval.


### Remotion support
The video toolchain now documents Remotion's official agent skills, CLI and optional Claude Code plugin, including the safe bootstrap process for a separate new project and the integration path for this existing repository. See [VIDEO_TOOLCHAIN.md](docs/VIDEO_TOOLCHAIN.md). Documentation does not mean Remotion has been installed or end-to-end tested in this repo.


## Subtítulos sincronizados en el MP4 (v0.21.1)

El ensamblado de clips de ComfyUI ahora genera subtítulos temporizados a partir de los diálogos de cada escena y los quema dentro de la imagen del MP4 final mediante el filtro de subtítulos de FFmpeg. La opción está activada por defecto y puede desactivarse antes de unir los clips. También se mantiene el botón para exportar un archivo SRT separado.

- Los subtítulos se dividen por frases y se distribuyen según la duración real de cada escena; también se incluyen los textos de narración aparte, repartidos entre los clips.
- Se incluye el nombre del personaje/narrador antes de su diálogo.
- El MP4 conserva la salida Full HD elegida, 30 FPS, H.264 y audio AAC estéreo a 48 kHz.
- Los tiempos se ajustan a la duración real medida por `ffprobe` de cada clip; dentro de cada escena se reparten según la longitud de las frases del guion.
- Esto no es reconocimiento automático de voz (ASR): todavía no transcribe palabras pronunciadas que no estén escritas en el storyboard.
- Requiere FFmpeg compilado con el filtro `subtitles`/libass disponible.

Verificación automática: GitHub Actions completó correctamente las pruebas y la compilación para el commit `7816ced`. La exportación real requiere una instalación de ComfyUI con clips, FFmpeg con el filtro `subtitles`/libass y Piper si se activa narración; todavía falta inspeccionar un MP4 real generado en un equipo configurado.


## Verificación y publicación

- La última ejecución CI completó las pruebas y la compilación correctamente.
- El flujo de GitHub Pages completó correctamente el despliegue del commit `65590b06`. Si la página no aparece al abrirla, revisa Settings → Pages y la URL de publicación que muestra GitHub.
- GitHub Pages publica solo el frontend estático; el backend de IA, ComfyUI y FFmpeg siguen necesitando un servidor aparte. La publicación web, por sí sola, no habilita la generación de videos.


## Agentes, animaciones y proveedores de modelos

El flujo de producción incluye dieciséis roles secuenciales: investigación de tendencias (sin navegación web automática), verificación de hechos, guion, retención, ingeniería de prompts visuales, storyboard, recursos visuales, continuidad, miniaturas, dirección de animación, sonido, subtítulos, accesibilidad, optimización para Shorts, originalidad/derechos y revisión de calidad. Cada agente recibe el contexto anterior; esto mejora la especialización pero consume más llamadas y tokens del proveedor configurado. El agente creador de videos genera el storyboard y lo envía al renderizador local.

El renderizador de storyboard acepta estas animaciones: fade, zoom-in, zoom-out, slide-left, slide-right, slide-up, bounce, rotate, glitch, ken-burns y parallax. También acepta transiciones fade, cut, wipe-left, wipe-right y zoom. Parallax es un efecto de profundidad 2.5D simulado en una composición de capas; no es una escena 3D generada por un modelo.

### Cómo obtener capacidad de IA sin pagar por cada llamada

- **Ollama local:** ejecuta modelos en tu propio PC sin créditos API. En equipos con 8 GB de RAM conviene un modelo pequeño cuantizado; será más lento y tendrá menos capacidad que los modelos grandes.
- **Gemini API:** el nivel gratuito de Google AI Studio puede servir como proveedor de respaldo, sujeto a límites de cuota y disponibilidad del modelo.
- **OmniRoute / OpenRouter:** pueden enrutar modelos compatibles; la disponibilidad gratuita y los costos dependen de cada modelo y proveedor.

La aplicación no puede fabricar ni transferir tokens de API. No hay bypass de cuotas ni uso ilimitado garantizado. Las claves permanecen en el archivo `.env` local del servidor y nunca deben ponerse en el frontend ni subirse a GitHub. Para empezar con Ollama: instala Ollama, descarga un modelo pequeño como `qwen2.5:1.5b`, configura `MODEL_ROUTER_PROVIDER=ollama` y ejecuta el servidor local.
