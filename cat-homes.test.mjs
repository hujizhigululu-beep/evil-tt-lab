import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cats, validateHome } from './cat-homes.mjs';

for (const cat of cats) {
  const data = JSON.parse(await readFile(new URL('./cat-homes/' + cat.id + '.json', import.meta.url), 'utf8'));
  const first = data.history[0];

  // A room can accumulate versions, but its original starter remains first.
  assert.deepEqual(validateHome(data, cat.id), data.history);
  assert.equal(first.id, 'starter');
  const renovated = { ...first, id: 'test-renovation', title: '装修后' };
  assert.deepEqual(validateHome({ ...data, history: [first, renovated] }, cat.id), [first, renovated]);

  assert.throws(() => validateHome(data, 'wrong'));
  assert.throws(() => validateHome({ ...data, history: [] }, cat.id));
  assert.throws(() => validateHome({ ...data, history: [first, { ...renovated, id: first.id }] }, cat.id));
}
console.log('home tests passed');
