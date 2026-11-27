const TINTA = '#1d1d1f';
const RESALTADO = '#ffd23f';
const SECUNDARIO = '#5b5649';
const LIBRE = '#b9b2a3';
const ANCHO_CARACTER = 9;
const MARGEN_CELDA = 10;
const ALTO_CELDA = 40;
const ANCHO_MINIMO_CELDA = 56;
const SOMBRA = 5;

function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function anchoTexto(texto) {
  return texto.length * ANCHO_CARACTER + 2 * MARGEN_CELDA;
}

function caja(x, y, ancho, alto, relleno, atributos = '') {
  return `<rect x="${x + SOMBRA}" y="${y + SOMBRA}" width="${ancho}" height="${alto}" rx="6" fill="${TINTA}"/>`
    + `<rect ${atributos} x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="6" fill="${relleno}" stroke="${TINTA}" stroke-width="2.2"/>`;
}

function texto(x, y, contenido, extra = '') {
  return `<text x="${x}" y="${y}" font-family="JetBrains Mono, monospace" font-size="16" text-anchor="middle" fill="${TINTA}" ${extra}>${escapar(contenido)}</text>`;
}

function elementoLibre(x, y) {
  return `<text x="${x}" y="${y}" font-family="JetBrains Mono, monospace" font-size="16" text-anchor="middle" fill="${LIBRE}">–</text>`;
}

function rotulo(x, y, contenido, anchor = 'middle') {
  return `<text x="${x}" y="${y}" font-family="Kalam, cursive" font-weight="700" font-size="19" text-anchor="${anchor}" fill="${TINTA}">${escapar(contenido)}</text>`;
}

function flechaCurva(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const c1x = x1 + dx * 0.1;
  const c1y = y1 + dy * 0.6;
  const c2x = x2 - dx * 0.5;
  const c2y = y2 - dy * 0.1;
  let tx = x2 - c2x;
  let ty = y2 - c2y;
  const largo = Math.hypot(tx, ty) || 1;
  tx /= largo;
  ty /= largo;
  const punta = 9;
  const ala = 5.5;
  const bx = x2 - tx * punta;
  const by = y2 - ty * punta;
  const ax = bx - ty * ala;
  const ay = by + tx * ala;
  const cx = bx + ty * ala;
  const cy = by - tx * ala;
  const f = (n) => Math.round(n * 10) / 10;
  return `<path d="M${f(x1)} ${f(y1)} C ${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(x2)} ${f(y2)}"/>`
    + `<path d="M${f(ax)} ${f(ay)} L${f(x2)} ${f(y2)} L${f(cx)} ${f(cy)}"/>`;
}

function grupoFlecha(atributos, trazo) {
  return `<g ${atributos} stroke="${TINTA}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${trazo}</g>`;
}

