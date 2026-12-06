const { cleanValue, cleanFilename } = require('./clean')

/**
 * Optional game fields, in the order they're written to the DAT.
 */
const fields = ['region', 'description', 'developer', 'publisher', 'releaseyear', 'releasemonth', 'releaseday', 'users', 'genre', 'esrb_rating', 'language', 'perspective', 'barcode', 'analog', 'rumble']

/**
 * Build a game field's line. Flags like analog and rumble are written as numbers, like libretro-database does.
 */
function fieldLine(field, value) {
    return ['analog', 'rumble'].includes(field) ? `\t${field} ${value}` : `\t${field} "${cleanValue(value)}"`
}

/**
 * Build the DAT version from the given date, as YYYY.M.D.
 */
function version(date = new Date()) {
    return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`
}

/**
 * Build the DAT's header info.
 */
function header(title, version, homepage) {
    return `clrmamepro (
\tname "${title}"
\tdescription "${title}"
\tversion "${version}"
\thomepage "${homepage}"
)\n`
}

/**
 * Construct a DAT entry based on the given game.
 */
function datEntry(game) {
    let gameEntries = ''
    for (let field of fields) {
        if (game[field]) {
            gameEntries += '\n' + fieldLine(field, game[field])
        }
    }
    return `
game (
\tname "${cleanValue(game.name)}"
\tserial "${cleanValue(game.serial)}"${gameEntries}
\trom (
\t\tserial "${cleanValue(game.serial)}"
\t\tname "${cleanFilename(cleanValue(game.name))}.cue"
\t)
)
`
}

/**
 * Merge the games into the existing DAT. libretro-database curates its entries, so their values are kept, and only the fields
 * they're missing are added. Games with new serials are appended.
 */
function mergeDat(existing, games) {
    let scraped = new Map()
    for (let game of games) {
        let serial = cleanValue(game.serial)
        if (!scraped.has(serial)) {
            scraped.set(serial, game)
        }
    }

    // A serial can have several entries, so collect the fields each serial already has.
    const blocks = /\ngame \(\n[\s\S]*?\n\)\n/g
    const blockSerial = block => (block.match(/serial "([^"]+)"/) || [])[1]
    let present = new Map()
    for (let [block] of existing.matchAll(blocks)) {
        let serial = blockSerial(block)
        present.set(serial, new Set([...(present.get(serial) || []), ...[...block.matchAll(/^\t(\w+) /gm)].map(match => match[1])]))
    }

    // Add the missing fields to the first entry of each serial, before its rom.
    let filled = new Set()
    let output = existing.replace(blocks, block => {
        let serial = blockSerial(block)
        let game = scraped.get(serial)
        if (!game || filled.has(serial)) {
            return block
        }
        filled.add(serial)
        let lines = fields.filter(field => game[field] && !present.get(serial).has(field)).map(field => fieldLine(field, game[field]) + '\n')
        let at = block.includes('\n\trom (') ? block.indexOf('\n\trom (') + 1 : block.length - 2
        return block.slice(0, at) + lines.join('') + block.slice(at)
    })

    for (let [serial, game] of scraped) {
        if (!present.has(serial)) {
            output += datEntry(game)
        }
    }
    return output
}

module.exports = { version, header, datEntry, mergeDat }
