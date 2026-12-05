const test = require('node:test')
const assert = require('node:assert')
const { cleanValue, cleanFilename, cleanTitle } = require('../lib/clean')

test('cleanTitle strips disc counts', () => {
    assert.strictEqual(cleanTitle('Final Fantasy VII -  [ 3 DISCS ]'), 'Final Fantasy VII')
    assert.strictEqual(cleanTitle('Metal Gear Solid [ 2 Discs ]'), 'Metal Gear Solid')
    assert.strictEqual(cleanTitle(''), null)
})

test('cleanTitle applies overrides', () => {
    assert.strictEqual(cleanTitle('Saga Frontier'), 'SaGa Frontier')
    assert.strictEqual(cleanTitle('Ghost in the shell'), 'Ghost in the Shell')
})

test('cleanValue', () => {
    assert.strictEqual(cleanValue(' The "Best" Game '), "The 'Best' Game")
    assert.strictEqual(cleanValue('Fifa 99'), 'FIFA 99')
    assert.strictEqual(cleanValue(3), 3)
})

test('cleanFilename', () => {
    assert.strictEqual(cleanFilename('What?'), 'What')
})
