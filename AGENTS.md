# AGENTS.md

Sitio web de la materia **EDA 1 — Estructuras de Datos y Algoritmos 1** de la Universidad Nacional de Luján.

- URL: https://unlu-prog-2.github.io
- Contenido en español rioplatense (voseo: "podés", "tenés").
- GitHub Pages construye el sitio con Jekyll a partir de `main`. No hay `Gemfile` ni CI propio.

## Estructura

| Ruta | Contenido |
|------|-----------|
| `index.md` | Home de bienvenida: próxima entrega, tarjetas de unidades y pasos de inicio. |
| `cronograma.md` | Cronograma de EDA 1. Tabla de prácticas con fechas de entrega, generada desde `_data/unidades.yml`. |
| `entorno.md` | Herramientas, guías de entorno y repositorio plantilla `guia-base`. |
| `catedra.md` | Equipo docente y Discord. |
| `_data/unidades.yml` | Unidades de EDA 1. Cada unidad tiene `numero`, `titulo`, `apuntes` y `practicas`. Cada práctica puede tener `entrega`. |
| `_layouts/default.html` | Layout de todas las páginas. Agrega la barra de navegación. En las páginas listadas en `_data/unidades.yml` agrega miga de pan y pie de unidad. |
| `material/` | Apuntes teóricos (`<tema>-apunte.md`) y guías de entorno (C, CMake, VS Code, modelo de memoria). |
| `material/git/` | Guías de Git y GitHub. |
| `material/imagenes/` | Capturas de pantalla de las guías de entorno. |
| `practicas/` | Enunciados de prácticas (`TP<n>_<Tema>.md`) y TPs integradores (`TP_<nombre>.md`). |
| `practicas/archivos/` | Archivos de entrada y salida esperada para los TPs. |
| `_includes/` | Fragmentos del layout: `nav.html`, `miga.html`, `unidad-pie.html`, `unidades-tarjetas.html` y `entregas-json.html`. |
| `_includes/head-custom.html` | Carga en cada página las fuentes de Google Fonts, `cuaderno.css`, Mermaid, el bloque `eda` y MathJax. |
| `assets/js/` | Inicializa Mermaid y MathJax. `eda.js` y `eda/` dibujan los bloques `eda`. |
| `assets/css/` | Tema visual del cuaderno. |
| `_tests/` | Tests de Node del bloque `eda`. Se corren con `node --test "_tests/*.test.mjs"`. |
| `material/scripts/` | Scripts locales de Playwright para capturas. Está en `.gitignore`. No se publica. |

## Convenciones de páginas

- Cada apunte empieza con front matter `title:`. El apunte no lleva link de vuelta.

  ```markdown
  ---
  title: TAD Pilas - Operaciones, implementaciones y complejidad
  ---
  ```

- El layout agrega barra, miga y pie a las páginas listadas en `_data/unidades.yml`.
- Los links internos apuntan al archivo `.md` con ruta relativa. Jekyll los convierte a `.html`.
- Bloques de código con lenguaje explícito: `c`, `bash`, `cmake`, `text`, `mermaid`, `eda`.
- Diagramas: bloques ` ```mermaid `. `assets/js/mermaid-init.js` los renderiza.
- Estructuras de datos en memoria: bloques ` ```eda `. `assets/js/eda.js` los dibuja. La sintaxis está en la sección "Bloque eda".
- Fórmulas: MathJax con `$...$` (inline) y `$$...$$` (bloque). Kramdown usa entrada GFM.
- `.editorconfig`: UTF-8, LF, indentación con espacios, newline final. En `.md` no se recortan espacios finales.

## Bloque eda

Cada línea del bloque es una instrucción. El parser ignora las líneas vacías.

```text
vista <Nombre> [<etiqueta>]: <tipo> <elementos> | <opciones>
nota <Nombre>: <texto>
```

- `[<etiqueta>]` es opcional. La pestaña la muestra en letra chica.
- `| <opciones>` es opcional.
- `nota` agrega un texto al pie de la vista con ese nombre. Cada vista admite una sola nota.
- Con una sola `vista`, el componente no muestra pestañas.
- Los nombres de vista y de opción no se repiten.

