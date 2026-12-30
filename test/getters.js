const assert = require('node:assert/strict');
const {serialize, deserialize, default: clone} = require('../cjs');
const {stringify, parse} = require('../cjs/json');

const routes = [
  value => deserialize(serialize(value)),
  value => deserialize(serialize(value, {lossy: true})),
  value => deserialize(serialize(value, {json: true})),
  value => clone(value, {lossy: true}),
  value => clone(value, {json: true}),
  value => parse(stringify(value))
];

for (const copy of routes) {
  let reads = 0;
  const values = [{name: 'first'}, {name: 'second'}];
  const input = {get next() {
    reads++;
    return values.shift();
  }};
  const result = copy(input);
  assert.equal(reads, 1, 'read an enumerable getter once');
  assert.deepEqual(result, {next: {name: 'first'}}, 'clone the first getter value');
  assert.deepEqual(values, [{name: 'second'}], 'leave the next getter value unread');

  let firstRead = true;
  const oneRead = {get value() {
    assert.ok(firstRead, 'do not invoke a one-read getter twice');
    firstRead = false;
    return 42;
  }};
  assert.deepEqual(copy(oneRead), {value: 42}, 'clone a one-read getter');
}

for (const copy of routes.slice(1)) {
  for (const value of [function () {}, Symbol('skip')]) {
    let reads = 0;
    const input = {get skipped() {
      reads++;
      return value;
    }};
    assert.deepEqual(copy(input), {}, 'omit unsupported getter values');
    assert.equal(reads, 1, 'read an omitted getter once');
  }
}
