---
title: Cronograma
---

# Cronograma

Fechas de entrega de las prácticas.

<table>
<thead>
<tr><th>Unidad</th><th>Práctica</th><th>Entrega</th></tr>
</thead>
<tbody>
{% for u in site.data.unidades -%}
{% for p in u.practicas -%}
<tr><td>{{ u.numero }} · {{ u.titulo }}</td><td><a href="{{ '/' | append: p.ruta | replace: '.md', '.html' | relative_url }}">{{ p.titulo }}</a></td><td>{% if p.entrega %}{{ p.entrega | date: "%d/%m" }}{% else %}No se entrega{% endif %}</td></tr>
{% endfor -%}
{% endfor -%}
</tbody>
</table>
