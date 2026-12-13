# Clon de Netflix

Proyecto personal que replica la interfaz de Netflix con datos reales de [TMDB](https://www.themoviedb.org). No tiene relación con Netflix, Inc.

## Funcionalidades

- Inicio, Series, Películas, Novedades, Mi lista y Explorar por idiomas, con filas que cargan más títulos al desplazarse.
- Vista previa al pasar el ratón, ficha con temporadas, episodios y similares, y tráilers con reproductor propio.
- Búsqueda con scroll infinito.
- Perfiles con avatar, PIN, historial de tráilers, tamaño de tarjetas y opción de reducir animaciones.
- Perfil infantil con contenido filtrado en todas las secciones.

El inicio de sesión, los perfiles y Mi lista se guardan de momento en el navegador (localStorage).

## Tecnologías

Next.js (App Router), TypeScript, Zustand y CSS Modules.

## Cómo arrancarlo

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` como `.env.local` y pon tu token de lectura de la API de TMDB (se consigue gratis en tu cuenta de TMDB, en Ajustes › API):

   ```
   TMDB_ACCESS_TOKEN=tu_token
   ```

3. Arranca el servidor de desarrollo y abre http://localhost:3000:

   ```bash
   npm run dev
   ```

Para probar la versión de producción: `npm run build` y después `npm start`.
