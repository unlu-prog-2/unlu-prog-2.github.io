# AGENTS.md

Sitio web de la cátedra de Programación 2 de la Universidad Nacional de Luján. Cubre dos materias:

- **Programación 2** (plan viejo).
- **EDA 1 — Estructuras de Datos y Algoritmos 1** (plan nuevo).

- URL: https://unlu-prog-2.github.io
- Contenido en español rioplatense (voseo: "podés", "tenés").
- GitHub Pages construye el sitio con Jekyll a partir de `main`. No hay `Gemfile` ni CI propio.

## Estructura

| Ruta | Contenido |
|------|-----------|
| `index.md` | Home: materias, equipo docente, Discord, repositorio plantilla `guia-base`. |
| `guia-prog2.md` | Cronograma de Programación 2. Lista de apuntes y tabla de prácticas con fechas de entrega. |
| `guia-eda1.md` | Cronograma de EDA 1. Cubre solo Repaso a Colas. Árboles, Tablas Hash y Conjuntos corresponden a EDA 2. |
| `material/` | Apuntes teóricos (`<tema>-apunte.md`) y guías de entorno (C, CMake, VS Code, modelo de memoria). |
| `material/git/` | Guías de Git y GitHub. |
| `material/imagenes/` | Capturas de pantalla de las guías de entorno. |
| `practicas/` | Enunciados de prácticas (`TP<n>_<Tema>.md`) y TPs integradores (`TP_<nombre>.md`). |
| `practicas/archivos/` | Archivos de entrada y salida esperada para los TPs. |
| `_includes/head-custom.html` | Carga Mermaid y MathJax en cada página. |
| `assets/js/` | Inicialización de Mermaid y MathJax. Bloque `eda`. |
| `assets/css/` | Tema visual del cuaderno. |
| `_tests/` | Tests de Node del bloque `eda`. Se corren con `node --test "_tests/*.test.mjs"`. |
| `material/scripts/` | Scripts locales de Playwright para capturas. Está en `.gitignore`. No se publica. |

## Convenciones de páginas

- Cada apunte empieza con front matter `title:` y un link de vuelta en la primera línea:

  ```markdown
  ---
  title: TAD Pilas - Operaciones, implementaciones y complejidad
  ---

  [← Volver a Programación II](../guia-prog2.md)
  ```

- Los links internos apuntan al archivo `.md` con ruta relativa. Jekyll los convierte a `.html`.
- Bloques de código con lenguaje explícito: `c`, `bash`, `cmake`, `text`, `mermaid`, `eda`.
- Diagramas: bloques ` ```mermaid `. `assets/js/mermaid-init.js` los renderiza.
- Estructuras de datos en memoria: bloques ` ```eda `. `assets/js/eda.js` los dibuja. La sintaxis está en `docs/superpowers/specs/2026-11-27-estetica-cuaderno-design.md`.
- Fórmulas: MathJax con `$...$` (inline) y `$$...$$` (bloque). Kramdown usa entrada GFM.
- `.editorconfig`: UTF-8, LF, indentación con espacios, newline final. En `.md` no se recortan espacios finales.

## Agregar contenido

- **Apunte nuevo**: crear `material/<tema>-apunte.md`. Agregar el link en la lista de `guia-prog2.md`. Si el tema es de EDA 1, agregarlo también en `guia-eda1.md`.
- **Práctica nueva**: crear `practicas/TP<n>_<Tema>.md`. Agregar la fila en la tabla de prácticas de cada guía que corresponda.
- **Fecha de entrega**: editar la columna "Fecha de entrega" en `guia-prog2.md` y en `guia-eda1.md`. Formato `DD/MM`.

## Contenido de la cátedra

- Los TADs se implementan en C. Los alumnos parten del repositorio plantilla [`unlu-prog-2/guia-base`](https://github.com/unlu-prog-2/guia-base) (CMake + CTest).
- Los apuntes usan los nombres de operaciones de la implementación de cátedra (por ejemplo `p_crear`, `p_apilar`, `te_crear`). Mantener esos nombres al escribir ejemplos.
- El "árbol B+" de la cátedra es un **B Mejorado**, no el B+ clásico de bibliografía. Es un árbol B con redistribución entre hojas hermanas al insertar y préstamo desde ambos hermanos al eliminar. Ver `material/arboles-b-apunte.md`.
- Terminología de árboles B: "página" = nodo, "rama" = hijo. Orden $m$: hasta $m-1$ claves y $m$ ramas por página.

## Verificación

Los tests de Node cubren el bloque `eda`:

```bash
node --test "_tests/*.test.mjs"
```

Para revisar el render, construí el sitio con la configuración local de `.superpowers/` (`Gemfile` y `_config.local.yml`, ignorados por git):

```bash
export BUNDLE_GEMFILE=$PWD/.superpowers/Gemfile
bundle exec jekyll build --config _config.yml,.superpowers/_config.local.yml -d .superpowers/_site
bundle exec jekyll serve --config _config.yml,.superpowers/_config.local.yml -d .superpowers/_site --port 4000
```

Las páginas quedan en `http://localhost:4000/material/pilas-apunte.html`. El build no debe imprimir líneas con `Error`.
