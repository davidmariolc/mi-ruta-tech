Mi Ruta Tech is an interactive personal branding web app for DevFest Ica 2026 attendees.

## Tech Stack

- **React 19 and TypeScript 7** for the user interface.
- **Vite 8 and Bun** for development, builds, and dependency management.
- **Tailwind CSS 4.3 and Phosphor Icons** for styling and icons.
- **Zustand 5** for state management, with the `persist` middleware available.
- **html-to-image and jsPDF** for image and PDF exports.
- **vite-plugin-pwa** as a development dependency for PWA support.
- **Ultracite 8, Oxlint, and Oxfmt** for linting and formatting.

## Architecture

- Single-page application (SPA).
- Mobile-first.
- Feature-based organization.
- No backend.
- No authentication.
- No database.
- Local persistence via Zustand's `persist` middleware and `localStorage`.

## Pantalla para el evento

Tras publicar el proyecto en Vercel, abre la URL pública del despliegue con `?evento` (por ejemplo, `https://tu-dominio.vercel.app/?evento`). La pantalla muestra el enlace directo a la ficha y su QR. Puedes proyectarla o usar **Descargar QR** para insertar el PNG en la primera diapositiva junto al enlace. Usa el dominio público de producción para que todos puedan abrir la ficha.
