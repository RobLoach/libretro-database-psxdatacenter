const test = require('node:test')
const assert = require('node:assert')
const { cleanGenre, detailUrl, regionSuffix, applyMeta, parseDetailRows, parseListRows } = require('../lib/meta')

test('detailUrl', () => {
    assert.strictEqual(detailUrl('https://psxdatacenter.com/ulist.html', 'games/U/A/SLUS-00001.html'), 'https://psxdatacenter.com/games/U/A/SLUS-00001.html')
    assert.strictEqual(detailUrl('https://psxdatacenter.com/psx2/ulist2.html', 'games2/x.html'), 'https://psxdatacenter.com/psx2/games2/x.html')
    assert.strictEqual(detailUrl('https://psxdatacenter.com/psp/jlist.html', 'games/x.html'), 'https://psxdatacenter.com/psp/games/x.html')
})

test('regionSuffix', () => {
    assert.strictEqual(regionSuffix('https://psxdatacenter.com/ulist.html'), ' (USA)')
    assert.strictEqual(regionSuffix('https://psxdatacenter.com/psx2/jlist2.html'), ' (Japan)')
    assert.strictEqual(regionSuffix('https://psxdatacenter.com/psp/plist.html'), ' (Europe)')
})

test('parseListRows', () => {
    const rows = [
        [{ html: '<td class="col1"><a href="games/U/D/SLUS-00922.html">Info</a></td>', text: 'Info' },
         { html: '<td class="col2">SLUS-00922\nSLUS-00983</td>', text: 'SLUS-00922\nSLUS-00983' },
         { html: '<td class="col3">DINO CRISIS - [ 2 DISCS ]</td>', text: 'Dino Crisis - [ 2 DISCS ]' },
         { html: '<td class="col4">English</td>', text: 'English' }],
        [{ html: '<td>header</td>', text: 'header' }],
        []
    ]
    assert.deepStrictEqual(parseListRows(rows), [{
        info: 'games/U/D/SLUS-00922.html',
        serial: 'SLUS-00922\nSLUS-00983',
        name: 'Dino Crisis - [ 2 DISCS ]'
    }])
})

test('parseDetailRows', () => {
    assert.deepStrictEqual(parseDetailRows([
        ['Official Title ', ' Dino Crisis '],
        ['Genre / Style', 'Action / Adventure'],
        ['Empty', '  '],
        ['']
    ]), { 'official title': 'Dino Crisis', 'genre / style': 'Action / Adventure' })
})

test('applyMeta', () => {
    const entry = applyMeta({ name: 'DINO CRISIS' }, {
        'official title': 'Dino Crisis',
        'date released': '30 Sep 1999',
        'developer': 'Capcom.',
        'publisher': 'Capcom.',
        'number of players': '1 - 2',
        'genre / style': 'Survival Horror / Action',
    }, '  First line.\nSecond line.')
    assert.deepStrictEqual(entry, {
        name: 'Dino Crisis',
        description: 'First line.',
        releaseyear: '1999',
        releasemonth: '9',
        releaseday: '30',
        developer: 'Capcom',
        publisher: 'Capcom',
        users: 2,
        genre: 'Survival Horror / Action',
    })
})

test('cleanGenre keeps every genre in libretro-database terms', () => {
    assert.strictEqual(cleanGenre('Action  / Shooter / Survival Horror.'), 'Action / Shooter / Survival Horror')
    assert.strictEqual(cleanGenre('Racing  / Driving'), 'Racing')
    assert.strictEqual(cleanGenre('RPG  / Action'), 'Role-playing (RPG) / Action')
    assert.strictEqual(cleanGenre('Adventure  ( First Person perspective )'), 'Adventure')
    assert.strictEqual(cleanGenre("First person Shooter"), 'First Person Shooter')
    assert.strictEqual(cleanGenre("Beat'em up, Platformer."), "Beat'em Up / Platform")
    assert.strictEqual(cleanGenre('Tactical RPG'), 'Tactical RPG')
})
