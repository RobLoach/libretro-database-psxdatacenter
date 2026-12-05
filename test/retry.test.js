const test = require('node:test')
const assert = require('node:assert')
const { retry } = require('../lib/retry')

test('retries until it succeeds', async () => {
    let calls = 0
    const result = await retry(async () => {
        if (++calls < 3) {
            throw new Error('nope')
        }
        return 'ok'
    }, { delay: 0 })
    assert.strictEqual(result, 'ok')
    assert.strictEqual(calls, 3)
})

test('throws after the last attempt', async () => {
    let calls = 0
    await assert.rejects(retry(async () => { calls++; throw new Error('down') }, { attempts: 2, delay: 0 }), /down/)
    assert.strictEqual(calls, 2)
})
