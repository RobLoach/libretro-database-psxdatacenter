const overrides = require('../overrides')

/**
 * Clean the given value to be DAT file safe.
 */
function cleanValue(val) {
    if (typeof val !== 'string') {
        return val
    }
    return val.replace(/"/g, '\'')
        .replace(/Bakahatsu/g, 'Bakuhatsu')
        .replace(/Joint Assaul /g, 'Joint Assault ')
        .replace(/Saga Frontier/g, 'SaGa Frontier')
        .replace(/Fifa /g, 'FIFA ')
        .replace(/\s+/g, ' ')
        .trim()
}

/**
 * Clean the given value to be filename safe, following No-Intro/Redump naming.
 */
function cleanFilename(val) {
    return val.replace(/\s*:\s+/g, ' - ')
        .replace(/[?:!*/\\<>|]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
}

/**
 * Quick clean of the given title.
 */
function cleanTitle(title) {
    if (!title) {
        return null
    }
    // Remove disc counts, like "-  [ 2 DISCS ]", "[2 Discs]" or " 3 DISCS".
    let output = title.replace(/\s*-?\s*\[\s*\d+\s*discs?\s*\]/gi, '').replace(/\s+\d+\s*discs\b/gi, '')

    // Manual title case fixes
    output = overrides.title(output)

    // Clean up the outside whitespace
    output = output.trim()

    // Remove an end - if it's there.
    if (output[output.length - 1] === "-") {
        output = output.slice(0, -1);
    }
    return output.trim()
}

module.exports = { cleanValue, cleanFilename, cleanTitle }
