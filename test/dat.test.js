const test = require('node:test')
const assert = require('node:assert')
const { version, header, datEntry, mergeDat } = require('../lib/dat')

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

test('datEntry writes analog and rumble as numbers', () => {
    const out = datEntry({ name: 'Ape Escape (USA)', serial: 'SCUS-94423', analog: 1, rumble: 1 })
    assert.match(out, /\n\tanalog 1\n\trumble 1\n\trom \(/)
})

test('mergeDat keeps curated values, fills missing fields and appends new serials', () => {
    const top = header('Sony - PlayStation', '2020.3.19', 'https://example.com')
    const curated = '\ngame (\n\tname "Ape Escape (USA)"\n\tserial "SCUS-94423"\n\tdeveloper "Curated"\n\trom (\n\t\tserial "SCUS-94423"\n\t)\n)\n'
    const bare = '\ngame (\n\tserial "SLPM-86532"\n\trom (\n\t\tserial "SLPM-86532"\n\t)\n)\n'
    const full = '\ngame (\n\tserial "SLPM-86532"\n\tdeveloper "Success"\n\trom (\n\t\tserial "SLPM-86532"\n\t)\n)\n'
    const games = [
        { name: 'Ape Escape (USA)', serial: 'SCUS-94423', developer: 'Scraped', region: 'USA', analog: 1, rumble: 1 },
        { name: 'Katachi (Japan)', serial: 'SLPM-86532', developer: 'Success', users: 1 },
        { name: 'Ape Escape (France)', serial: 'SCES-02028', developer: 'Sony' },
        { name: 'Ape Escape (France) (Listed Twice)', serial: 'SCES-02028' },
    ]
    assert.strictEqual(mergeDat(top + curated + bare + full, games), top
        + '\ngame (\n\tname "Ape Escape (USA)"\n\tserial "SCUS-94423"\n\tdeveloper "Curated"\n\tregion "USA"\n\tanalog 1\n\trumble 1\n\trom (\n\t\tserial "SCUS-94423"\n\t)\n)\n'
        + '\ngame (\n\tserial "SLPM-86532"\n\tusers "1"\n\trom (\n\t\tserial "SLPM-86532"\n\t)\n)\n'
        + full + datEntry(games[2]))
    assert.strictEqual(mergeDat(top + curated, [{ name: 'Ape Escape (USA)', serial: 'SCUS-94423', developer: 'Scraped' }]), top + curated)
})
