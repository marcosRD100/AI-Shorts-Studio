# Ejecutar AI Shorts Studio en Windows

## Requisitos
- Windows 10/11 de 64 bits.
- Node.js 22.19 o superior.
- Conexión a Internet durante la primera instalación de paquetes.
- Espacio libre para dependencias y archivos temporales.

## Inicio sencillo
1. Descarga el repositorio como ZIP desde GitHub y extrae la carpeta.
2. Instala Node.js 22.19 o superior.
3. Haz doble clic en START-WINDOWS.bat.
4. Abre la dirección local que Vite muestre en la terminal (normalmente http://localhost:5173).
5. Mantén la ventana de terminal abierta mientras uses el estudio.

## Comprobar instalación
Haz doble clic en CHECK-WINDOWS.bat. Ejecuta las pruebas y el build de producción.

## Render HyperFrames
El render MP4 usa HyperFrames y necesita su navegador de render y FFmpeg disponible según la instalación de HyperFrames. Desde PowerShell en la carpeta del proyecto:
```powershell
npm run video:doctor
npm run video:browser
```

## ComfyUI opcional
El servidor comprueba si ComfyUI responde en http://127.0.0.1:8188. No se descarga ni instala automáticamente porque los modelos pueden ocupar muchos GB y necesitar GPU dedicada. El resto del estudio funciona aunque ComfyUI no esté instalado.

## Problemas
- Si la terminal indica que Node no existe, instala Node.js y vuelve a abrir la terminal.
- Si Windows bloquea el .bat, abre la carpeta extraída y ejecútalo desde el Explorador.
- Si el puerto está ocupado, cierra la instancia anterior del estudio.
- No cierres la terminal mientras renderiza.


## Generación con ComfyUI
Para generar localmente desde prompts, sigue [docs/COMFYUI_SETUP.md](COMFYUI_SETUP.md). El proyecto puede importar un workflow API, enviar la solicitud y consultar los archivos de salida. Se incluye un workflow básico de imagen de ejemplo, pero debes tener ComfyUI y un checkpoint compatible instalados. El ejemplo no genera video.


## Voz local opcional con Piper
Consulta [PIPER_VOICE_SETUP.md](PIPER_VOICE_SETUP.md) para instalar Piper, descargar una voz compatible y configurar `PIPER_BIN` y `PIPER_MODEL_PATH`. No es necesario para usar el editor ni HyperFrames.


## Diagnóstico rápido
Desde PowerShell, en la carpeta del proyecto, ejecuta:

```powershell
npm run doctor
```

El informe muestra qué componentes están disponibles. No instala software ni descarga modelos. Si falta Node.js, FFmpeg o FFprobe, el comando termina con error; Piper y ComfyUI son opcionales. Con 8 GB de RAM o menos, utiliza modelos ligeros y procesa una escena a la vez.
