import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cartSummary, changeQuantity, filterProducts } from './shop.mjs';

const products = [
  { id: 'cake', name: 'Шоколадный торт', seller: 'BakeU', category: 'Торты', price: 45000 },
  { id: 'bread', name: 'Хлеб', seller: 'Anhor', category: 'Хлеб', price: 3400 },
];

test('search matches product or seller without bypassing the selected category', () => {
  assert.deepEqual(filterProducts(products, 'Все', ' ANHOR '), [products[1]]);
  assert.deepEqual(filterProducts(products, 'Торты', 'anhor'), []);
  assert.deepEqual(filterProducts(products, 'Торты', 'ТОРТ'), [products[0]]);
});

test('repeated quantities produce a total and decrementing to zero removes a line', () => {
  const first = changeQuantity({}, 'cake', 1);
  const second = changeQuantity(first, 'cake', 1);
  const cart = changeQuantity(second, 'bread', 1);
  assert.deepEqual(first, { cake: 1 });
  assert.equal(cartSummary(products, cart).total, 93400);
  assert.equal(cartSummary(products, cart).count, 3);
  assert.deepEqual(changeQuantity(cart, 'bread', -1), { cake: 2 });
  assert.deepEqual(changeQuantity({ bread: 99 }, 'bread', 1), { bread: 99 });
});
