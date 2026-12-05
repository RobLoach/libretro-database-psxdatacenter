const fs = require('fs')
const path = require('path')

/**
 * Where the given URL's HTML is cached.
 */
function cachePath(url, dir = 'cache') {
    const { hostname, pathname } = new URL(url)
    return path.join(dir, hostname, pathname)
}

/**
 * Read the cached HTML for the given URL, or null if it isn't cached.
 */
function readCache(url, dir) {
    const file = cachePath(url, dir)
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
}

/**
 * Cache the HTML for the given URL. Writes to a temporary file first so an interrupted run can't leave a partial page.
 */
function writeCache(url, html, dir) {
    const file = cachePath(url, dir)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file + '.tmp', html)
    fs.renameSync(file + '.tmp', file)
}

module.exports = { cachePath, readCache, writeCache }
