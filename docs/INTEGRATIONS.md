# Integraciones previstas

## OpenCode

OpenCode es un agente/herramienta externa de programación. Se utiliza durante el desarrollo para trabajar en el repositorio; no es un motor de generación de video ni una dependencia necesaria para ejecutar el editor.

- Sitio y documentación: https://opencode.ai/
- Este proyecto no requiere instalar OpenCode para abrir AI Shorts Studio.

## OmniRoute

OmniRoute puede funcionar como una capa opcional para enrutar solicitudes a modelos de IA compatibles. No es un generador de video por sí mismo. La futura integración deberá realizarse desde un backend para no exponer claves privadas en el navegador.

- Código: https://github.com/cheaper-inference/OmniRoute
- No se incluyen claves, cuentas ni proveedores de pago.

## FFmpeg

La primera versión utiliza FFmpeg WebAssembly en el navegador para exportar un recorte MP4. Los archivos locales se procesan en el dispositivo y no se envían a un servidor de este proyecto. La primera exportación descarga los componentes de FFmpeg desde jsDelivr, por lo que se necesita conexión a Internet durante esa carga.

## Próximas integraciones

- Subtítulos automáticos con un proveedor opcional.
- Generación de guiones y títulos mediante modelos configurables.
- Generación de video solo cuando exista un proveedor/API compatible y el usuario configure sus credenciales.
- Edición multipista, transiciones y mezcla de audio.
