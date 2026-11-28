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

test('enlazada con más de 2 opciones', () => {
  const { vistas, errores } = parsearEda('vista L: enlazada a b | inicio medio final');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].mensaje, 'una enlazada admite hasta 2 opciones');
  assert.deepEqual(vistas, []);
});

test('opción repetida en un arreglo', () => {
  const { errores } = parsearEda('vista A: arreglo a b _ | tope=1 tope=2');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].mensaje, 'opción repetida "tope"');
});

test('opción repetida en una enlazada', () => {
  const { errores } = parsearEda('vista L: enlazada a b | tope tope');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].mensaje, 'opción repetida "tope"');
});

test('nota repetida para la misma vista', () => {
  const { vistas, errores } = parsearEda('vista A: pila a\nnota A: uno\nnota A: dos');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].linea, 3);
  assert.equal(errores[0].mensaje, 'nota repetida "A"');
  assert.deepEqual(vistas, []);
});

test('fines de línea CRLF', () => {
  const { vistas, errores } = parsearEda('vista A: pila a b\r\nvista B: arreglo a _ | tope=1\r\nnota B: x\r\n');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0].elementos, ['a', 'b']);
  assert.deepEqual(vistas[1].opciones, [{ nombre: 'tope', indice: 1 }]);
  assert.equal(vistas[1].nota, 'x');
});

test('barra sin opciones', () => {
  const { vistas, errores } = parsearEda('vista A: arreglo a b |\nvista P: pila a |');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas[0].opciones, []);
  assert.deepEqual(vistas[1].opciones, []);
});

test('índice negativo o no numérico', () => {
  for (const opcion of ['tope=-1', 'tope=x']) {
    const { errores } = parsearEda(`vista A: arreglo a b | ${opcion}`);
    assert.equal(errores.length, 1, opcion);
    assert.equal(errores[0].mensaje, 'el índice de "tope" debe ser un número entero');
  }
});

test('vistas llamadas vista y nota', () => {
  const { vistas, errores } = parsearEda('vista vista: pila a\nvista nota: pila b\nnota nota: hola');
  assert.deepEqual(errores, []);
  assert.deepEqual(vistas.map((v) => v.nombre), ['vista', 'nota']);
  assert.equal(vistas[1].nota, 'hola');
});

test('enlazada con opción con índice', () => {
  const { errores } = parsearEda('vista L: enlazada a b | tope=1');
  assert.equal(errores.length, 1);
  assert.equal(errores[0].mensaje, 'en una enlazada, "tope" no lleva índice');
});
