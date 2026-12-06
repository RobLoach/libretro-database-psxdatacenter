const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
const sortArray = require('sort-array')
const { cleanTitle } = require('./lib/clean')
const { version, mergeDat } = require('./lib/dat')
const { gameRegion, gameName, detailUrl, applyMeta, parseDetailRows, parseListRows } = require('./lib/meta')
const { parseCli } = require('./lib/cli')
const { readCache, writeCache } = require('./lib/cache')
const { retry } = require('./lib/retry')

/**
 * Where the DATs are written.
 */
const outputDir = 'libretro-database/metadat'

/**
 * Databases whose games are only added when they have a developer, as libretro-database removed the PlayStation 2 games without one.
 */
const requireDeveloper = ['Sony - PlayStation 2']

/**
 * Databases without analog flags, as every PlayStation 2 game supports the DualShock 2.
 */
const noAnalog = ['Sony - PlayStation 2']

/**
 * Index of the databases and their URLs.
 */
let databases = {
    'Sony - PlayStation Portable': [
        'https://psxdatacenter.com/psp/ulist.html',
        'https://psxdatacenter.com/psp/jlist.html',
        'https://psxdatacenter.com/psp/plist.html'
    ],
    'Sony - PlayStation': [
        'https://psxdatacenter.com/ulist.html',
        'https://psxdatacenter.com/jlist.html',
        'https://psxdatacenter.com/plist.html'
    ],
    'Sony - PlayStation 2': [
        'https://psxdatacenter.com/psx2/ulist2.html',
        'https://psxdatacenter.com/psx2/jlist2.html',
        'https://psxdatacenter.com/psx2/plist2.html'
    ],
}

/**
 * Whether to re-download pages that are already cached.
 */
let refresh = false

/**
 * Load the given URL from the cache, or download it, retrying on timeouts, network and HTTP errors.
 */
async function goto(page, url) {
    const cached = refresh ? null : readCache(url)
    if (cached !== null) {
        return page.setContent(cached, { waitUntil: 'domcontentloaded' })
    }
    await retry(async () => {
        const response = await page.goto(url, { timeout: 30000 })
        if (!response.ok()) {
            throw new Error(`HTTP ${response.status()}`)
        }
    }, {
        onRetry: (e, attempt) => console.log(`  Retry ${attempt}: ${e.message.split('\n')[0]}`)
    })
    writeCache(url, await page.content())
}

/**
 * Retrieve meta data about the given game. Failed URLs are added to failures.
 */
async function retrieveMeta(entry, url, page, failures = []) {
    if (!entry.info) {
        return entry
    }
    let gameUrl = detailUrl(url, entry.info)
    console.log(entry.name)
    console.log('  ' + gameUrl)
    try {
        await goto(page, gameUrl)
    }
    catch (e) {
        console.log('  Failed: ' + e.message.split('\n')[0])
        failures.push(gameUrl)
        return entry
    }
    const rows = await page.$$eval('#table19 tr, #table4 tr', rows => rows.map(row => row.innerText.split('\t')))

    let description = ''
    try {
        description = await page.$eval('#table16 td', td => td.innerText)
    }
    catch (e) {
        console.log('  Description not found.')
    }
    const languageNames = await page.$$eval('#table13 td', tds => tds.map(td => td.innerText.trim()).filter(Boolean))
    const barcode = await page.$$eval('td', tds => {
        const label = tds.find(td => /^\s*Barcode Number/i.test(td.innerText))
        return label && label.nextElementSibling ? label.nextElementSibling.innerText : ''
    })
    const features = await page.$$eval('#table16 li', items => items.map(item => item.innerText.trim()))
    return applyMeta(entry, parseDetailRows(rows), description, languageNames, { barcode, features })
}

/**
 * Scrape the game entries from the given list page.
 */
async function retrieveList(url, page) {
    await goto(page, url)
    const rows = await page.$$eval('tr', rows => rows.map(row => Array.from(row.childNodes)
        .filter(child => child.nodeName == 'TD')
        .map(td => ({ html: td.outerHTML, text: td.innerText }))))
    return parseListRows(rows)
}

