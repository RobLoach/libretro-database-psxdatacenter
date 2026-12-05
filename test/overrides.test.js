const test = require('node:test')
const assert = require('node:assert')
const overrides = require('../overrides')

test('title overrides', () => {
    assert.strictEqual(overrides.title('Defcon 5 - Piece Has a Price'), 'Defcon 5 - Peace Has a Price')
    assert.strictEqual(overrides.title('Legacy of Kain: Soul Reaver'), 'Legacy of Kain: Soul Reaver')
})

test('name overrides apply to full names with region and disc', () => {
    assert.strictEqual(overrides.name('Dino Crisis (USA) (Disc 2 of 2)'), 'Resident Evil 3: Nemesis (USA) (Demo Disk)')
    assert.strictEqual(overrides.name('Capcom Generations (Europe) (Disc 3 of 4)'), 'Capcom Generations - The First Generation (Europe) (Disc 3)')
    assert.strictEqual(overrides.name('Dino Crisis (Japan) (Disc 2 of 2)'), 'Dino Crisis (Japan) (Disc 2 of 2)')
})
