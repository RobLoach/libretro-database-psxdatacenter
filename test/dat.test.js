const test = require('node:test')
const assert = require('node:assert')
const { version, header, datEntry } = require('../lib/dat')

test('version', () => {
    assert.strictEqual(version(new Date(2026, 11, 5)), '2026.12.5')
})

test('header', () => {
    assert.strictEqual(header('Sony - PlayStation', '2026.12.5', 'https://example.com'), 'clrmamepro (\n\tname "Sony - PlayStation"\n\tdescription "Sony - PlayStation"\n\tversion "2026.12.5"\n\thomepage "https://example.com"\n)\n')
})

test('datEntry', () => {
    const out = datEntry({ name: '007: The World is Not Enough (USA)', serial: 'SLUS-01272', region: 'USA', developer: 'Black Ops Entertainment', users: 1, genre: 'Shooter' })
    assert.strictEqual(out, `
game (
\tname "007: The World is Not Enough (USA)"
\tserial "SLUS-01272"
\tregion "USA"
\tdeveloper "Black Ops Entertainment"
\tusers "1"
\tgenre "Shooter"
\trom (
\t\tserial "SLUS-01272"
\t\tname "007 - The World is Not Enough (USA).cue"
\t)
)
`)
})

test('datEntry cleans the serial and does not leak globals', () => {
    const out = datEntry({ name: 'A', serial: ' SLUS-00001 ' })
    assert.match(out, /\n\tserial "SLUS-00001"\n/)
    assert.strictEqual(globalThis.gameEntries, undefined)
})
