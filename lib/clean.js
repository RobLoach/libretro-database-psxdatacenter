const overrides = require('../overrides')

/**
 * Clean the given value to be DAT file safe.
 */
function cleanValue(val) {
    if (val && val.replace) {
        val = val.replace(new RegExp('"', 'g'), '\'')
            .replace('Bakahatsu', 'Bakuhatsu')
            .replace('Joint Assaul ', 'Joint Assault ')
            .replace('Saga Frontier', 'SaGa Frontier')
            .replace('Fifa ', 'FIFA ')
            .replace('  ', ' ')
    }
    if (val && val.trim) {
        val = val.trim()
    }

    // Remove double spaces
    if (val.replace) {
        val = val.replace('\t', ' ').replace('\t', ' ').replace('\t', ' ').replace('  ', ' ').replace('  ', ' ').replace('  ', ' ').replace('  ', ' ').replace('  ', ' ')
    }
    return val
}

/**
 * Clean the given value to be filename safe.
 */
function cleanFilename(val) {
    return val.replace('?', '')
        .replace(':', '')
        .replace('!', '')
        .replace('*', '')
        .replace('/', '')
        .replace('\\', '')
}

/**
 * Quick clean of the given title.
 */
function cleanTitle(title) {
    if (!title) {
        return null
    }
    let output = title
    for (let i = 1; i < 10; i++) {
        output = output.replace(`-  [ ${i} DISCS ]`, '')
        output = output.replace(`[ ${i} DISCS ]`, '')
        output = output.replace(` ${i} DISCS`, '')
        output = output.replace(`-  [ ${i} Discs ]`, '')
        output = output.replace(`[ ${i} Discs ]`, '')
        output = output.replace(` ${i} Discs`, '')
    }

    // Manual title case fixes
    output = overrides(output)

    // Clean up the outside whitespace
    output = output.trim()

    // Remove an end - if it's there.
    if (output[output.length - 1] === "-") {
        output = output.slice(0, -1);
    }
    return output.trim()
}

module.exports = { cleanValue, cleanFilename, cleanTitle }
