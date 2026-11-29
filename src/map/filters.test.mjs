import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceKm, mapResults } from './filters.mjs';

const center = { lat: 41.3128, lng: 69.279 };
const shops = [
  { id: 'near', name: 'BakeU', seller: 'Bakery', price: 7000, rating: 4.7, lat: 41.314, lng: 69.280 },
  { id: 'far', name: 'Торт', seller: 'Sweet Home', price: 5000, rating: 5, lat: 41.4128, lng: 69.279 },
];

test('distance and radius separate nearby shops from other listings', () => {
  assert.equal(distanceKm(center, center), 0);
  assert.ok(distanceKm(center, shops[1]) > 11);
  const results = mapResults(shops, { query: '', position: center, near: true, radius: 1, sort: 'distance' });
  assert.deepEqual(results.map(({ id }) => id), ['near']);
});

test('seller search and ordering work independently of location permission', () => {
  assert.deepEqual(mapResults(shops, { query: ' SWEET ', sort: 'rating' }).map(({ id }) => id), ['far']);
  assert.deepEqual(mapResults(shops, { query: '', sort: 'price' }).map(({ id }) => id), ['far', 'near']);
});
