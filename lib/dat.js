const { cleanValue, cleanFilename } = require('./clean')

/**
 * Optional game fields, in the order they're written to the DAT.
 */
const fields = ['region', 'description', 'developer', 'publisher', 'releaseyear', 'releasemonth', 'releaseday', 'users', 'genre', 'esrb_rating']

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
            gameEntries += `\n\t${field} "${cleanValue(game[field])}"`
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
 * Append the games whose serials aren't in the existing DAT. Its entries are kept as they are, as libretro-database curates them.
 */
function mergeDat(existing, games, entry) {
    let output = existing
    let serials = new Set([...existing.matchAll(/serial "([^"]+)"/g)].map(match => match[1]))
    for (let game of games) {
        let serial = cleanValue(game.serial)
        if (!serials.has(serial)) {
            output += entry(game)
            serials.add(serial)
        }
    }
    return output
}

/**
 * Build a DAT listing the games that have the given flag, like libretro-database's metadat/analog and metadat/rumble.
 */
function flagDat(title, games, flag, existing = '') {
    return mergeDat(existing || `clrmamepro (\n\tname "${title}"\n\tdescription "${title}"\n)\n`, games.filter(game => game[flag]),
        game => `\ngame (\n\tcomment "${cleanValue(game.name)}"\n\t${flag} 1\n\trom ( serial "${cleanValue(game.serial)}" )\n)\n`)
}

module.exports = { version, header, datEntry, mergeDat, flagDat }
