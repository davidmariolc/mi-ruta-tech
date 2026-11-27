# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances. You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Linting and formatting

Ultracite runs Oxlint with the core and React presets and formats files with Oxfmt.

- `bun run check` checks linting and formatting.
- `bun run fix` formats files and applies lint autofixes.
- `bunx ultracite doctor` verifies the toolchain and configuration.

Project-specific lint rules belong in `oxlint.config.ts`.

## Pantalla para el evento

Tras publicar el proyecto en Vercel, abre la URL pública del despliegue con `?evento` (por ejemplo, `https://tu-dominio.vercel.app/?evento`). La pantalla muestra el enlace directo a la ficha y su QR. Puedes proyectarla o usar **Descargar QR** para insertar el PNG en la primera diapositiva junto al enlace. Usa el dominio público de producción para que todos puedan abrir la ficha.
