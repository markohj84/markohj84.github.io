# Portafolio — Marco Hernández

Portafolio personal construido con [Astro](https://astro.build), estático y sin framework de UI.
Publicado en **https://markohj84.github.io** vía GitHub Pages.

## Estructura

```text
/
├── public/
│   ├── assets/          # imágenes de los casos (cb/ = Ciudad Bienestar, lc/ = Las Cholulas)
│   └── uploads/         # CV en PDF
├── src/
│   ├── components/      # Proyectos, trayectoria, contacto y textos bilingües
│   ├── scripts/         # Navegación, línea de tiempo y globo de partículas
│   ├── data/cases.ts    # los 9 casos de estudio, con textos ES/EN
│   ├── layouts/         # Layout.astro — head, cabecera, nav y toggles
│   ├── pages/
│   │   ├── index.astro       # home con todas las secciones
│   │   └── caso/[slug].astro # una página por caso
│   └── styles/global.css     # tokens de color, tema claro/oscuro y hovers
└── astro.config.mjs
```

## Versión 3dev

La portada reúne Inicio V3.2, Servicios V1, Proyectos D, Trayectoria V2 y Contacto V2. El menú conserva los enlaces históricos a las cinco secciones. Astro sirve las páginas de los casos de forma estática.

Los tres casos principales y las dos composiciones de galería se ordenan en `src/components/Projects.astro`. Los nuevos casos aparecen automáticamente en el índice completo. Los recursos WebP se exportaron de las composiciones aprobadas. Las fuentes locales incluyen sus licencias en `public/fonts`.

El globo usa contornos de [Natural Earth](https://www.naturalearthdata.com/) de dominio público. `src/data/land.json` alterna longitud y latitud en centésimas de grado. Se carga al acercarse a Contacto. Se detiene al salir de la sección, ocultar la pestaña o preferir movimiento reducido.

## Cómo funciona

**Tema e idioma** se conmutan con atributos en `<html>`: `data-theme` (`dark`/`light`) y
`data-lang` (`es`/`en`). Los textos estáticos usan `data-l`. Trayectoria y Contacto se actualizan al recibir `portfolio:language`.
La preferencia se guarda en `localStorage` y se aplica antes del primer pintado para
evitar parpadeo.

**Añadir o editar un caso:** todo está en `src/data/cases.ts`. Cada entrada necesita
`slug` (define la URL), textos en `es` y `en`, e imágenes en `imgs` — si hay más de una,
la página del caso muestra carrusel con miniaturas automáticamente.

## Comandos

| Comando           | Acción                          |
| :---------------- | :------------------------------ |
| `npm ci`     | Instala dependencias            |
| `npm run dev`     | Servidor local en `localhost:4321` |
| `npm run build`   | Compila a `./dist/`             |
| `npm run preview` | Previsualiza la compilación     |

## Validación

Con Node 24, ejecuta `npm run build` y luego `node --test tests/portfolio.test.mjs` para verificar rutas, archivos locales y las secciones del HTML generado. La prueba de navegador requiere Playwright y Chrome disponibles en el entorno. Ejecuta `node tests/browser.cjs` sobre la compilación. Usa un servidor local temporal y simula la escritura al portapapeles.

## Despliegue

Cada push a `main` dispara `.github/workflows/deploy.yml`, que compila y publica en
GitHub Pages. No hay que hacer nada más.
