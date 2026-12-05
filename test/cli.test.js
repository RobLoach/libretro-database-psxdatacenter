const test = require('node:test')
const assert = require('node:assert')
const { selectDatabases } = require('../lib/cli')

const databases = {
    'Sony - PlayStation': ['https://psxdatacenter.com/ulist.html', 'https://psxdatacenter.com/jlist.html', 'https://psxdatacenter.com/plist.html'],
    'Sony - PlayStation 2': ['https://psxdatacenter.com/psx2/ulist2.html', 'https://psxdatacenter.com/psx2/jlist2.html'],
}

test('selects everything by default', () => {
    assert.deepStrictEqual(selectDatabases(databases, []), databases)
})

test('filters by database and region', () => {
    assert.deepStrictEqual(selectDatabases(databases, ['Sony - PlayStation', '--region', 'USA', '--region', 'europe']), {
        'Sony - PlayStation': ['https://psxdatacenter.com/ulist.html', 'https://psxdatacenter.com/plist.html'],
    })
})

test('rejects unknown databases', () => {
    assert.throws(() => selectDatabases(databases, ['Sega - Saturn']), /Unknown database/)
})
