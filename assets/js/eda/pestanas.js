let contador = 0;

function crear(etiqueta, clase, atributos = {}) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  for (const [clave, valor] of Object.entries(atributos)) el.setAttribute(clave, valor);
  return el;
}

function crearPanel(vista, svg, atributos) {
  const panel = crear('div', 'eda-panel', atributos);
  panel.innerHTML = svg;
  if (vista.nota) {
    const nota = crear('p', 'eda-nota');
    nota.textContent = vista.nota;
    panel.append(nota);
  }
  return panel;
}

export function crearComponente(vistas, svgs) {
  const raiz = crear('div', 'eda');
  const caja = crear('div', 'eda-caja');
  raiz.append(caja);

  if (vistas.length === 1) {
    caja.append(crearPanel(vistas[0], svgs[0], {}));
    return raiz;
  }

  const base = `eda-${contador++}`;
  const lista = crear('div', 'eda-pestanas', { role: 'tablist' });
  const pestanas = [];
  const paneles = [];

  function activar(indice, enfocar) {
    pestanas.forEach((pestana, i) => {
      const activa = i === indice;
      pestana.setAttribute('aria-selected', String(activa));
      pestana.tabIndex = activa ? 0 : -1;
      paneles[i].hidden = !activa;
    });
    if (enfocar) pestanas[indice].focus();
  }

  vistas.forEach((vista, i) => {
    const pestana = crear('button', 'eda-pestana', {
      type: 'button',
      role: 'tab',
      id: `${base}-pestana-${i}`,
      'aria-controls': `${base}-panel-${i}`,
    });
    pestana.append(document.createTextNode(vista.nombre));
    if (vista.etiqueta) {
      const small = document.createElement('small');
      small.textContent = vista.etiqueta;
      pestana.append(small);
    }
    pestana.addEventListener('click', () => activar(i, false));
    pestana.addEventListener('keydown', (evento) => {
      const paso = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
      if (!paso) return;
      evento.preventDefault();
      activar((i + paso + vistas.length) % vistas.length, true);
    });
    pestanas.push(pestana);
    lista.append(pestana);
    paneles.push(crearPanel(vista, svgs[i], {
      role: 'tabpanel',
      tabindex: '0',
      id: `${base}-panel-${i}`,
      'aria-labelledby': `${base}-pestana-${i}`,
    }));
  });

  caja.append(lista, ...paneles);
  activar(0, false);
  return raiz;
}