| Tipo | Elementos | Opciones |
|------|-----------|----------|
| `pila` | De abajo hacia arriba. | Ninguna. |
| `arreglo` | Uno por celda. `_` marca una celda libre. | `nombre=N`, una o más. `N` es un entero entre 0 y la cantidad de celdas. |
| `enlazada` | En orden de la cadena. | `nombre`, hasta 2. El primero apunta al primer nodo y el segundo al último. |

Ejemplo:

```text
vista Abstracta [TAD]: pila e1 e2 e3
vista Arreglo [pilas_arreglos.c]: arreglo e1 e2 e3 _ _ | tope=3
vista Punteros [pilas_punteros.c]: enlazada e3 e2 e1 | tope
nota Punteros: Cada nodo vive suelto en el heap.
```

Si el bloque tiene errores, la página muestra el texto original y una nota roja por error: `Línea N del bloque: mensaje`.

## Agregar contenido

- **Apunte nuevo**: crear `material/<tema>-apunte.md`. Agregarlo a su unidad en `_data/unidades.yml`.
- **Práctica nueva**: crear `practicas/TP<n>_<Tema>.md`. Agregarla a su unidad en `_data/unidades.yml`.
- **Fecha de entrega**: editar el campo `entrega` en `_data/unidades.yml`. Formato `AAAA-MM-DD`.

## Contenido de la cátedra

- Los TADs se implementan en C. Los alumnos parten del repositorio plantilla [`unlu-prog-2/guia-base`](https://github.com/unlu-prog-2/guia-base) (CMake + CTest).
- Los apuntes usan los nombres de operaciones de la implementación de cátedra (por ejemplo `p_crear`, `p_apilar`, `te_crear`). Mantener esos nombres al escribir ejemplos.

## Contenido de EDA 2

Árboles, Tablas Hash y Conjuntos corresponden a EDA 2. EDA 2 todavía no se dicta, así que el sitio no publica ese contenido.

- Los archivos están en el historial de git, en el commit `6fc9a3f`:
  - `material/arboles-apunte.md`
  - `material/arboles-b-apunte.md`
  - `material/tablas-hash-apunte.md`
  - `practicas/TP6_Arboles.md`
  - `practicas/TP7_Tabla_Hash.md`
  - `practicas/TP8_Conjuntos.md`
- Para recuperar un archivo: `git checkout 6fc9a3f -- <ruta>`. La primera línea de cada archivo enlaza a `guia-prog2.md`, que ya no existe. Borrar esa línea y agregar el archivo a `_data/unidades.yml`.
- El "árbol B+" de la cátedra es un **B Mejorado**, no el B+ clásico de bibliografía. Es un árbol B con redistribución entre hojas hermanas al insertar y préstamo desde ambos hermanos al eliminar.
- Terminología de árboles B: "página" = nodo, "rama" = hijo. Orden $m$: hasta $m-1$ claves y $m$ ramas por página.

## Verificación

Los tests de Node cubren el bloque `eda`:

```bash
node --test "_tests/*.test.mjs"
```

Para revisar el render, construí el sitio con dos archivos locales de `.superpowers/`. Git los ignora, así que no están en el repositorio. Si faltan, crealos con este contenido.

`.superpowers/Gemfile`:

```ruby
source "https://rubygems.org"
gem "github-pages", "232", group: :jekyll_plugins
gem "webrick"
```

`.superpowers/_config.local.yml`:

```yaml
theme: jekyll-theme-primer
plugins:
  - jekyll-feed
  - jekyll-default-layout
  - jekyll-optional-front-matter
  - jekyll-relative-links
  - jekyll-titles-from-headings
  - jekyll-readme-index
  - jekyll-seo-tag
  - jekyll-redirect-from
relative_links:
  enabled: true
exclude:
  - docs
github:
  private: true
```

Comandos:

```bash
export BUNDLE_GEMFILE=$PWD/.superpowers/Gemfile
bundle exec jekyll build --config _config.yml,.superpowers/_config.local.yml -d .superpowers/_site
bundle exec jekyll serve --config _config.yml,.superpowers/_config.local.yml -d .superpowers/_site --port 4000
```

Las páginas quedan en `http://localhost:4000/material/pilas-apunte.html`. El build no debe imprimir líneas con `Error`.
