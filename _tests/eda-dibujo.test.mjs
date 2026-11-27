import test from 'node:test';
import assert from 'node:assert/strict';
import { parsearEda } from '../assets/js/eda/parser.js';
import { dibujarVista } from '../assets/js/eda/dibujo.js';

function dibujar(linea) {
  const { vistas, errores } = parsearEda(`vista V: ${linea}`);
  assert.deepEqual(errores, []);
  const svg = dibujarVista(vistas[0]);
  assert.equal(/&(?!amp;|lt;|gt;|quot;|#\d+;)/.test(svg), false, 'hay un & sin escapar');
  return svg;
}
const atributo = (tag, nombre) => new RegExp(`${nombre}="([^"]*)"`).exec(tag)?.[1];
const etiquetas = (svg, patron) => svg.match(new RegExp(`<${patron}[^>]*>`, 'g')) ?? [];

test('estructura base del svg', () => {
  const svg = dibujar('pila e1');
  assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /viewBox="0 0 \d+ \d+"/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /^<svg[^>]*>\s*<title>/);
});

test('pila con 3 elementos', () => {
  const svg = dibujar('pila e1 e2 e3');
  assert.match(svg, /<title>[^<]*Pila con 3 elementos\. Tope: e3/);
  const rects = etiquetas(svg, 'rect data-elemento');
  assert.equal(rects.length, 3);
  assert.equal(rects.filter((r) => r.includes('fill="#ffd23f"')).length, 1);
  assert.match(svg, />tope</);
});

test('pila vacía', () => {
  const svg = dibujar('pila');
  assert.match(svg, /<title>[^<]*Pila vacía/);
  assert.match(svg, />tope</);
  assert.match(svg, />NULL</);
});

test('arreglo con celdas libres y tope', () => {
  const svg = dibujar('arreglo e1 e2 e3 _ _ | tope=3');
  for (let i = 0; i < 5; i++) assert.ok(svg.includes(`[${i}]`), `falta [${i}]`);
  assert.equal(etiquetas(svg, 'rect data-celda').length, 5);
  assert.match(svg, />tope = 3</);
});

test('arreglo lleno: la flecha queda a la derecha de la última celda', () => {
  const svg = dibujar('arreglo a b c | tope=3');
  const celda = etiquetas(svg, 'rect data-celda="2"')[0];
  const flecha = etiquetas(svg, 'g data-flecha="tope"')[0];
  assert.ok(Number(atributo(flecha, 'data-x')) > Number(atributo(celda, 'data-x2')));
});

test('arreglo solo con celdas libres', () => {
  const svg = dibujar('arreglo _ _ _');
  assert.equal(etiquetas(svg, 'rect data-celda').length, 3);
  assert.equal(etiquetas(svg, 'text data-elemento').length, 0);
});

test('enlazada con tope', () => {
  const svg = dibujar('enlazada e3 e2 e1 | tope');
  assert.equal(etiquetas(svg, 'rect data-nodo').length, 3);
  assert.equal(etiquetas(svg, '[a-z]+ data-enlace').length, 2);
  assert.match(svg, />NULL</);
  assert.match(svg, />tope</);
});

test('enlazada vacía', () => {
  const svg = dibujar('enlazada | tope');
  assert.match(svg, />tope</);
  assert.match(svg, />NULL</);
  assert.equal(etiquetas(svg, 'rect data-nodo').length, 0);
});

test('enlazada con inicio y final', () => {
  const svg = dibujar('enlazada a b | inicio final');
  assert.match(svg, />inicio</);
  assert.match(svg, />final</);
  const final = etiquetas(svg, 'g data-flecha="final"')[0];
  assert.equal(atributo(final, 'data-nodo'), '1');
});

test('el ancho de la caja crece con el texto', () => {
  const svg = dibujar('pila Juan_Pérez 1000000');
  const caja = etiquetas(svg, 'rect data-elemento="0"')[0];
  assert.ok(Number(atributo(caja, 'width')) >= 110);
});

test('escapa caracteres especiales', () => {
  const svg = dibujar('pila <a> &b');
  assert.ok(svg.includes('&lt;a&gt;'));
  assert.ok(svg.includes('&amp;b'));
});

const raiz = (svg) => etiquetas(svg, 'svg')[0];
const tamanio = (svg) => {
  const [, , ancho, alto] = atributo(raiz(svg), 'viewBox').split(' ').map(Number);
  return { ancho, alto };
};
const rotulos = (svg) => [...svg.matchAll(/<text ([^>]*font-family="Kalam[^>]*)>([^<]*)<\/text>/g)]
  .map(([, atributos, contenido]) => ({ x: Number(atributo(atributos, 'x')), anchor: atributo(atributos, 'text-anchor'), contenido }));

test('el svg mide lo mismo que su viewBox', () => {
  for (const linea of ['pila e1 e2 e3', 'pila', 'arreglo e1 e2 e3 _ _ | tope=3', 'enlazada e3 e2 e1 | tope', 'enlazada | tope']) {
    const svg = dibujar(linea);
    const { ancho, alto } = tamanio(svg);
    assert.equal(atributo(raiz(svg), 'width'), String(ancho), linea);
    assert.equal(atributo(raiz(svg), 'height'), String(alto), linea);
  }
});

test('la pila no deja margen sobrante a la derecha', () => {
  const svg = dibujar('pila e1 e2 e3');
  const caja = etiquetas(svg, 'rect data-elemento="0"')[0];
  const finCaja = Number(atributo(caja, 'x')) + Number(atributo(caja, 'width'));
  assert.ok(tamanio(svg).ancho <= finCaja + 130);
});

test('arreglo y enlazada usan el ancho real del contenido', () => {
  assert.ok(tamanio(dibujar('arreglo a b | tope=1')).ancho < 300);
  assert.ok(tamanio(dibujar('enlazada a | tope')).ancho < 300);
});

test('los rótulos largos no se cortan en los bordes', () => {
  for (const linea of ['arreglo a b | indice_muy_largo=0', 'arreglo a b | indice_muy_largo=2', 'enlazada a | primer_nodo_de_la_lista ultimo_nodo_de_la_lista']) {
    const svg = dibujar(linea);
    const { ancho } = tamanio(svg);
    for (const r of rotulos(svg)) {
      const medio = r.contenido.length * 5;
      assert.equal(r.anchor, 'middle', linea);
      assert.ok(r.x - medio >= 0, `${linea}: "${r.contenido}" se corta a la izquierda`);
      assert.ok(r.x + medio <= ancho, `${linea}: "${r.contenido}" se corta a la derecha`);
    }
  }
});

test('arreglo con dos opciones en la misma celda: un solo rótulo', () => {
  const svg = dibujar('arreglo _ _ _ | frente=0 final=0');
  assert.equal(etiquetas(svg, 'g data-flecha').length, 1);
  assert.deepEqual(rotulos(svg).map((r) => r.contenido), ['frente, final = 0']);
  assert.match(svg, /<title>[^<]*frente = 0\. final = 0/);
});

test('arreglo con opciones en celdas distintas: un rótulo por opción', () => {
  const svg = dibujar('arreglo a b _ | frente=0 final=2');
  assert.equal(etiquetas(svg, 'g data-flecha').length, 2);
  assert.deepEqual(rotulos(svg).map((r) => r.contenido), ['frente = 0', 'final = 2']);
});
