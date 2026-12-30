const assert = require('node:assert/strict');
const {serialize, deserialize} = require('../cjs');
const {parse, stringify} = require('../cjs/json');

for (const original of [
  new BigInt64Array([-9223372036854775808n, 0n, 1n]),
  new BigUint64Array([18446744073709551615n])
]) {
  assert.deepEqual(parse(stringify(original)), original);
  assert.deepEqual(deserialize(serialize(original)), original);
}
