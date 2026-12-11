# Especificación: animación 2D/3D, personajes y diálogos

## Objetivo del producto

AI Shorts Studio debe permitir crear videos animados completos a partir de una idea escrita o una referencia visual. No debe limitarse a una estética concreta, a diapositivas de imágenes ni a una sola voz narradora. El usuario elige el estilo y el sistema prepara guion, personajes, escenas, voces, animación y montaje.

## Estilos visuales que debe admitir

### 2D
- Ilustración vectorial plana y caricaturesca.
- Dibujo 2D tradicional / hecho a mano.
- Anime y manga animado (sin imitar personajes protegidos).
- Motion graphics, infografías y tipografía cinética.
- Cut-out / marionetas 2D.
- Pixel art.
- Estilo cómic y storyboard animado.

### 3D
- Caricatura 3D estilizada.
- 3D realista o cinematográfico.
- Low-poly.
- Claymation / plastilina y stop-motion.
- Personajes y animales 3D.
- Visualización de productos, arquitectura, ciencia y objetos.
- Fantasía y mundos estilizados.

El catálogo debe ser extensible: los estilos son instrucciones visuales y capacidades del proveedor, no promesas de que todos los modelos admiten todos los estilos. La interfaz debe mostrar qué proveedor/modelo admite texto-a-video, imagen-a-video, referencias, audio y duración.

## Diálogos y actuación

- Guion con escenas, acciones y turnos de diálogo estructurados.
- Varios personajes con nombre, descripción, personalidad y voz asignada.
- Conversaciones naturales con preguntas, respuestas, interrupciones breves, humor y reacciones según el contexto.
- Diferenciar claramente diálogo hablado, narración, texto en pantalla y efectos de sonido.
- Voces en el idioma elegido, con selección de voz, tono, ritmo y emoción cuando el proveedor lo permita.
- Generar una pista de voz por personaje o por turno para poder ajustar el montaje.
- Sincronización labial / lip-sync y expresiones faciales cuando el modelo o el motor de personajes lo soporte.
- Subtítulos sincronizados por frase o turno, con identificación de hablante opcional.
- Controles para editar el guion, cambiar una línea, regenerar una voz o reemplazar una escena sin rehacer todo el video.

## Flujo de creación requerido

1. Recibir la idea, el idioma, duración objetivo, relación de aspecto y estilo visual; aceptar imagen o video de referencia opcional.
2. Crear una propuesta de guion y pedir confirmación/edición antes de consumir créditos.
3. Dividir el guion en escenas con duración, ubicación, personajes, acciones, diálogo, encuadre y movimiento de cámara.
4. Crear una biblia visual de personajes y referencias consistentes para mantener apariencia, ropa, colores y proporciones entre escenas.
5. Generar clips animados por escena con un proveedor compatible. Si el estilo requiere control preciso, ofrecer un motor 2D/3D programático como alternativa o complemento.
6. Crear voces por personaje y narración, música y efectos por separado.
7. Sincronizar diálogo, voz, labios (si está disponible), subtítulos, acciones y cortes.
8. Montar escenas, transiciones, audio y títulos en una línea de tiempo editable.
9. Renderizar MP4 final y permitir previsualizar, regenerar una escena y exportar.

## Arquitectura técnica necesaria

- Backend seguro: React nunca debe llamar directamente a APIs que requieran secretos.
- Adaptadores independientes para proveedores de video, imagen, texto, TTS, música y lip-sync.
- Una capa de capacidades por modelo para conocer duración máxima, relación de aspecto, resolución, referencias, audio, idiomas, coste y disponibilidad.
- Cola de trabajos asíncronos con estados por escena, reintentos limitados, cancelación y recuperación.
- Almacenamiento temporal de referencias, clips, voces y renders con borrado automático configurable.
- Motor de montaje (FFmpeg) para unir clips, normalizar audio, mezclar música, quemar subtítulos y producir MP4.
- Proyecto editable con guion, escenas, recursos, voces y ajustes guardados.
- Límites de presupuesto, vista de coste estimado y confirmación explícita antes de trabajos que puedan cobrar.
- Claves API solo en variables de entorno/secretos del servidor. Nunca en el frontend, repositorio público ni chat.

## Criterios de aceptación

- Crear un proyecto desde texto y desde una referencia opcional.
- Elegir estilos 2D y 3D sin que la interfaz prometa capacidades inexistentes del modelo elegido.
- Crear al menos dos personajes que intercambien diálogo con voces distinguibles.
- Editar el guion antes de generar y regenerar una escena individual.
- Mantener referencias visuales de personajes entre escenas cuando el proveedor lo soporte.
- Mostrar progreso y errores por escena y permitir reintentar.
- Exportar un video ensamblado con clips en movimiento, voces, música opcional y subtítulos sincronizados.
- No presentar imágenes estáticas con zoom como si fueran escenas generadas por IA.
- Informar con claridad de límites, requisitos de cuenta, edad, créditos y costes de cada proveedor.

## Orden recomendado de implementación

1. Diseñar el formato de proyecto (guion, personajes, escenas y pistas).
2. Crear backend, autenticación y almacenamiento seguro de secretos.
3. Implementar un primer adaptador de video y un primer adaptador de TTS; probarlos de extremo a extremo.
4. Implementar guion/dialogue builder y voces asignadas por personaje.
5. Añadir referencias consistentes y lip-sync donde exista soporte real.
6. Construir línea de tiempo multipista y montaje MP4.
7. Añadir más proveedores y estilos según pruebas y costes.

## Estado actual

Esta especificación define el objetivo y el trabajo pendiente. No significa que la generación desde prompts, los diálogos multi-personaje ni el lip-sync estén implementados. El editor actual tiene funciones locales de recorte y composición limitadas; el catálogo de proveedores es informativo hasta que existan adaptadores y backend probados.
