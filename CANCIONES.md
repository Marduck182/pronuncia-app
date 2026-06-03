# Cómo agregar canciones

## 1. Obtén la letra

Ve a **[genius.com](https://genius.com)**, busca la canción y copia toda la letra.

## 2. Obtén el YouTube ID

Abre el video oficial en YouTube. La URL se ve así:
```
https://www.youtube.com/watch?v=JGwWNGJdvx8
                                 ^^^^^^^^^^^^
                                 ese es el ID
```

## 3. Genera el JSON con IA

Pega este prompt en **[claude.ai](https://claude.ai)** o **ChatGPT**, reemplaza los campos indicados:

---

```
Crea un JSON para una app de pronunciación de inglés.

FORMATO REQUERIDO:
{
  "id": "slug-del-titulo-en-minusculas-con-guiones",
  "title": "Título de la canción",
  "artist": "Nombre del artista",
  "youtubeId": "ID_DEL_VIDEO_DE_YOUTUBE",
  "lyrics": [
    {
      "text": "Línea de la letra en inglés",
      "phonetic": "fonetica simplificada en español"
    }
  ]
}

REGLAS DE FONÉTICA (escribe cómo suena en español):
- "the" → "de"
- "I'm" → "aim"
- "you" → "yu"
- "love" → "lav"
- "night" → "nait"
- "going" → "gouing"
- "through" → "thru"
- "what" → "wot"
- "was" → "wos"
- "they" → "dei"
- "she" → "shi"
- "th" suave (the, this, that) → "d"
- "th" fuerte (think, three) → "z"
- "h" al inicio → "j" (her → "jer", him → "jim")

REGLAS DE ESTRUCTURA:
1. Cada línea del JSON = una línea como se canta (no juntes dos líneas)
2. Incluye TODAS las líneas: verso, pre-coro, coro, puente, outro
3. Las líneas de coro o backing vocals que suenan de fondo van entre paréntesis:
   Ejemplo: "(How can I see, I see you lying)"
   → Estas se mostrarán más pequeñas y sin fonética automáticamente
4. El "id" = título en minúsculas, espacios con guiones, sin acentos
5. Para el "youtubeId": toma solo el código después de ?v= en la URL de YouTube

IMPORTANTE: Ignora las etiquetas de sección como [Verse 1],
[Chorus], [Bridge], [Pre-Chorus], [Outro], etc.
No las incluyas en el JSON, solo las líneas cantadas.

Canción: [NOMBRE DE LA CANCIÓN] - [ARTISTA]
youtubeId: [ID DEL VIDEO]

Letra:
[PEGA AQUÍ LA LETRA COPIADA DE GENIUS.COM]
```

---

## 4. Importa el JSON

1. Guarda la respuesta de la IA como archivo `.json` (ej: `bohemian-rhapsody.json`)
2. En la app toca **Importar** y selecciona el archivo
3. También puedes importar varios `.json` a la vez o un `.zip` con muchos adentro

## 5. Graba los timestamps (opcional)

Sin timestamps la letra avanza manualmente. Para sincronizarla con el video:

1. Abre la canción y espera que cargue el player
2. Toca **● Grabar** — el video empieza desde el inicio
3. Cada vez que escuches el comienzo de una línea, toca **Marcar siguiente línea**
4. Al terminar toca **Guardar**

A partir de ese momento la letra se sincroniza automáticamente con el video.
Si ya tienes timestamps grabados, el botón cambia a **● Re-grabar**.
