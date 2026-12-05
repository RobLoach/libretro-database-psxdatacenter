const { cleanValue, cleanFilename } = require('./clean')

/**
 * Build the DAT's header info.
 */
function header(title, version, homepage) {
    return `clrmamepro (
    name "${title}"
    description "${title}"
    version "${version}"
    homepage "${homepage}"
)\n`
}

/**
 * Construct a DAT entry based on the given game.
 */
function datEntry(game) {
    let gameEntries = ''
    if (game.description) {
        gameEntries += `\n    description "${cleanValue(game.description)}"`
    }
    if (game.developer) {
        gameEntries += `\n    developer "${cleanValue(game.developer)}"`
    }
    if (game.publisher) {
        gameEntries += `\n    publisher "${cleanValue(game.publisher)}"`
    }
    if (game.releaseyear) {
        gameEntries += `\n    releaseyear "${cleanValue(game.releaseyear)}"`
    }
    if (game.releasemonth) {
        gameEntries += `\n    releasemonth "${cleanValue(game.releasemonth)}"`
    }
    if (game.releaseday) {
        gameEntries += `\n    releaseday "${cleanValue(game.releaseday)}"`
    }
    if (game.users) {
        gameEntries += `\n    users "${cleanValue(game.users)}"`
    }
    if (game.genre) {
        gameEntries += `\n    genre "${cleanValue(game.genre)}"`
    }
    if (game.esrb_rating) {
        gameEntries += `\n    esrb_rating "${cleanValue(game.esrb_rating)}"`
    }
    return `
game (
    name "${cleanValue(game.name)}"
    serial "${cleanValue(game.serial)}"${gameEntries}
    rom (
        serial "${cleanValue(game.serial)}"
        name "${cleanFilename(cleanValue(game.name))}.cue"
    )
)
`
}

module.exports = { header, datEntry }
