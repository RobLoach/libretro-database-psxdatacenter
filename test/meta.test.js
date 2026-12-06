const test = require('node:test')
const assert = require('node:assert')
const { cleanGenre, languageCodes, parseBarcodes, parsePerspective, parseDate, gameRegion, gameName, detailUrl, regionSuffix, applyMeta, parseDetailRows, parseListRows } = require('../lib/meta')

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

test('applyMeta sets the languages', () => {
    assert.deepStrictEqual(applyMeta({}, {}, '', ['English', 'German', 'France', 'Danks']).languages, ['En', 'Fr', 'De', 'Da'])
    assert.strictEqual(applyMeta({}, {}, '', ['English', 'German', 'France', 'Danks']).language, 'English / French / German / Danish')
    assert.strictEqual(applyMeta({}, {}, '', ['Japanese']).language, 'Japanese')
    assert.strictEqual(applyMeta({}, {}, '', ['Klingon']).languages, undefined)
})

test('languageCodes', () => {
    assert.deepStrictEqual(languageCodes(['Italian', 'English', 'Spanish']), ['En', 'Es', 'It'])
    assert.deepStrictEqual(languageCodes(['French']), ['Fr'])
    assert.strictEqual(languageCodes(['English', 'Klingon']), undefined)
    assert.strictEqual(languageCodes([]), undefined)
})

test('gameRegion uses the country for single-language PAL releases', () => {
    const plist = 'https://psxdatacenter.com/plist.html'
    assert.strictEqual(gameRegion({ languages: ['Fr'] }, plist), 'France')
    assert.strictEqual(gameRegion({ languages: ['En'] }, plist), 'Europe')
    assert.strictEqual(gameRegion({ languages: ['En', 'Fr'] }, plist), 'Europe')
    assert.strictEqual(gameRegion({}, plist), 'Europe')
    assert.strictEqual(gameRegion({ languages: ['Ja'] }, 'https://psxdatacenter.com/psx2/jlist2.html'), 'Japan')
    assert.strictEqual(gameRegion({ serial: 'SLKA-25442' }, 'https://psxdatacenter.com/psx2/jlist2.html'), 'Korea')
    assert.strictEqual(gameName({ name: 'Super Shot Soccer', serial: 'SCKA-01001' }, 'https://psxdatacenter.com/jlist.html', 1, 1), 'Super Shot Soccer (Korea)')
})

test('gameName adds the region, languages and disc', () => {
    const plist = 'https://psxdatacenter.com/plist.html'
    assert.strictEqual(gameName({ name: 'Ape Escape' }, 'https://psxdatacenter.com/ulist.html', 1, 1), 'Ape Escape (USA)')
    assert.strictEqual(gameName({ name: 'Ape Escape', languages: ['De'] }, plist, 1, 1), 'Ape Escape (Germany)')
    assert.strictEqual(gameName({ name: 'Final Fantasy VII', languages: ['En', 'Fr'] }, plist, 2, 3), 'Final Fantasy VII (Europe) (En,Fr) (Disc 2 of 3)')
    assert.strictEqual(gameName({ name: 'Capcom Generations', languages: ['En', 'Fr'] }, plist, 3, 4), 'Capcom Generations - The First Generation (Europe) (Disc 3)')
    assert.strictEqual(gameName({ name: 'Dino Crisis' }, 'https://psxdatacenter.com/ulist.html', 2, 2), 'Resident Evil 3: Nemesis (USA) (Demo Disk)')
})

test('applyMeta flags rumble and analog support', () => {
    const dualShock = applyMeta({}, { 'vibration function compatible': 'Yes', 'compatible controllers tested ( official gamepads only )': 'Standard Controller / Analog Controller ( Dual Shock Controller compatible )' })
    assert.strictEqual(dualShock.rumble, 1)
    assert.strictEqual(dualShock.analog, 1)
    const digital = applyMeta({}, { 'vibration function compatible': 'No', 'compatible controllers tested ( official gamepads only )': 'Standard Controller ( Digital Controller compatible only )' })
    assert.strictEqual(digital.rumble, undefined)
    assert.strictEqual(digital.analog, undefined)
    assert.strictEqual(applyMeta({}, { 'compatible controllers tested ( official gamepads only )': 'Standard Controller, DualShock Controller ( Analog Compatible )' }).analog, 1)
})

test('parseBarcodes', () => {
    assert.strictEqual(parseBarcodes('From the back cover.\n 013388210541  - '), '013388210541')
    assert.strictEqual(parseBarcodes('From the back cover.\n 5028587080127 - \n 5028587080127 - \n 711719802820 -'), '5028587080127 / 711719802820')
    assert.strictEqual(parseBarcodes("Since we don't have the back cover this information could be wrong please contribute. 4988601006118"), undefined)
    assert.strictEqual(parseBarcodes('From the back cover.'), undefined)
    assert.strictEqual(parseBarcodes(''), undefined)
})

test('parsePerspective', () => {
    assert.strictEqual(parsePerspective(['Third person perspective.', '3D graphics']), 'Third person')
    assert.strictEqual(parsePerspective(['First person perspective 2D graphics']), 'First person')
    assert.strictEqual(parsePerspective(['Third or First person perspectives.']), 'First person / Third person')
    assert.strictEqual(parsePerspective(['Thrid & First person perspectives.']), 'First person / Third person')
    assert.strictEqual(parsePerspective(['Play alone or in first place! Features: Third person perspective']), 'Third person')
    assert.strictEqual(parsePerspective(['3D graphics']), undefined)
})

test('applyMeta sets the barcode and perspective', () => {
    const entry = applyMeta({}, {}, '', [], { barcode: 'From the back cover. 013388210541 -', features: ['Third person perspective.', 'Cartoon graphics'] })
    assert.strictEqual(entry.barcode, '013388210541')
    assert.strictEqual(entry.perspective, 'Third person')
})

test('parseDate', () => {
    assert.deepStrictEqual(parseDate('1 September 1999'), { releaseyear: '1999', releasemonth: '9', releaseday: '1' })
    assert.deepStrictEqual(parseDate('30 Sep 1999'), { releaseyear: '1999', releasemonth: '9', releaseday: '30' })
    assert.deepStrictEqual(parseDate('7-April-1997'), { releaseyear: '1997', releasemonth: '4', releaseday: '7' })
    assert.deepStrictEqual(parseDate('2010'), { releaseyear: '2010' })
    assert.deepStrictEqual(parseDate('31 February 2001'), {})
    assert.deepStrictEqual(parseDate('Unknown'), {})
})
