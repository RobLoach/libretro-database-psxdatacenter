const overrides = require('../overrides')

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
 * Language codes in Redump's order, keyed by the site's language names (typos included).
 */
const languages = {
    'english': 'En', 'japanese': 'Ja', 'french': 'Fr', 'france': 'Fr', 'german': 'De', 'spanish': 'Es',
    'italian': 'It', 'italy': 'It', 'dutch': 'Nl', 'portuguese': 'Pt', 'swedish': 'Sv', 'norwegian': 'No',
    'norweigan': 'No', 'danish': 'Da', 'danks': 'Da', 'finnish': 'Fi', 'chinese': 'Zh', 'korean': 'Ko',
    'polish': 'Pl', 'russian': 'Ru', 'czech': 'Cs', 'hungarian': 'Hu', 'greek': 'El',
}
const languageOrder = [...new Set(Object.values(languages))]

/**
 * Language names for the codes, as libretro-database writes them.
 */
const languageTitles = {
    'En': 'English', 'Ja': 'Japanese', 'Fr': 'French', 'De': 'German', 'Es': 'Spanish', 'It': 'Italian', 'Nl': 'Dutch',
    'Pt': 'Portuguese', 'Sv': 'Swedish', 'No': 'Norwegian', 'Da': 'Danish', 'Fi': 'Finnish', 'Zh': 'Chinese', 'Ko': 'Korean',
    'Pl': 'Polish', 'Ru': 'Russian', 'Cs': 'Czech', 'Hu': 'Hungarian', 'El': 'Greek',
}

/**
 * Countries for single-language PAL releases, as Redump names them.
 */
const countries = {
    'Fr': 'France', 'De': 'Germany', 'Es': 'Spain', 'It': 'Italy', 'Nl': 'Netherlands', 'Pt': 'Portugal',
    'Sv': 'Sweden', 'No': 'Norway', 'Da': 'Denmark', 'Fi': 'Finland', 'Pl': 'Poland', 'Ru': 'Russia',
    'Cs': 'Czech', 'Hu': 'Hungary', 'El': 'Greece',
}

/**
 * Language codes for the given language names, or undefined if any are unknown.
 */
function languageCodes(names) {
    let codes = [...new Set(names.map(name => languages[name.toLowerCase()]))]
    if (!codes.length || codes.includes(undefined)) {
        return undefined
    }
    return codes.sort((a, b) => languageOrder.indexOf(a) - languageOrder.indexOf(b))
}

/**
 * The game's region: the list's, Korea for Korean serials in the Japanese lists, or the country of a single-language PAL release.
 */
function gameRegion(entry, listUrl) {
    let region = regionSuffix(listUrl).slice(2, -1)
    if (region === 'Japan' && /^(SCKA|SLKA|UCKS|ULKS)-/.test(entry.serial || '')) {
        return 'Korea'
    }
    if (region === 'Europe' && entry.languages && entry.languages.length === 1 && countries[entry.languages[0]]) {
        return countries[entry.languages[0]]
    }
    return region
}

/**
 * Build the game's name with its region, languages and disc, like Redump does.
 */
function gameName(entry, listUrl, disc, discs) {
    let discSuffix = discs > 1 ? ` (Disc ${disc} of ${discs})` : ''
    let name = entry.name + regionSuffix(listUrl) + discSuffix
    let overridden = overrides.name(name)
    if (overridden !== name) {
        return overridden
    }
    let languageSuffix = entry.languages && entry.languages.length > 1 ? ` (${entry.languages.join(',')})` : ''
    return `${entry.name} (${gameRegion(entry, listUrl)})${languageSuffix}${discSuffix}`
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

const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/**
 * Parse a release date like "1 September 1999", "30 Sep 1999" or "7-April-1997" into its parts. A lone year gives only the year.
 */
function parseDate(text) {
    const match = /(\d{1,2})[\s-]+([a-z]{3})[a-z]*\.?,?[\s-]+(\d{4})/i.exec(text)
    const month = match ? months.indexOf(match[2].toLowerCase()) : -1
    if (month < 0) {
        const year = /^\s*(\d{4})\s*$/.exec(text)
        return year ? { releaseyear: year[1] } : {}
    }
    const day = Number(match[1])
    const year = Number(match[3])
    if (day < 1 || day > new Date(year, month + 1, 0).getDate()) {
        return {}
    }
    return { releaseyear: String(year), releasemonth: String(month + 1), releaseday: String(day) }
}

/**
 * Strip a trailing period.
 */
function stripPeriod(val) {
    return val[val.length - 1] === '.' ? val.slice(0, -1) : val
}

/**
 * The UPC/EAN barcodes from the barcode cell, separated by " / ", or undefined if there are none or the site says they could be wrong.
 */
function parseBarcodes(text) {
    if (!text || /could be wrong/i.test(text)) {
        return undefined
    }
    let barcodes = [...new Set(text.match(/\b\d{12,13}\b/g))]
    return barcodes.length ? barcodes.join(' / ') : undefined
}

/**
 * The perspective from the Features list, like "Third person" or "First person / Third person".
 */
function parsePerspective(features) {
    let feature = features.find(item => /perspective/i.test(item))
    if (!feature) {
        return undefined
    }
    // Some pages run the description into the list, so only read what follows "Features:".
    feature = feature.split(/features:/i).pop()
    let perspectives = []
    if (/\b(first|firts)\b/i.test(feature)) {
        perspectives.push('First person')
    }
    if (/\b(third|thrid)\b/i.test(feature)) {
        perspectives.push('Third person')
    }
    return perspectives.length ? perspectives.join(' / ') : undefined
}

/**
 * Apply the scraped detail table, description, language names, barcode cell and Features list onto the entry.
 */
function applyMeta(entry, data, description, languageNames = [], { barcode = '', features = [] } = {}) {
    let codes = languageCodes(languageNames)
    if (codes) {
        entry.languages = codes
        entry.language = codes.map(code => languageTitles[code]).join(' / ')
    }
    let barcodes = parseBarcodes(barcode)
    if (barcodes) {
        entry.barcode = barcodes
    }
    let perspective = parsePerspective(features)
    if (perspective) {
        entry.perspective = perspective
    }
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
        Object.assign(entry, parseDate(data['date released']))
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
    if (/^yes/i.test(data['vibration function compatible'] || '')) {
        entry.rumble = 1
    }
    let controllers = Object.keys(data).find(key => key.startsWith('compatible controllers tested'))
    if (controllers && /analog|dual ?shock/i.test(data[controllers]) && !/digital/i.test(data[controllers])) {
        entry.analog = 1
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

module.exports = { cleanGenre, languageCodes, parseBarcodes, parsePerspective, parseDate, gameRegion, gameName, detailUrl, regionSuffix, applyMeta, parseDetailRows, parseListRows }
