import { parsearEda } from './eda/parser.js';
import { dibujarVista } from './eda/dibujo.js';
import { crearComponente } from './eda/pestanas.js';

function mostrarErrores(bloque, errores) {
  bloque.classList.add('eda-con-errores');
  const contenedor = document.createElement('div');
  contenedor.className = 'eda-errores';
  for (const { linea, mensaje } of errores) {
    const p = document.createElement('p');
    p.textContent = `Línea ${linea} del bloque: ${mensaje}`;
    contenedor.append(p);
  }
  bloque.after(contenedor);
}

export function renderizarBloque(bloque) {
  const { vistas, errores } = parsearEda(bloque.textContent);
  if (errores.length > 0) {
    mostrarErrores(bloque, errores);
    return;
  }
  bloque.replaceWith(crearComponente(vistas, vistas.map(dibujarVista)));
}

function detectarBloques() {
  document.querySelectorAll('div.language-eda').forEach(renderizarBloque);
  document.querySelectorAll('pre > code.language-eda').forEach((codigo) => {
    renderizarBloque(codigo.parentElement);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', detectarBloques);
} else {
  detectarBloques();
}
