import assert from 'node:assert/strict';
import { test } from 'node:test';
import { glassPosition } from './glassMotion.mjs';

test('glass indicator follows the finger between tab centers', () => {
  assert.equal(glassPosition(29, 60, 5).offset, 29);
  assert.equal(glassPosition(29, 60, 5).index, 0);
  assert.equal(glassPosition(31, 60, 5).index, 1);
  assert.ok(glassPosition(29, 60, 5).scale > glassPosition(0, 60, 5).scale);
});

test('overscroll stretches gently and never changes beyond the edge tab', () => {
  assert.equal(glassPosition(-60, 60, 5).index, 0);
  assert.ok(glassPosition(-60, 60, 5).offset > -6);
  assert.equal(glassPosition(1000, 60, 5).index, 4);
  assert.ok(glassPosition(1000, 60, 5).scale < 1.4);
});
