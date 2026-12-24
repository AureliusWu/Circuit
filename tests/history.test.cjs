const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { filterHistory, historySpeakers, prepareHistory, searchHistory } = require(path.join(process.env.CIRCUIT_TEST_BUILD, 'game/history.js'));

test('read-record search normalizes D3 and intersects speaker, text and location without changing identities', () => {
  const rows = [Object.freeze({ text: '钥匙响了。' }), Object.freeze({ speaker: '季宁', text: '三号接收口 Ｄ３', context: '旧通信间', clip: 'original-voice' })];
  assert.equal(filterHistory(rows, ' d3\n旧通信间 ', '季宁')[0], rows[1]);
  assert.deepEqual(filterHistory(rows, 'D3', '旁白'), []);
  assert.deepEqual(historySpeakers(rows), ['旁白', '季宁']);
  assert.deepEqual(filterHistory([rows[0]], '三号'), []);
  assert.deepEqual(filterHistory([rows[1], rows[1]], 'd3'), [rows[1], rows[1]]);
});

test('the search index reads only the supplied visits once across successive queries', () => {
  let reads = 0;
  const line = { speaker: '季宁', get text() { reads++; return 'Ｄ３  接收口'; }, context: '旧通信间' };
  const index = prepareHistory([{ text: '钥匙响了。' }, line, line]);
  assert.equal(reads, 2);
  assert.deepEqual(searchHistory(index, 'd3 旧通信', '季宁').map(row => row.index), [1, 2]);
  assert.equal(searchHistory(index, '接收口')[1].entry, line);
  assert.deepEqual(searchHistory(index, 'Ｄ３', '旁白'), []);
  assert.equal(searchHistory(index, '', '旁白')[0].index, 0);
  assert.equal(searchHistory(index).length, 3);
  assert.equal(reads, 2);
});
