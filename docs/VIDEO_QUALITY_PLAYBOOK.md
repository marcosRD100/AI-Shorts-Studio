# Guía de calidad para videos animados

Esta guía define cómo AI Shorts Studio debe producir videos coherentes. Es una especificación pendiente de implementación.

## Brief de creación
Recoger tema, objetivo, audiencia, plataforma, formato (9:16, 16:9 o 1:1), duración, estilo 2D/3D, referencias, idioma, acento, voces, personajes, narración, diálogos, música, efectos y subtítulos. Mostrar guion, storyboard, proveedor/modelo y coste estimado antes de consumir créditos.

## Guion natural
- Abrir con un gancho cuando sea un Short; desarrollar una idea clara y cerrar la historia.
- Evitar relleno, frases repetidas y tono robótico.
- Separar narración, diálogo, texto en pantalla y efectos.
- Asignar cada línea a un personaje e incluir intención, emoción, pausas y pronunciación como metadatos.
- Mantener continuidad narrativa y permitir editar el guion antes de generar.
- Regenerar una línea o voz sin rehacer el proyecto entero.

## Storyboard por escena
Cada escena necesita ID, duración, lugar, hora, atmósfera, paleta, personajes, acciones, plano, ángulo, movimiento de cámara, transición, diálogos con hablante, subtítulos, efectos, prompt visual y referencias de continuidad. Calcular la duración final usando el audio real; no acelerar voces de forma excesiva.

## Consistencia de personajes y mundos
Crear una ficha por personaje con nombre/ID, silueta, rostro, cabello, ropa, accesorios, colores, proporciones, rasgos distintivos, voz y referencias aprobadas. Crear fichas de escenarios y objetos importantes. Reutilizar referencias, semillas o controles de identidad cuando el modelo lo permita. Si el proveedor no garantiza continuidad, advertirlo en lugar de prometer perfección.

## Movimiento y dirección
Describir acciones visibles, gestos, miradas y reacciones. Elegir cámara motivada (travelling, paneo, órbita, dolly, acercamiento o fija), profundidad y capas en 2D, volumen/materiales/iluminación en 3D, y movimiento ambiental (viento, agua, lluvia, partículas, luces). Evitar deformaciones, parpadeos, objetos que aparecen sin motivo, movimientos aleatorios y cortes que rompen la continuidad.

## Diálogos y actuación
- Mantener un ID de voz estable por personaje.
- Voces diferenciadas por timbre, ritmo, acento y personalidad.
- Conversaciones naturales con preguntas, respuestas, reacciones y turnos coherentes.
- Generar pistas separadas por personaje o intervención cuando sea posible.
- Sincronizar diálogo, gestos, mirada, reacciones y subtítulos.
- Lip-sync solo si el proveedor o motor realmente lo soporta.
- Permitir ajustar tiempos y regenerar una sola línea.

## Audio
Separar diálogo, narración, música, efectos y ambiente. Incluir volumen por pista, fundidos, ducking (bajar música mientras se habla), normalización, limitador, previsualización y controles mute/solo. Revisar clipping, silencios accidentales y desincronización. Usar audio con derechos adecuados.

## Subtítulos y textos
Subtítulos por frase/turno, con hablante opcional, tiempos correctos, buena legibilidad móvil, contraste y márgenes seguros. Evitar tapar caras o acciones. Permitir editar tipografía, tamaño, posición y color. Revisar ortografía y cortes de línea. Añadir textos en postproducción en vez de confiar en texto largo generado dentro del video.

## Exportación
Presets objetivo: vertical 1080x1920 30fps; horizontal 1920x1080 30fps; cuadrado 1080x1080 30fps, sujetos a las capacidades del material. Ensamblar clips, transiciones, voz, música, efectos y subtítulos; mantener proporción sin estirar personajes; evitar cuadros negros, congelamientos y saltos de audio. Exportar MP4/H.264 con AAC cuando el entorno lo permita y ofrecer previsualización de menor resolución.

## Control de calidad automático
Comprobar duración, formato, escenas faltantes, clips vacíos, voz ausente, saturación, sincronía, subtítulos fuera de pantalla, cambios de personaje, texto ilegible, marcas de agua no deseadas, barras negras, escenas congeladas y recursos sin permiso de uso conocido. Mostrar errores concretos y permitir corregir antes del render.

## Experiencia de usuario
Progreso real por escena, previsualización de guion/storyboard, pausa/cancelación si el proveedor lo permite, reintentos selectivos, comparación A/B, historial/deshacer, guardado automático y estimación/límite de coste. No inventar progreso ni presentar una maqueta como una función terminada.

## Pruebas de aceptación
Probar: historia 2D narrada; diálogo de dos personajes 2D con voces distintas; escena 3D con cámara y ambiente; video con diálogo, narración, música y subtítulos; regeneración de una escena sin cambiar las demás. Revisar continuidad, audio, subtítulos, exportación y coste. Una función solo se declara lista tras completar una generación real y reproducible.
