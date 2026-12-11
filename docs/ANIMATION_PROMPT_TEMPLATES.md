# Plantillas de prompts para videos animados

Estas plantillas son editables y deben adaptarse a las capacidades reales del proveedor.

## Prompt maestro visual
- Tema y acción: [acción concreta que cambia durante el clip].
- Estilo: [2D vectorial, dibujo a mano, anime, motion graphics, 3D caricaturesco, 3D realista, low-poly, plastilina, pixel art u otro].
- Personajes: [descripción e ID de referencia aprobada].
- Escenario: [lugar, época, hora, clima y objetos].
- Actuación: [gestos, expresión, mirada y reacción].
- Cámara: [plano, ángulo y movimiento].
- Ambiente: [elementos que se mueven].
- Luz y color: [paleta, contraste, sombras y atmósfera].
- Continuidad: conservar identidad, ropa, proporciones y accesorios de las referencias.
- Calidad: movimiento fluido, composición legible, sin deformaciones ni cambios de identidad.
- Restricciones: sin marcas de agua, logos no autorizados, texto aleatorio ni elementos fuera del guion.

## Prompt de escena con diálogo
Escena: [número y propósito]. Personajes: [IDs]. Acción: [qué hace cada uno y en qué orden].
Diálogo:
- [Personaje A]: [línea exacta, intención y emoción].
- [Personaje B]: [respuesta exacta, intención y emoción].
Actuación: sincronizar gestos, miradas y reacciones con cada turno. Cámara: mostrar quién habla y la reacción del otro. Audio: no inventar palabras ni añadir narración no solicitada. Subtítulos: texto exacto del diálogo.

## Continuidad entre clips
Continuar desde el último fotograma aprobado. Mantener personajes, rostro, vestuario, proporciones, paleta, escenario y dirección de movimiento. No reiniciar posiciones ni cambiar objetos importantes. La nueva acción comienza después de: [evento]. Mantener dirección de mirada y orientación espacial.

## Reglas
- No pedir 60 segundos de acción compleja en un único clip si el modelo tiene límites menores.
- Dividir por escenas y mantener una ficha de continuidad.
- Añadir títulos y subtítulos en postproducción para que sean legibles.
- Generar primero un clip corto de prueba si el estilo no está aprobado.
- Si falla, identificar si el problema fue guion, identidad, movimiento, cámara, voz o render y regenerar solo esa parte.
- No llamar animación completa a una secuencia de imágenes fijas con zoom.
