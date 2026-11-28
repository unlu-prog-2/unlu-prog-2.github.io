# Navegación por unidades para el sitio de EDA 1

## Objetivo

El sitio dicta una sola materia, EDA 1. La home recibe a quien llega por primera vez y también lleva directo al material a quien vuelve. Cada página del sitio tiene navegación propia.

Fuera de alcance:

- Animar el dibujo de la bienvenida.
- Cambiar el contenido de los apuntes y de las prácticas.
- Las prácticas sin enlace `TP_EjReposicionados.md` y `TP_sopa_de_letras.md`.

## Unidades

La unidad agrupa un tema con sus apuntes, sus prácticas y sus fechas de entrega. El número de unidad coincide con el número de práctica.

| Unidad | Apuntes | Prácticas | Entrega |
|--------|---------|-----------|---------|
| 0 · Repaso de C | `material/modelo-de-memoria-c.md` | `practicas/TP0_Repaso.md` | No se entrega |
| 1 · Recursividad | `material/backtracking-introduccion.md` | `practicas/TP1_Recursividad.md`<br>`practicas/TP_ruta_de_rescate.md` | 17/04<br>24/04 |
| 2 · TADs y complejidad | `material/complejidad-algoritmica-introduccion.md` | `practicas/TP2_TADs.md` | No se entrega |
| 3 · Listas | `material/listas-apunte.md` | `practicas/TP3_Listas.md` | 22/05 |
| 4 · Pilas | `material/pilas-apunte.md` | `practicas/TP4_Pilas.md` | 29/05 |
| 5 · Colas | `material/colas-apunte.md` | `practicas/TP5_Colas.md` | 05/06 |

Las fechas son las de 2026. La cátedra las cambia para 2027 en `_data/unidades.yml`.

## Datos

`_data/unidades.yml` es la única fuente de las unidades. La home, el cronograma, la miga de pan y los links de unidad anterior y siguiente leen ese archivo.

```yaml
- numero: 4
  titulo: Pilas
  apuntes:
    - titulo: TAD Pilas
      ruta: material/pilas-apunte.md
  practicas:
    - titulo: Práctica 4 - Pilas
      ruta: practicas/TP4_Pilas.md
      entrega: 2026-05-29
```

- `entrega` usa formato ISO `AAAA-MM-DD`. Sin `entrega`, la práctica no se entrega.
- `ruta` es la ruta del `.md` desde la raíz del repositorio.

## Páginas

| Página | Archivo | Contenido |
|--------|---------|-----------|
| Home | `index.md` | Bienvenida, "Empezá por acá", próxima entrega, tarjetas de unidades, homenaje a Pablo Chale. |
| Cronograma | `cronograma.md` | Tabla con todas las prácticas y sus fechas de entrega. |
| Entorno | `entorno.md` | Guías de C y CMake, VS Code y Git. Pasos para crear el repositorio del equipo desde `guia-base`. |
| Cátedra | `catedra.md` | Equipo docente y Discord. |

- `guia-eda1.md` se borra. El plugin `jekyll-redirect-from` envía `/guia-eda1.html` a la home.
- Las guías de entorno (`material/configuracion-*.md` y `material/git/`) no cambian de lugar.

### Home

1. Título de la materia con el resaltado amarillo.
2. Bienvenida: dos párrafos sobre qué enseña la materia y cómo es la cursada. Al costado, un bloque `eda` estático de una pila. Un link lleva a Cátedra. El texto es un borrador que la cátedra revisa.
3. "Empezá por acá", con tres pasos numerados:
   1. Armá tu entorno: link a Entorno.
   2. Creá el repositorio de tu equipo: link a la sección `guia-base` de Entorno.
   3. Sumate al Discord: link al servidor.
4. Recuadro "Próxima entrega" con la primera práctica cuya fecha es igual o posterior a hoy. Un script calcula la fecha en el navegador. Si no hay fechas futuras, el recuadro no se muestra.
5. Tarjetas de unidades. Cada tarjeta muestra el número, el título, los apuntes y las prácticas con su fecha. En pantallas angostas las tarjetas forman una sola columna.
6. Homenaje a Pablo Chale, con el texto y la foto actuales.

## Layout

`_layouts/default.html` reemplaza el layout del tema Primer. Conserva el `<head>`, `{% seo %}`, `style.css`, `head-custom.html` y `anchor-js`. Agrega tres includes:

- `_includes/nav.html`: barra superior fija con "EDA 1" a la izquierda y los links Unidades, Cronograma, Entorno y Cátedra. "Unidades" lleva a las tarjetas de la home. A 400 px los links pasan a una segunda línea.
- `_includes/miga.html`: solo en páginas de una unidad. Muestra `EDA 1 › 4 · Pilas › Apunte | Práctica`. "Apunte" y "Práctica" enlazan a las páginas de esa unidad. La página actual va sin link.
- `_includes/unidad-pie.html`: solo en páginas de una unidad. Muestra links a la unidad anterior y a la siguiente. Cada link lleva a la primera página de esa unidad.

El layout busca la unidad de la página comparando `page.path` con las `ruta` de `_data/unidades.yml`.

- El layout no muestra el `h1` con el título del sitio. La barra lo reemplaza.
- Los apuntes pierden su línea `[← Volver a EDA 1](../guia-eda1.md)`. La miga de pan la reemplaza.
- Los estilos de la barra, la miga, el pie, las tarjetas y el recuadro van en `assets/css/cuaderno.css`.

## Errores

- Si una `ruta` de `_data/unidades.yml` no existe, un test de Node falla.
- Sin JavaScript, el recuadro "Próxima entrega" no se muestra. El resto del sitio funciona.

## Verificación

- Un test de Node lee `_data/unidades.yml` y verifica que cada `ruta` exista en el repositorio.
- Un test de Node verifica la función que elige la próxima entrega: fecha de hoy, fecha futura, sin fechas futuras y práctica sin entrega.
- Build local y capturas con Playwright a 1280 px y 400 px de: home, cronograma, entorno, cátedra, `material/pilas-apunte.md` y `practicas/TP4_Pilas.md`.
- `/guia-eda1.html` lleva a la home.
- La consola del navegador no muestra errores en esas páginas.
- `AGENTS.md` describe `_data/unidades.yml` y cómo agregar un apunte o una práctica.
