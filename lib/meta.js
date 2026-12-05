const moment = require('moment')

/**
 * Site genre names that differ from the ones libretro-database uses.
 */
const genres = {
    'rpg': 'Role-playing (RPG)',
    'fighter': 'Fighting',
    'driving': 'Racing',
    'platformer': 'Platform',
    'cards': 'Card',
}

/**
 * Normalize the site's "Genre / Style" into libretro-database genres, separated by " / ".
 */
function cleanGenre(genre) {
    let output = []
    for (let part of genre.split(/[\/,;]/)) {
        part = part.replace(/\(.*?\)/g, '').replace(/\.+$/, '').replace(/\s+/g, ' ').trim()
        if (!part) {
            continue
        }
        part = genres[part.toLowerCase()] || part.replace(/(^|\s)([a-z])/g, (match, space, letter) => space + letter.toUpperCase())
        if (!output.includes(part)) {
            output.push(part)
        }
    }
    return output.join(' / ')
}

/**
 * Build the detail page URL for an entry linked from the given list URL.
 */
function detailUrl(listUrl, info) {
    if (listUrl.includes('psx2/')) {
        return 'https://psxdatacenter.com/psx2/' + info
    }
    if (listUrl.includes('psp/')) {
        return 'https://psxdatacenter.com/psp/' + info
    }
    return 'https://psxdatacenter.com/' + info
}

/**
 * Region suffix for the given list URL.
 */
function regionSuffix(listUrl) {
    if (listUrl.includes('plist')) {
        return ' (Europe)'
    }
    if (listUrl.includes('ulist')) {
        return ' (USA)'
    }
    if (listUrl.includes('jlist')) {
        return ' (Japan)'
    }
    return ''
}

/**
 * Strip a trailing period.
 */
function stripPeriod(val) {
    return val[val.length - 1] === '.' ? val.slice(0, -1) : val
}

/**
 * Apply the scraped detail table and description onto the entry.
 */
function applyMeta(entry, data, description) {
    if (description && description.trim) {
        entry.description = description.trim().split('\n')[0].trim()
    }
    if (data['common title']) {
        entry.name = data['common title']
    }
    if (data['official title']) {
        entry.name = data['official title']
    }
    if (data['date released']) {
        let date = moment(data['date released'], 'D MMM YYYY')
        if (date.isValid()) {
            entry.releaseyear = date.format('YYYY')
            entry.releasemonth = date.format('M')
            entry.releaseday = date.format('D')
        }
    }
    if (data['developer']) {
        entry.developer = stripPeriod(data['developer'])
    }
    if (data['publisher']) {
        entry.publisher = stripPeriod(data['publisher'])
    }
    if (data['number of players']) {
        for (let i = 9; i > 0; i--) {
            if (data['number of players'].includes(i.toString())) {
                entry.users = i
                break
            }
        }
    }
    if (data['genre / style']) {
        entry.genre = cleanGenre(data['genre / style'])
    }
    return entry
}

/**
 * Turn the detail page's table rows (arrays of cell text) into a key/value map.
 */
function parseDetailRows(rows) {
    let output = {}
    for (let cells of rows) {
        if (cells[0] && cells[1] && cells[1].trim()) {
            output[cells[0].toLowerCase().trim()] = cells[1].trim()
        }
    }
    return output
}

/**
 * Turn the list page's table rows (arrays of {html, text} cells) into entries.
 */
function parseListRows(rows) {
    let output = []
    for (let cells of rows) {
        let entry = {}
        for (let cell of cells) {
            if (cell.html.includes('"col1"') || cell.html.includes('"col5"')) {
                let theMatch = cell.html.match(/href="([^"]*)/)
                if (theMatch && theMatch[1]) {
                    entry.info = theMatch[1]
                }
            }
            if (cell.html.includes('"col2"') || cell.html.includes('"col6"')) {
                entry.serial = cell.text
            }
            if (cell.html.includes('"col3"') || cell.html.includes('"col7"')) {
                entry.name = cell.text
            }
        }
        if (Object.keys(entry).length !== 0) {
            output.push(entry)
        }
    }
    return output
}

module.exports = { cleanGenre, detailUrl, regionSuffix, applyMeta, parseDetailRows, parseListRows }
