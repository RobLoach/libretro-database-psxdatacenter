const test = require('node:test')
const assert = require('node:assert')
const { retrieveMeta } = require('../index')

test('retrieveMeta records a failed detail page and keeps the entry', async (t) => {
    const page = { goto: async () => { throw new Error('net::ERR_TIMED_OUT') } }
    const failures = []
    const entry = { name: 'Dino Crisis', info: 'games/U/D/SLUS-00922.html' }
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const result = retrieveMeta(entry, 'https://psxdatacenter.com/ulist.html', page, failures)
    for (let i = 0; i < 5; i++) {
        await new Promise(resolve => setImmediate(resolve))
        t.mock.timers.tick(10000)
    }
    assert.strictEqual(await result, entry)
    assert.deepStrictEqual(failures, ['https://psxdatacenter.com/games/U/D/SLUS-00922.html'])
})
