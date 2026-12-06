const test = require('node:test')
const assert = require('node:assert')
const { version, header, datEntry, mergeDat, flagDat } = require('../lib/dat')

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

test('flagDat lists only the flagged games', () => {
    const games = [
        { name: 'Ape Escape (France)', serial: 'SCES-02028', analog: 1, rumble: 1 },
        { name: 'Tomb Raider (USA)', serial: 'SLUS-00152' },
    ]
    assert.strictEqual(flagDat('Sony - PlayStation', games, 'analog'), 'clrmamepro (\n\tname "Sony - PlayStation"\n\tdescription "Sony - PlayStation"\n)\n\ngame (\n\tcomment "Ape Escape (France)"\n\tanalog 1\n\trom ( serial "SCES-02028" )\n)\n')
})

test('flagDat keeps existing entries and appends new serials', () => {
    const existing = 'clrmamepro (\n\tname "Sony - PlayStation"\n\tdescription "Sony - PlayStation"\n)\n\ngame (\n\tcomment "Ape Escape (France) (Curated)"\n\trumble 1\n\trom ( serial "SCES-02028" )\n)\n'
    const games = [
        { name: 'Ape Escape (France)', serial: 'SCES-02028', rumble: 1 },
        { name: 'Ape Escape (Germany)', serial: 'SCES-02029', rumble: 1 },
        { name: 'Ape Escape (Germany) (Listed Twice)', serial: 'SCES-02029', rumble: 1 },
    ]
    assert.strictEqual(flagDat('Sony - PlayStation', games, 'rumble', existing), existing + '\ngame (\n\tcomment "Ape Escape (Germany)"\n\trumble 1\n\trom ( serial "SCES-02029" )\n)\n')
})

test('mergeDat keeps curated entries and appends new serials', () => {
    const existing = header('Sony - PlayStation', '2020.3.19', 'https://example.com') + '\ngame (\n\tname "Ape Escape (USA)"\n\tserial "SCUS-94423"\n\tdeveloper "Curated"\n\trom (\n\t\tserial "SCUS-94423"\n\t)\n)\n'
    const games = [
        { name: 'Ape Escape (USA)', serial: 'SCUS-94423', developer: 'Scraped' },
        { name: 'Ape Escape (France)', serial: 'SCES-02028', developer: 'Sony' },
        { name: 'Ape Escape (France) (Listed Twice)', serial: 'SCES-02028' },
    ]
    assert.strictEqual(mergeDat(existing, games, datEntry), existing + datEntry(games[1]))
    assert.strictEqual(mergeDat(existing, games.slice(0, 1), datEntry), existing)
})