function envolver(titulo, ancho, alto, cuerpo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="100%" role="img">`
    + `<title>${escapar(titulo)}</title>${cuerpo}</svg>`;
}

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

function dibujarPila(vista) {
  const { elementos } = vista;
  const n = elementos.length;
  const ancho = Math.max(130, ...elementos.map((e) => anchoTexto(e)));
  const x = 40;
  const paso = ALTO_CELDA + 4;
  const y0 = 40;
  const anchoSvg = x + ancho + 200;
  const alto = Math.max(130, y0 + Math.max(n, 1) * paso + 30);
  let cuerpo = '';
  elementos.slice().reverse().forEach((valor, i) => {
    const indice = n - 1 - i;
    const y = y0 + i * paso;
    const relleno = i === 0 ? RESALTADO : '#fff';
    cuerpo += caja(x, y, ancho, ALTO_CELDA, relleno, `data-elemento="${indice}"`);
    cuerpo += texto(x + ancho / 2, y + 26, valor);
  });
  const yTope = y0 + ALTO_CELDA / 2;
  const xRotulo = x + ancho + 60;
  if (n === 0) {
    cuerpo += `<text x="${x + ancho / 2}" y="${yTope + 5}" font-family="JetBrains Mono, monospace" font-size="14" text-anchor="middle" fill="${SECUNDARIO}">NULL</text>`;
  }
  cuerpo += grupoFlecha('data-flecha="tope"', flechaCurva(xRotulo, y0 + 12, x + ancho + 6, yTope));
  cuerpo += rotulo(xRotulo + 6, y0 + 8, 'tope', 'start');
  const titulo = n === 0
    ? 'Pila vacía'
    : `Pila con ${plural(n, 'elemento', 'elementos')}. Tope: ${elementos[n - 1]}`;
  return envolver(titulo, anchoSvg, alto, cuerpo);
}

function dibujarArreglo(vista) {
  const { elementos, opciones } = vista;
  const x0 = 35;
  const yIndice = 52;
  const yCelda = 62;
  let x = x0;
  const celdas = elementos.map((valor, i) => {
    const ancho = Math.max(ANCHO_MINIMO_CELDA, valor === null ? 0 : anchoTexto(valor));
    const celda = { valor, i, x, ancho, x2: x + ancho };
    x += ancho;
    return celda;
  });
  const finalCeldas = x;
  let cuerpo = '';
  cuerpo += `<rect x="${x0 + SOMBRA}" y="${yCelda + SOMBRA}" width="${Math.max(finalCeldas - x0, 1)}" height="${ALTO_CELDA}" rx="6" fill="${TINTA}"/>`;
  cuerpo += `<rect x="${x0}" y="${yCelda}" width="${Math.max(finalCeldas - x0, 1)}" height="${ALTO_CELDA}" rx="6" fill="#fff" stroke="${TINTA}" stroke-width="2.2"/>`;
  for (const c of celdas) {
    const relleno = c.valor === null ? 'none' : '#fff';
    cuerpo += `<rect data-celda="${c.i}" data-x2="${c.x2}" x="${c.x}" y="${yCelda}" width="${c.ancho}" height="${ALTO_CELDA}" fill="${relleno}" stroke="${TINTA}" stroke-width="2.2"/>`;
    cuerpo += `<text x="${c.x + c.ancho / 2}" y="${yIndice}" font-family="JetBrains Mono, monospace" font-size="12" text-anchor="middle" fill="${SECUNDARIO}">[${c.i}]</text>`;
    cuerpo += c.valor === null
      ? elementoLibre(c.x + c.ancho / 2, yCelda + 26)
      : texto(c.x + c.ancho / 2, yCelda + 26, c.valor, `data-elemento="${c.i}"`);
  }
  const yBase = yCelda + ALTO_CELDA;
  opciones.forEach((opcion, k) => {
    const destino = celdas[opcion.indice];
    const xFlecha = destino
      ? destino.x + destino.ancho / 2
      : (celdas.length ? celdas[celdas.length - 1].x2 : x0) + ANCHO_MINIMO_CELDA / 2;
    const yRotulo = yBase + 62 + k * 26;
    const trazo = `<path d="M${xFlecha} ${yRotulo - 22} L${xFlecha} ${yBase + 12}"/>`
      + `<path d="M${xFlecha - 6} ${yBase + 20} L${xFlecha} ${yBase + 11} L${xFlecha + 6} ${yBase + 20}"/>`;
    cuerpo += grupoFlecha(`data-flecha="${escapar(opcion.nombre)}" data-x="${xFlecha}"`, trazo);
    cuerpo += rotulo(xFlecha, yRotulo, `${opcion.nombre} = ${opcion.indice}`);
  });
  const ancho = Math.max(520, finalCeldas + ANCHO_MINIMO_CELDA + 40);
  const alto = yBase + 62 + Math.max(opciones.length, 1) * 26 + 10;
  const ocupadas = elementos.filter((e) => e !== null).length;
  const titulo = `Arreglo de ${plural(elementos.length, 'celda', 'celdas')}, ${plural(ocupadas, 'ocupada', 'ocupadas')}`
    + opciones.map((o) => `. ${o.nombre} = ${o.indice}`).join('');
  return envolver(titulo, ancho, alto, cuerpo);
}

function dibujarEnlazada(vista) {
  const { elementos, opciones } = vista;
  const n = elementos.length;
  const zonaPuntero = 50;
  const separacion = 50;
  const yNodo = 80;
  const alto = ALTO_CELDA + 6;
  const x0 = 40;
  let x = x0;
  const nodos = elementos.map((valor, i) => {
    const datos = Math.max(ANCHO_MINIMO_CELDA, anchoTexto(valor));
    const nodo = { valor, i, x, datos, ancho: datos + zonaPuntero };
    x += nodo.ancho + separacion;
    return nodo;
  });
  let cuerpo = '';
  nodos.forEach((nodo, i) => {
    const relleno = i === 0 ? RESALTADO : '#fff';
    cuerpo += caja(nodo.x, yNodo, nodo.ancho, alto, relleno, `data-nodo="${i}"`);
    const divisor = nodo.x + nodo.datos;
    cuerpo += `<path d="M${divisor} ${yNodo} V${yNodo + alto}" stroke="${TINTA}" stroke-width="2.2" fill="none"/>`;
    cuerpo += texto(nodo.x + nodo.datos / 2, yNodo + 28, nodo.valor, `data-elemento="${i}"`);
    const yPuntero = yNodo + alto / 2;
    const xPuntero = divisor + zonaPuntero / 2;
    if (i === n - 1) {
      cuerpo += `<text x="${xPuntero}" y="${yPuntero + 5}" font-family="JetBrains Mono, monospace" font-size="12" text-anchor="middle" fill="${TINTA}">NULL</text>`;
    } else {
      const xFin = nodos[i + 1].x - 4;
      cuerpo += `<circle cx="${xPuntero}" cy="${yPuntero}" r="4" fill="${TINTA}"/>`;
      cuerpo += grupoFlecha(
        `data-enlace="${i}"`,
        `<path d="M${xPuntero} ${yPuntero} L${xFin} ${yPuntero}"/>`
        + `<path d="M${xFin - 8} ${yPuntero - 6} L${xFin} ${yPuntero} L${xFin - 8} ${yPuntero + 6}"/>`,
      );
    }
  });
  if (n === 0) {
    cuerpo += `<text x="${x0 + 30}" y="${yNodo + alto / 2 + 5}" font-family="JetBrains Mono, monospace" font-size="14" text-anchor="middle" fill="${SECUNDARIO}">NULL</text>`;
  }
  opciones.slice(0, 2).forEach((opcion, k) => {
    const indiceNodo = k === 0 ? 0 : n - 1;
    const nodo = nodos[indiceNodo];
    const destinoX = nodo ? nodo.x + Math.min(nodo.datos / 2, 30) : x0 + 30;
    const abajo = k === 1;
    const yDestino = abajo ? yNodo + alto + 6 : yNodo - 6;
    const yOrigen = abajo ? yNodo + alto + 56 : yNodo - 50;
    const xOrigen = destinoX - 20;
    const atributos = `data-flecha="${escapar(opcion.nombre)}"${nodo ? ` data-nodo="${indiceNodo}"` : ''}`;
    cuerpo += grupoFlecha(atributos, flechaCurva(xOrigen + 12, yOrigen + (abajo ? -8 : 6), destinoX, yDestino));
    cuerpo += rotulo(xOrigen, abajo ? yOrigen + 14 : yOrigen - 2, opcion.nombre, 'middle');
  });
  const ancho = Math.max(520, x - separacion + 40);
  const altoSvg = yNodo + alto + 80;
  const titulo = n === 0
    ? 'Lista enlazada vacía'
    : `Lista enlazada con ${plural(n, 'nodo', 'nodos')}. Primero: ${elementos[0]}`;
  return envolver(titulo, ancho, altoSvg, cuerpo);
}

export function dibujarVista(vista) {
  if (vista.tipo === 'pila') return dibujarPila(vista);
  if (vista.tipo === 'arreglo') return dibujarArreglo(vista);
  return dibujarEnlazada(vista);
}
