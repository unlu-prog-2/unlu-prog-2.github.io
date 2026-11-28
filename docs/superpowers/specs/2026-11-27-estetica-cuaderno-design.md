# Estética "cuaderno + terminal" para el sitio de la cátedra

## Objetivo

Dar a los apuntes y prácticas una identidad visual propia con estilo de cuaderno dibujado a mano. El estilo apunta a una carrera de computación que enseña Estructuras de Datos y Algoritmos 1.

El alcance cubre dos partes:

1. Diagramas Mermaid con trazo a mano y el tema del sitio.
2. Un tema CSS para todas las páginas, más un bloque `eda` que dibuja estructuras de datos con vistas alternables.

Fuera de alcance:

- Convertir los dibujos ASCII existentes, salvo el piloto de Pilas.
- Animaciones paso a paso.
- Modo oscuro.
- Digitalizar las diapositivas del titular. Es un sub-proyecto aparte con su propio spec.

## Dirección visual

- Fondo de hoja crema `#fbf7ef` con grilla de puntos.
- Títulos y notas en **Kalam**. Texto en **Atkinson Hyperlegible**. Código en **JetBrains Mono**. Las tres fuentes se cargan desde Google Fonts.
- Resaltado amarillo `#ffd23f` con bordes irregulares.
- Cajas blancas con borde negro `#1d1d1f` de unos 2 px y sombra dura o rayada en diagonal.
- Código en ventana de terminal oscura `#22232a`, con tres puntos de color en la barra.

## Sección 1: tema CSS

El sitio no declara tema en `_config.yml`. GitHub Pages aplica el tema Primer, que carga `_includes/head-custom.html`. El diseño agrega estilos y no reemplaza el layout.

- Archivo nuevo `assets/css/cuaderno.css`. `head-custom.html` lo carga junto con las fuentes.
- `h1` y `h2` usan Kalam. El `h1` lleva el resaltado amarillo.
- Los bloques de código usan la ventana de terminal. La barra muestra el lenguaje del bloque. El resaltado de sintaxis de Rouge usa una paleta oscura propia.
- Las tablas van en caja blanca con borde grueso y sombra dura. El encabezado usa Kalam.
- Las citas (`>`) se muestran como nota en caja blanca con borde irregular.
- Las fórmulas MathJax no cambian. Las imágenes reciben un borde.

## Sección 2: Mermaid

- `assets/js/mermaid-init.js` importa Mermaid con la versión fija `11.4.1`.
- La configuración usa `look: 'handDrawn'` con `handDrawnSeed` fijo. El trazo queda igual en cada carga.
- `theme: 'base'` con `themeVariables`: fuente Kalam, nodos blancos con borde negro, líneas negras y `#ffd23f` para lo resaltado.
- Los 3 bloques Mermaid existentes deben renderizar sin errores: 1 en `material/backtracking-introduccion.md` y 2 en `material/modelo-de-memoria-c.md`.

## Sección 3: bloque `eda`

### Sintaxis

Un bloque ` ```eda ` tiene una línea por instrucción. Las líneas vacías se ignoran.

```text
vista <Nombre> [<etiqueta>]: <tipo> <elementos> | <opciones>
nota <Nombre>: <texto>
```

- `[<etiqueta>]` es opcional. La pestaña la muestra en letra chica, por ejemplo el archivo de la implementación.
- `| <opciones>` es opcional.
- `nota` agrega un texto al pie de la vista con ese nombre.
- Con una sola `vista` el componente no muestra pestañas.

Ejemplo:

```text
vista Abstracta [TAD]: pila e1 e2 e3
vista Arreglo [pilas_arreglos.c]: arreglo e1 e2 e3 _ _ | tope=3
vista Punteros [pilas_punteros.c]: enlazada e3 e2 e1 | tope
nota Punteros: Cada nodo vive suelto en el heap.
```

### Tipos

| Tipo | Elementos | Opciones | Dibujo |
|------|-----------|----------|--------|
| `pila` | De abajo hacia arriba | ninguna | Cajas apiladas. La de arriba va resaltada y la señala la flecha `tope`. |
| `arreglo` | Uno por celda. `_` marca una celda libre. | `nombre=índice`, una o más | Celdas con índice arriba. Cada opción dibuja una flecha con su nombre hacia la celda. |
| `enlazada` | En orden de la cadena | `nombre`, uno o dos | Nodos `dato \| •` unidos por flechas hasta `NULL`. El primer nombre apunta al primer nodo y el segundo al último. |

### Componentes

`assets/js/eda.js` es un módulo ES. `head-custom.html` lo carga. Tiene tres partes con interfaces separadas:

- **Parser**: recibe el texto del bloque. Devuelve una lista de vistas `{nombre, etiqueta, tipo, elementos, opciones, nota}` o una lista de errores `{linea, mensaje}`.
- **Dibujante**: recibe una vista. Devuelve el texto de un SVG con un `<title>` que describe la vista.
- **Pestañas**: recibe las vistas dibujadas. Devuelve el componente con botones `role="tab"`, `aria-selected` y navegación con flechas del teclado.

Los estilos del componente van en `assets/css/cuaderno.css`.

### Detección de bloques

Kramdown con Rouge envuelve los lenguajes desconocidos en `div.language-eda` o en `pre > code.language-eda`. El módulo reconoce las dos formas y reemplaza el bloque completo.

### Errores

- Si el parser devuelve errores, el bloque muestra el texto original. Debajo agrega una nota roja por error, con el número de línea y el problema.
- Sin JavaScript, el bloque queda visible como texto plano.

## Piloto

`material/pilas-apunte.md` reemplaza sus dos dibujos ASCII por un bloque `eda` con tres vistas: Abstracta, Arreglo y Punteros. No cambia otra página de contenido.

## Verificación

- Build local con Jekyll y el tema `jekyll-theme-primer`, sin agregar `Gemfile` ni cambiar `_config.yml` en el repositorio.
- Capturas con Playwright a 1280 px y 400 px de ancho de estas páginas:
  - `material/pilas-apunte.md`
  - `material/listas-apunte.md`
  - `material/backtracking-introduccion.md`
  - `material/modelo-de-memoria-c.md`
  - `practicas/TP4_Pilas.md`
  - `material/configuracion-entorno.md`
- La consola del navegador no muestra errores en esas páginas.
- Un bloque `eda` con una línea inválida muestra la nota roja de error.
