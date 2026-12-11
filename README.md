# AI Shorts Studio — base del proyecto

Este repositorio empieza como una base abierta para construir un flujo de creación y edición de videos cortos. No incluye servicios de pago obligatorios ni afirma que la generación de video con IA ya esté implementada.

## Herramientas del ecosistema

- **OpenCode**: agente de programación para trabajar en el código del proyecto. Es una herramienta externa de desarrollo; no es, por sí sola, un generador ni editor de videos.
  - Web: https://opencode.ai/
  - Documentación: https://opencode.ai/docs
- **OmniRoute**: pasarela de modelos de IA que unifica proveedores compatibles en una API. Puede servir como capa opcional para funciones de texto/IA; no genera videos por sí misma.
  - Repositorio: https://github.com/cheaper-inference/OmniRoute
- **FFmpeg**: herramienta libre para procesar, unir, recortar y convertir video y audio.
  - Web: https://ffmpeg.org/

## Objetivo técnico

La aplicación podrá organizarse en módulos independientes:

1. Interfaz web para importar y organizar clips.
2. Edición básica: recorte, unión, orden de clips, audio y exportación.
3. Subtítulos y herramientas de texto.
4. Conectores opcionales para modelos de IA, configurados por el usuario.
5. Procesamiento local siempre que sea posible, para evitar depender de servicios de pago.

## Estado actual

- [x] Repositorio inicializado con documentación.
- [ ] Interfaz de edición.
- [ ] Procesamiento de video con FFmpeg.
- [ ] Subtítulos.
- [ ] Conector opcional de modelos de IA.
- [ ] Pruebas y despliegue.

## Requisitos y costos

El código puede ser gratuito y de código abierto, pero algunos proveedores de modelos o generación de video pueden imponer límites, pedir una cuenta o cobrar por uso. No se deben publicar claves API, contraseñas ni tokens en GitHub.

## Desarrollo

Antes de implementar una integración, consulta la documentación oficial de cada herramienta y verifica sus licencias, límites y requisitos. Las herramientas externas se mantienen como dependencias opcionales: el proyecto no copia ni suplanta sus productos.
