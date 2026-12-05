const test = require('node:test')
const assert = require('node:assert')
const { parseCli } = require('../lib/cli')

const databases = {
    'Sony - PlayStation': ['https://psxdatacenter.com/ulist.html', 'https://psxdatacenter.com/jlist.html', 'https://psxdatacenter.com/plist.html'],
    'Sony - PlayStation 2': ['https://psxdatacenter.com/psx2/ulist2.html', 'https://psxdatacenter.com/psx2/jlist2.html'],
}

test('selects everything by default', () => {
    assert.deepStrictEqual(parseCli(databases, []), { databases, refresh: false })
})

test('filters by database and region', () => {
    assert.deepStrictEqual(parseCli(databases, ['Sony - PlayStation', '--region', 'USA', '--region', 'europe', '--refresh']), {
        databases: { 'Sony - PlayStation': ['https://psxdatacenter.com/ulist.html', 'https://psxdatacenter.com/plist.html'] },
        refresh: true,
    })
})

test('rejects unknown databases', () => {
    assert.throws(() => parseCli(databases, ['Sega - Saturn']), /Unknown database/)
})
