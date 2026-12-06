import assert from 'node:assert/strict';
import { test } from 'node:test';
import { products } from '../src/products.js';
import { contactMessage, orderMessage, readSelection, selectionKey, whatsappUrl, writeSelection } from '../src/order.js';

function memoryStorage(initial = '{}') {
  const values = new Map([[selectionKey, initial]]);
  return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
}

test('recupera seleção persistente preservando a ordem e remove modelos inválidos ou duplicados', () => {
  const storage = memoryStorage('["luna","obsoleto","cerejas","luna",null]');
  assert.deepEqual(readSelection(storage), ['luna', 'cerejas']);
  writeSelection(['ramos'], storage);
  assert.deepEqual(readSelection(storage), ['ramos']);
});

test('lida com dados locais inválidos ou indisponíveis', () => {
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  assert.deepEqual(readSelection(blocked), []);
  assert.deepEqual(readSelection(memoryStorage('!')), []);
  assert.deepEqual(readSelection(memoryStorage('{}')), []);
  assert.doesNotThrow(() => writeSelection(['ramos'], blocked));
});

test('codifica a lista de modelos e o contato no número oficial', () => {
  const message = orderMessage([products[0], products[3]]);
  const order = new URL(whatsappUrl(message));
  assert.equal(order.origin, 'https://wa.me');
  assert.equal(order.pathname, '/5581994877197');
  assert.equal(order.searchParams.get('text'), message);
  assert.match(message, /• Short Cerejas \(Bordado, Azul claro\)\n• Short Luna \(Liso, Azul claro\)/);
  const contact = new URL(whatsappUrl(contactMessage));
  assert.equal(contact.pathname, order.pathname);
  assert.equal(contact.searchParams.get('text'), contactMessage);
});
