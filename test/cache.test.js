const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { cachePath, readCache, writeCache } = require('../lib/cache')

test('cachePath mirrors the URL', () => {
    assert.strictEqual(cachePath('https://psxdatacenter.com/psx2/games2/SLUS-20267.html'), path.join('cache', 'psxdatacenter.com', 'psx2', 'games2', 'SLUS-20267.html'))
})

test('writeCache and readCache round trip', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'psxcache-'))
    const url = 'https://psxdatacenter.com/games/U/D/SLUS-00922.html'
    assert.strictEqual(readCache(url, dir), null)
    writeCache(url, '<html>Dino Crisis</html>', dir)
    assert.strictEqual(readCache(url, dir), '<html>Dino Crisis</html>')
    fs.rmSync(dir, { recursive: true })
})
