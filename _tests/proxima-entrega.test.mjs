import test from 'node:test';
import assert from 'node:assert/strict';
import { fechaLocal, proximaEntrega } from '../assets/js/proxima-entrega.js';

const entregas = [
  { titulo: 'A', entrega: '2026-04-17' },
  { titulo: 'B', entrega: '2026-05-29' },
  { titulo: 'C', entrega: '2026-05-29' },
];

test('hoy igual a una entrega la devuelve', () => {
  assert.equal(proximaEntrega(entregas, '2026-04-17').titulo, 'A');
});

test('devuelve la siguiente futura', () => {
  assert.equal(proximaEntrega(entregas, '2026-04-18').titulo, 'B');
});

test('empate devuelve la primera de la lista', () => {
  assert.equal(proximaEntrega(entregas, '2026-05-01').titulo, 'B');
});

test('sin futuras devuelve null', () => {
  assert.equal(proximaEntrega(entregas, '2026-06-06'), null);
});

test('lista vacía devuelve null', () => {
  assert.equal(proximaEntrega([], '2026-01-01'), null);
});

test('fechaLocal usa la hora local', () => {
  assert.equal(fechaLocal(new Date(2026, 4, 29, 23, 30)), '2026-05-29');
  assert.equal(fechaLocal(new Date(2026, 0, 5, 0, 10)), '2026-01-05');
});
