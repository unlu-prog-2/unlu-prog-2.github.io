import test from 'node:test';
import assert from 'node:assert/strict';
import { parsearEda } from '../assets/js/eda/parser.js';

test('ejemplo del spec', () => {
  const { vistas, errores } = parsearEda(`
vista Abstracta [TAD]: pila e1 e2 e3
vista Arreglo [pilas_arreglos.c]: arreglo e1 e2 e3 _ _ | tope=3
vista Punteros [pilas_punteros.c]: enlazada e3 e2 e1 | tope
nota Punteros: Cada nodo vive suelto en el heap.
`);
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0], { nombre: 'Abstracta', etiqueta: 'TAD', tipo: 'pila', elementos: ['e1','e2','e3'], opciones: [], nota: null });
  assert.deepEqual(vistas[1].elementos, ['e1','e2','e3', null, null]);
  assert.deepEqual(vistas[1].opciones, [{ nombre: 'tope', indice: 3 }]);
  assert.deepEqual(vistas[2].opciones, [{ nombre: 'tope', indice: null }]);
  assert.equal(vistas[2].nota, 'Cada nodo vive suelto en el heap.');
});

test('vista sin etiqueta ni elementos', () => {
  const { vistas, errores } = parsearEda('vista V: pila');
  assert.deepEqual(errores, []);
  assert.equal(vistas[0].etiqueta, null);
  assert.deepEqual(vistas[0].elementos, []);
});

test('arreglo con dos opciones en orden', () => {
  const { vistas, errores } = parsearEda('vista Cola: arreglo a b _ | frente=0 final=2');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0].opciones, [{ nombre: 'frente', indice: 0 }, { nombre: 'final', indice: 2 }]);
});

test('enlazada con dos opciones', () => {
  const { vistas, errores } = parsearEda('vista L: enlazada a b c | inicio final');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0].opciones, [{ nombre: 'inicio', indice: null }, { nombre: 'final', indice: null }]);
});

test('indice igual a la cantidad de celdas es valido', () => {
  const { errores } = parsearEda('vista A: arreglo a b c | tope=3');
  assert.deepEqual(errores, []);
});

test('indice fuera del arreglo', () => {
  const { vistas, errores } = parsearEda('vista A: arreglo a b c | tope=4');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].linea, 1);
  assert.match(errores[0].mensaje, /tope=4/);
  assert.match(errores[0].mensaje, /fuera del arreglo/);
  assert.deepEqual(vistas, []);
});

test('arreglo sin indice', () => {
  const { errores } = parsearEda('vista A: arreglo a b | tope');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].mensaje, 'en un arreglo, "tope" necesita un índice (tope=N)');
});

test('pila no admite opciones', () => {
  const { errores } = parsearEda('vista P: pila a b | tope');
  assert.equal(errores.length, 1);
  assert.match(errores[0].mensaje, /pila no admite opciones/);
});

test('tipo desconocido', () => {
  const { errores } = parsearEda('vista X: cola a b');
  assert.match(errores[0].mensaje, /tipo desconocido "cola"/);
});

test('falta el dos puntos', () => {
  const { errores } = parsearEda('vista X pila a');
  assert.match(errores[0].mensaje, /formato esperado/);
});

test('linea que no empieza con vista ni nota', () => {
  const { errores } = parsearEda('hola mundo');
  assert.match(errores[0].mensaje, /la línea debe empezar con "vista" o "nota"/);
});

test('vista repetida', () => {
  const { errores } = parsearEda('vista A: pila a\nvista A: pila b');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].linea, 2);
  assert.match(errores[0].mensaje, /vista repetida "A"/);
});

test('nota de una vista inexistente', () => {
  const { errores } = parsearEda('vista A: pila a\nnota B: x');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].linea, 2);
  assert.match(errores[0].mensaje, /no existe la vista "B"/);
});

test('texto vacio', () => {
  const { vistas, errores } = parsearEda('');
  assert.deepEqual(vistas, []);
  assert.equal(errores.length, 1);
  assert.equal(errores[0].linea, 1);
  assert.match(errores[0].mensaje, /el bloque no tiene vistas/);
});

test('errores multiples', () => {
  const { vistas, errores } = parsearEda('vista A: pila a\nhola\nvista B: cola x\n\nnota Z: y');
  assert.deepEqual(errores.map(e => e.linea), [2, 3, 5]);
  assert.deepEqual(vistas, []);
});

test('caracteres especiales se guardan literales', () => {
  const { vistas, errores } = parsearEda('vista A: pila <a> &b');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0].elementos, ['<a>', '&b']);
});
