import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const raiz = new URL('..', import.meta.url);
const yml = readFileSync(new URL('_data/unidades.yml', raiz), 'utf8');
const valores = (clave) => [...yml.matchAll(new RegExp(`^[\\s-]*${clave}: (.+)$`, 'gm'))].map((m) => m[1].trim().replace(/^"|"$/g, ''));

test('cada ruta existe', () => {
  const rutas = valores('ruta');
  assert.equal(rutas.length, 13);
  for (const ruta of rutas) {
    assert.ok(existsSync(new URL(ruta, raiz)), `falta ${ruta}`);
  }
});

test('cada entrega usa AAAA-MM-DD', () => {
  const entregas = valores('entrega');
  assert.equal(entregas.length, 5);
  for (const entrega of entregas) {
    assert.match(entrega, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('los números de unidad van de 0 a 5 en orden', () => {
  assert.deepEqual(valores('numero').map(Number), [0, 1, 2, 3, 4, 5]);
});
