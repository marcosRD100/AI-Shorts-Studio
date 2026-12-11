# Configurar voces locales con Piper en Windows

AI Shorts Studio puede convertir texto en WAV usando Piper instalado en el mismo equipo. No requiere clave API ni envía el texto a un servidor externo.

## Requisitos
- Piper CLI instalado y ejecutable.
- Un modelo de voz Piper compatible en formato ONNX y su archivo de configuración asociado.
- El servidor local de AI Shorts Studio.

## Variables de entorno
Configura estas variables antes de ejecutar `npm run dev:full`:

- `PIPER_BIN`: ruta completa al ejecutable Piper, o simplemente `piper` si está en PATH.
- `PIPER_MODEL_PATH`: ruta completa al archivo de modelo `.onnx`.

Ejemplo de PowerShell (ajusta las rutas a tu instalación):

```powershell
$env:PIPER_BIN = "C:\\tools\\piper\\piper.exe"
$env:PIPER_MODEL_PATH = "C:\\voices\\es_ES-model.onnx"
npm run dev:full
```

Mantén el archivo de configuración del modelo junto al ONNX cuando la distribución de voz lo requiera. Usa modelos cuya licencia permita tu uso.

## Uso
1. Abre Centro de integraciones.
2. Pulsa «Comprobar Piper».
3. Escribe una narración de hasta 1500 caracteres.
4. Pulsa «Generar y descargar WAV».

## Seguridad y límites
- El backend no acepta rutas ni comandos desde el navegador.
- El texto está limitado a 1500 caracteres; el proceso tiene un límite de tiempo y el WAV un límite de tamaño.
- El audio se genera localmente y se descarga como WAV.
- Esta función no mezcla todavía el WAV en el MP4 final ni crea clonación de voz.
- No se descarga Piper ni ningún modelo automáticamente.
