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