/**
 * Read the given DAT from libretro-database's metadat folder.
 */
function readDat(file) {
    return fs.readFileSync(`${outputDir}/${file}`, 'utf8')
}

/**
 * Write the given DAT into libretro-database's metadat folder.
 */
function writeDat(file, contents) {
    fs.mkdirSync(path.dirname(`${outputDir}/${file}`), { recursive: true })
    fs.writeFileSync(`${outputDir}/${file}`, contents)
}

/**
 * Scrap information and construct the DATs.
 */
async function constructDats(databases) {
    // The games are merged into libretro-database's curated DATs, so they must be there before scraping.
    for (let databaseName in databases) {
        if (!fs.existsSync(`${outputDir}/${databaseName}.dat`)) {
            throw new Error(`Missing ${outputDir}/${databaseName}.dat. Update the submodule: git submodule update --init --remote libretro-database`)
        }
    }

    let failures = []
    // Let Ctrl+C and kill end the process; Playwright still closes the browser on exit.
    const browser = await chromium.launch({ headless: true, handleSIGINT: false, handleSIGTERM: false })
    const page = await browser.newPage()

    // Only load the HTML documents; skip images, styles and scripts.
    await page.route('**/*', route => route.request().resourceType() === 'document' ? route.continue() : route.abort())

    for (let databaseName in databases) {
        console.log(databaseName)
        let finalList = []
        for (let url of databases[databaseName]) {
            console.log(url)
            let entries
            try {
                entries = await retrieveList(url, page)
            }
            catch (e) {
                console.log('Failed: ' + e.message.split('\n')[0])
                failures.push(url)
                break
            }

            for (let entry of entries) {
                // Skip rows that aren't games, like ones without a title or serial.
                entry.name = cleanTitle(entry.name)
                if (entry.name === null || !entry.serial) {
                    continue
                }
                let serials = entry.serial.split('\n')
                entry = await retrieveMeta(entry, url, page, failures)
                // The detail page's title replaces the list's, so clean it again.
                entry.name = cleanTitle(entry.name)

                for (let [index, ser] of serials.entries()) {
                    finalList.push({
                        serial: ser,
                        name: gameName(entry, url, index + 1, serials.length),
                        region: gameRegion(entry, url),
                        description: entry.description,
                        releaseyear: entry.releaseyear,
                        releasemonth: entry.releasemonth,
                        releaseday: entry.releaseday,
                        developer: entry.developer,
                        publisher: entry.publisher,
                        users: entry.users,
                        genre: entry.genre,
                        analog: noAnalog.includes(databaseName) ? undefined : entry.analog,
                        rumble: entry.rumble,
                        language: entry.language,
                        perspective: entry.perspective,
                        barcode: entry.barcode
                    })
                }
            }
        }

        // Skip the DAT rather than write one that's missing a whole region.
        if (failures.some(failure => databases[databaseName].includes(failure))) {
            console.log(`Skipping ${databaseName}: a list page failed to load.`)
            continue
        }

        // Merge the games into libretro-database's DAT, keeping its curated values, and bump its version if anything changed.
        finalList = sortArray(finalList, ['name', 'serial'])
        const existing = readDat(`${databaseName}.dat`)
        const games = finalList.filter(game => game.developer || !requireDeveloper.includes(databaseName))
        let outputDat = mergeDat(existing, games)
        if (outputDat !== existing) {
            outputDat = outputDat.replace(/^\tversion "[^"]*"/m, `\tversion "${version()}"`)
        }
        writeDat(`${databaseName}.dat`, outputDat)
    }

    await browser.close()

    if (failures.length) {
        console.log(`\n${failures.length} URL(s) failed:`)
        failures.forEach(failure => console.log('  ' + failure))
        process.exitCode = 1
    }
}

module.exports = { databases, retrieveList, retrieveMeta }

if (require.main === module) {
    Promise.resolve().then(() => {
        const options = parseCli(databases, process.argv.slice(2))
        refresh = options.refresh
        return constructDats(options.databases)
    }).catch(e => {
        console.error(e.message)
        process.exitCode = 1
    })
}
