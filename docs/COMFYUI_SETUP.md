# Generación local con ComfyUI

AI Shorts Studio puede enviar un workflow en formato API a una instalación local de ComfyUI, consultar el trabajo y mostrar enlaces a los archivos generados.

## Antes de empezar

- Instala ComfyUI por separado siguiendo su documentación oficial: https://docs.comfy.org/
- Inicia ComfyUI y confirma que abre en http://127.0.0.1:8188.
- Instala dentro de ComfyUI los modelos, nodos y dependencias que requiera tu workflow.
- No compartas workflows de fuentes desconocidas sin revisarlos: los nodos personalizados pueden ejecutar código en tu PC.

## Preparar un workflow

1. Abre ComfyUI y carga un workflow de imagen o video que ya funcione en tu instalación.
2. Activa el modo de desarrollador en la interfaz si hace falta mostrar la opción de exportación API.
3. Exporta/guarda el workflow en formato API (no el JSON de diseño normal del lienzo).
4. Abre el JSON en un editor de texto y localiza el nodo que contiene el prompt positivo.
5. Sustituye el texto positivo por el marcador exacto `{{PROMPT}}`. Conserva el resto de entradas y conexiones.
6. Guarda el archivo.

## Enviar desde AI Shorts Studio

1. Ejecuta `START-WINDOWS.bat` y abre el estudio.
2. En Centro de integraciones, confirma que ComfyUI aparece como detectado.
3. En Generador local con ComfyUI, escribe la descripción de la escena.
4. Importa el workflow API JSON.
5. Pulsa **Generar con ComfyUI**.
6. Pulsa **Comprobar resultado** hasta que el trabajo termine. Abre los archivos que devuelve ComfyUI.

## Qué hace y qué no hace

- El servidor sustituye `{{PROMPT}}` en el workflow, envía el grafo a `POST /prompt` y consulta `/history/{prompt_id}`.
- Los enlaces de salida apuntan al visor local de ComfyUI.
- Puedes usar workflows de imagen o video, siempre que sus nodos guarden resultados compatibles.
- AI Shorts Studio no instala modelos, nodos personalizados ni checkpoints.
- No incluye modelos universales ni garantiza que un workflow funcione en cualquier PC.
- La generación de video suele requerir mucha más memoria y potencia que una imagen. En equipos con memoria limitada, empieza con un workflow pequeño de imagen. No descargues modelos grandes sin comprobar primero sus requisitos.

## Diagnóstico

- ComfyUI no detectado: inicia ComfyUI y revisa que use el puerto local 8188.
- Workflow rechazado: confirma que exportaste el formato API y que el marcador está dentro del nodo de prompt positivo.
- Nodo desconocido o modelo ausente: instala la dependencia indicada por el workflow desde su fuente oficial.
- Trabajo lento: la velocidad depende del modelo, resolución, pasos, CPU/GPU y memoria disponible.


## Workflow de imagen de ejemplo

El repositorio incluye [un workflow API básico de texto a imagen](../public/workflows/comfyui-basic-image-api.json). Descárgalo desde el botón del generador y:
- Sustituye `REPLACE_WITH_INSTALLED_CHECKPOINT.safetensors` por el nombre exacto de un checkpoint que ya tengas instalado en ComfyUI.
- Mantén `{{PROMPT}}` en el nodo positivo.
- Importa el archivo en AI Shorts Studio.

Este ejemplo usa nodos estándar de ComfyUI. No incluye pesos de modelos. Está pensado para probar el envío y la recepción de imágenes; no es un workflow de video.


## Generar el storyboard completo

1. En el panel **Guiones y storyboard**, importa un workflow API de ComfyUI preparado para generar clips de video.
2. El campo de prompt positivo debe contener literalmente `{{PROMPT}}`.
3. Comprueba que el workflow genera una salida de video y que ComfyUI tiene instalados los modelos y nodos requeridos.
4. Pulsa **Generar clips de todas las escenas**. El estudio las procesa en orden y consulta el resultado de cada una.
5. Cuando haya salidas de tipo video, pulsa **Unir clips y descargar MP4**.

La unión requiere FFmpeg y FFprobe instalados y disponibles en PATH. Los clips se convierten a un formato común Full HD (vertical, horizontal o cuadrado), 30 fps. El proceso es local y los archivos temporales se eliminan al terminar. Antes de procesarlos, el servidor comprueba que cada archivo tenga una pista de video válida, duración de hasta 10 minutos y resolución de origen no superior a 8K (límite de 33.177.600 píxeles por fotograma), para reducir el riesgo de bloquear el equipo con archivos desproporcionados.


### Audio durante el ensamblado (v0.15)

El montaje final detecta las pistas de audio con `ffprobe`, conserva el audio de cada clip y lo normaliza a AAC estéreo de 48 kHz. Si un clip no incluye audio, se agrega silencio durante su duración para mantener la sincronización. Instala una distribución completa de FFmpeg que incluya tanto `ffmpeg` como `ffprobe`, ambos disponibles en PATH. Esto conserva el sonido incluido en los clips. Desde el storyboard también puedes escribir una narración opcional para mezclarla en el MP4 final; se genera con Piper, se mantiene la duración del video y se reduce el volumen del audio de los clips para priorizar la voz.


### Control automático de calidad del MP4 (v0.16)

Después de unir los clips, el servidor vuelve a analizar el archivo final con ffprobe. Comprueba que el MP4 tenga la resolución seleccionada (1080×1920 vertical o 1920×1080 horizontal), video H.264 a 30 fps, audio AAC estéreo a 48 kHz y duración válida. Si alguna condición falla, no entrega el archivo como terminado y muestra el motivo. Es una comprobación técnica del archivo, no una evaluación artística de la calidad de la animación.


### Resolución Full HD y 30 FPS (v0.17)

El montaje final usa por defecto Full HD: 1080×1920 para vertical (9:16), 1920×1080 para horizontal (16:9) y 1080×1080 para cuadrado (1:1). FFmpeg normaliza todos los clips a 30 FPS, H.264 y píxeles compatibles con reproducción común. Después, ffprobe comprueba la resolución y la frecuencia de cuadros del archivo exportado. Para obtener detalle real, el workflow/modelo de generación también debe producir material de calidad suficiente; ampliar un clip pequeño no recupera detalles que no existen.


### Narración integrada en el MP4 (v0.20)

En el panel del storyboard puedes escribir una narración de hasta 1.500 caracteres y elegir español o inglés. Al unir clips, el servidor genera el WAV con Piper usando el modelo del idioma seleccionado y lo mezcla con el audio de las escenas mediante FFmpeg. La pista original de los clips queda a volumen reducido; la voz se ajusta al tiempo total del video y no alarga el MP4. Si dejas el campo vacío, el montaje conserva el audio de los clips y agrega silencio donde falte.

Requisitos: Piper instalado, `PIPER_BIN` si el ejecutable no está en PATH, `PIPER_MODEL_ES_PATH` para español o `PIPER_MODEL_EN_PATH` para inglés, además de FFmpeg y FFprobe. Si el modelo no está configurado, el servidor muestra un error y no crea un montaje con voz falsa. La narración es una sola voz en off; el doblaje automático separado por personaje y sincronizado con labios todavía no está implementado.
