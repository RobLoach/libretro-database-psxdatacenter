const test = require('node:test')
const assert = require('node:assert')
const { cleanValue, cleanFilename, cleanTitle } = require('../lib/clean')

test('cleanTitle strips disc counts', () => {
    assert.strictEqual(cleanTitle('Final Fantasy VII -  [ 3 DISCS ]'), 'Final Fantasy VII')
    assert.strictEqual(cleanTitle('Metal Gear Solid [ 2 Discs ]'), 'Metal Gear Solid')
    assert.strictEqual(cleanTitle('Giren no Yabou (Gundam The Best)\u00a0 -\u00a0 [2 DISCS]'), 'Giren no Yabou (Gundam The Best)')
    assert.strictEqual(cleanTitle('Riven 4 DISCS'), 'Riven')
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
    assert.strictEqual(cleanValue(undefined), undefined)
    assert.strictEqual(cleanValue('A  "B"\t\t"C"   D'), "A 'B' 'C' D")
})

test('cleanFilename', () => {
    assert.strictEqual(cleanFilename('What?'), 'What')
    assert.strictEqual(cleanFilename('Who? What? Where?'), 'Who What Where')
    assert.strictEqual(cleanFilename('007: The World is Not Enough (USA)'), '007 - The World is Not Enough (USA)')
    assert.strictEqual(cleanFilename('A: B: C* D/E'), 'A - B - C DE')
})

test('cleanTitle fixes official titles from detail pages', () => {
    assert.strictEqual(cleanTitle('007 - Tomorrow never dies'), '007 - Tomorrow Never Dies')
})
