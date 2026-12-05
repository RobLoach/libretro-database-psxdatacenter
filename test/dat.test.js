const test = require('node:test')
const assert = require('node:assert')
const { header, datEntry } = require('../lib/dat')

test('header', () => {
    assert.match(header('Sony - PlayStation', '1.0', 'https://example.com'), /^clrmamepro \(\n\s+name "Sony - PlayStation"\n/)
})

test('datEntry', () => {
    const out = datEntry({ name: 'Dino Crisis (USA)', serial: 'SLUS-00922', developer: 'Capcom', users: 1 })
    assert.match(out, /name "Dino Crisis \(USA\)"/)
    assert.match(out, /developer "Capcom"/)
    assert.match(out, /users "1"/)
    assert.match(out, /name "Dino Crisis \(USA\)\.cue"/)
    assert.doesNotMatch(out, /publisher/)
})
