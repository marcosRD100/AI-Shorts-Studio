# Configurar voces locales en español e inglés con Piper

AI Shorts Studio permite seleccionar español o inglés en el generador local. Cada idioma utiliza su propio modelo Piper ONNX.

## Requisitos
- Piper CLI instalado.
- Un modelo Piper ONNX en español y/o inglés, junto con su archivo de configuración cuando la distribución lo requiera.
- El servidor local de AI Shorts Studio.

## Variables de entorno en Windows PowerShell

Configura las rutas de los idiomas que vayas a usar antes de arrancar el servidor:

```powershell
$env:PIPER_BIN = "C:\tools\piper\piper.exe"
$env:PIPER_MODEL_ES_PATH = "C:\voices\es-model.onnx"
$env:PIPER_MODEL_EN_PATH = "C:\voices\en-model.onnx"
npm run dev:full
```

Puedes configurar solo uno de los idiomas. La variable antigua `PIPER_MODEL_PATH` se acepta como alternativa para español, no para inglés.

Descarga modelos desde el catálogo de voces de Piper: https://github.com/rhasspy/piper. Revisa idioma, calidad, tamaño y licencia de cada voz antes de usarla.

## Uso
1. Abre Centro de integraciones.
2. Pulsa «Comprobar Piper» para ver qué idiomas están configurados.
3. Selecciona Español o English.
4. Escribe hasta 1500 caracteres y genera el WAV.

## Límites
- Se necesita un modelo independiente por idioma.
- El audio se genera localmente y se descarga como WAV.
- No se descarga ningún modelo automáticamente.
- La narración opcional del storyboard sí se mezcla en el MP4 final cuando Piper y el modelo del idioma están configurados. Se usa una sola voz narradora; todavía no hay voces independientes por personaje ni sincronización labial automática.


## Narración en el MP4 final

En Guiones y storyboard, escribe el texto en **Narración opcional para el video final** y selecciona Español o English. Al pulsar **Unir clips y descargar MP4**, el servidor usa el modelo Piper correspondiente y mezcla la voz con el sonido de las escenas. Si no escribes texto, no se genera narración. La voz requiere que Piper y el modelo del idioma estén configurados en el mismo PC donde corre AI Shorts Studio.
