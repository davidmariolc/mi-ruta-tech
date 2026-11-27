# Mi Ruta Tech — Design System

## 1. Identidad cromática

Fuente: `Ficha_Mi_Ruta_Tech_Mari_Moran.pdf`, página 1. Los valores HEX se extrajeron de los colores de texto y rellenos vectoriales del PDF (conversión RGB de 8 bits). Se conserva su identidad rosa, vino y coral. El diseño web debe priorizar el tema claro.

## 2. Paleta original del PDF

| Token | HEX | RGB | Uso en el documento y aplicación web |
| --- | --- | --- | --- |
| `primary` | `#8E2458` | 142, 36, 88 | Título, encabezados, bloque de compromiso; botones principales, progreso activo y selección. |
| `accent` | `#F58A72` | 245, 138, 114 | Subtítulo original; acentos decorativos e ilustraciones. |
| `highlight` | `#CC0099` | 204, 0, 153 | Frase motivacional final; detalles puntuales. |
| `primary-soft` | `#FCE7F1` | 252, 231, 241 | Bloques de identificación y retroalimentación; etiquetas seleccionadas y tarjetas destacadas. |
| `surface-soft` | `#FFF8FB` | 255, 248, 251 | Fondo de la presentación profesional; tarjetas suaves y vistas previas. |
| `border` | `#E8C6D5` | 232, 198, 213 | Líneas de respuesta y bordes decorativos. |
| `border-subtle` | `#E7C8D6` | 231, 200, 214 | Divisiones del bloque de compromiso. |
| `foreground` | `#342B33` | 52, 43, 51 | Preguntas, respuestas y texto principal. |
| `muted-foreground` | `#6F6470` | 111, 100, 112 | Instrucciones, ejemplos y texto secundario. |
| `muted-alternative` | `#746875` | 116, 104, 117 | Texto secundario dentro de la sección de titular profesional. |
| `background` / `primary-foreground` | `#FFFFFF` | 255, 255, 255 | Fondo blanco de la ficha y texto sobre el bloque vino. |

## 3. Tokens adicionales para la interfaz web

Estos colores son propuestas de adaptación, **no** colores extraídos del PDF. Se utilizan únicamente para estados interactivos y accesibilidad.

| Token | HEX | Uso |
| --- | --- | --- |
| `primary-hover` | `#771E49` | Hover del botón principal. |
| `primary-active` | `#64183E` | Estado presionado. |
| `input-border` | `#9B7085` | Bordes de campos y controles no seleccionados. |
| `accent-foreground` | `#A53D29` | Texto coral oscuro, cuando se requiera contraste suficiente. |
| `success` | `#166534` | Confirmación de guardado y actividad completada. |
| `warning` | `#92400E` | Aviso de conexión o recuperación de datos. |
| `destructive` | `#B91C1C` | Errores y acciones destructivas. |

## 4. Variables CSS

```css
:root {
  color-scheme: light;

  /* Paleta original */
  --color-primary: #8e2458;
  --color-primary-foreground: #ffffff;
  --color-accent: #f58a72;
  --color-highlight: #cc0099;
  --color-primary-soft: #fce7f1;
  --color-surface-soft: #fff8fb;
  --color-border: #e8c6d5;
  --color-border-subtle: #e7c8d6;
  --color-background: #ffffff;
  --color-foreground: #342b33;
  --color-muted-foreground: #6f6470;
  --color-muted-alternative: #746875;

  /* Adaptaciones web */
  --color-primary-hover: #771e49;
  --color-primary-active: #64183e;
  --color-input-border: #9b7085;
  --color-accent-foreground: #a53d29;
  --color-focus: var(--color-primary);
  --color-success: #166534;
  --color-warning: #92400e;
  --color-destructive: #b91c1c;
}
```

### Integración con Tailwind CSS v4 (opcional)

Como alternativa a declarar las variables anteriores en `:root`, se pueden definir en `@theme` para disponer de utilidades como `bg-primary`, `text-foreground`, `bg-primary-soft` y `border-input-border`.

```css
@import "tailwindcss";

@theme {
  --color-primary: #8e2458;
  --color-primary-foreground: #ffffff;
  --color-primary-hover: #771e49;
  --color-primary-active: #64183e;
  --color-accent: #f58a72;
  --color-accent-foreground: #a53d29;
  --color-highlight: #cc0099;
  --color-primary-soft: #fce7f1;
  --color-surface-soft: #fff8fb;
  --color-border: #e8c6d5;
  --color-border-subtle: #e7c8d6;
  --color-input-border: #9b7085;
  --color-background: #ffffff;
  --color-foreground: #342b33;
  --color-muted-foreground: #6f6470;
  --color-muted-alternative: #746875;
  --color-success: #166534;
  --color-warning: #92400e;
  --color-destructive: #b91c1c;
}
```

## 5. Aplicación en componentes

| Componente | Fondo | Texto | Borde / estado |
| --- | --- | --- | --- |
| Página | `background` | `foreground` | — |
| Encabezados | `background` | `primary` | — |
| Botón principal | `primary` | `primary-foreground` | `primary-hover` / `primary-active` |
| Botón secundario | `background` | `primary` | `primary` |
| Chip sin seleccionar | `background` | `foreground` | `input-border` |
| Chip seleccionado | `primary-soft` | `primary` | `primary` + check |
| Input / textarea | `background` | `foreground` | `input-border`; foco `primary` |
| Placeholder / ayuda | `background` | `muted-foreground` | — |
| Tarjeta de presentación profesional | `surface-soft` | `foreground` | `border` |
| Tarjeta de retroalimentación | `primary-soft` | `foreground` | `border` |
| Barra de progreso | `primary-soft` | — | Relleno `primary`; acompañar con texto de progreso |
| Temporizador | `background` | `primary` | Anillo activo `primary` |
| Bloque de compromiso final | `primary` | `primary-foreground` | — |
| Ficha PDF / tarjeta PNG | `background` / `surface-soft` | `foreground` / `primary` | `border` |

## 6. Accesibilidad y consistencia

- Mantener el fondo blanco como base, el vino como color dominante y los rosas claros como superficies de apoyo.
- No utilizar el coral original como texto pequeño sobre blanco: su contraste es insuficiente. Emplear `accent-foreground` o `primary` para texto significativo.
- Usar `input-border` para delimitar controles; los bordes rosas originales son decorativos y no ofrecen suficiente contraste por sí solos.
- Mantener un indicador de foco visible (por ejemplo, contorno `primary` de 2 px con separación de 2 px).
- No comunicar selección, errores ni progreso únicamente con color: acompañarlos de iconos o texto.
- Reservar `highlight` para la frase motivacional y no competir con el botón principal.
- No introducir degradados ni colores corporativos adicionales como paleta dominante. Los colores semánticos se reservan para mensajes funcionales.
- Conservar la firma y autoría de Mari Moran en el resultado final.

## 7. Alcance

Esta guía define la paleta del MVP y su aplicación digital. La elección de estados interactivos y colores semánticos es una propuesta de diseño web, no una especificación de la autora del PDF. Validar el contraste de los componentes finales y la identidad visual con Mari antes de publicar.
