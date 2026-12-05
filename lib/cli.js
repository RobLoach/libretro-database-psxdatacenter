const { parseArgs } = require('node:util')
const { regionSuffix } = require('./meta')

/**
 * Pick the databases and list URLs to scrape, and whether to refresh the cache, from the command line arguments.
 *
 *   node index.js ["Sony - PlayStation" ...] [--region usa|japan|europe ...] [--refresh]
 */
function parseCli(databases, args) {
    const { values, positionals } = parseArgs({
        args,
        allowPositionals: true,
        options: {
            region: { type: 'string', multiple: true },
            refresh: { type: 'boolean', default: false },
        },
    })
    for (let name of positionals) {
        if (!databases[name]) {
            throw new Error(`Unknown database "${name}". Use one of: ${Object.keys(databases).join(', ')}`)
        }
    }
    const regions = (values.region || []).map(region => region.toLowerCase())
    let selected = {}
    for (let name in databases) {
        if (positionals.length && !positionals.includes(name)) {
            continue
        }
        selected[name] = databases[name].filter(url => !regions.length || regions.includes(regionSuffix(url).slice(2, -1).toLowerCase()))
    }
    return { databases: selected, refresh: values.refresh }
}

module.exports = { parseCli }
