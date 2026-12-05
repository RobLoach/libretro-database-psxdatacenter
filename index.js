const { chromium } = require('playwright')
const fs = require('fs')
const pkg = require('./package.json')
const sortArray = require('sort-array')
const overrides = require('./overrides')
const { cleanTitle } = require('./lib/clean')
const { version, header, datEntry } = require('./lib/dat')
const { detailUrl, regionSuffix, applyMeta, parseDetailRows, parseListRows } = require('./lib/meta')

/**
 * Where the DATs are written.
 */
const outputDir = 'libretro-database/metadat/libretro-dats'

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
 * Retrieve meta data about the given game.
 */
async function retrieveMeta(entry, url, page) {
    if (!entry.info) {
        return entry
    }
    let gameUrl = detailUrl(url, entry.info)
    console.log(entry.name)
    console.log('  ' + gameUrl)
    await page.goto(gameUrl)
    const rows = await page.$$eval('#table19 tr, #table4 tr', rows => rows.map(row => row.innerText.split('\t')))

    let description = ''
    try {
        description = await page.$eval('#table16 td', td => td.innerText)
    }
    catch (e) {
        console.log('  Description not found.')
    }
    return applyMeta(entry, parseDetailRows(rows), description)
}

/**
 * Scrape the game entries from the given list page.
 */
async function retrieveList(url, page) {
    await page.goto(url)
    const rows = await page.$$eval('tr', rows => rows.map(row => Array.from(row.childNodes)
        .filter(child => child.nodeName == 'TD')
        .map(td => ({ html: td.outerHTML, text: td.innerText }))))
    return parseListRows(rows)
}

/**
 * Scrap information and construct the DATs.
 */
async function constructDats() {
    const browser = await chromium.launch({ headless: true })
    const page = await browser.newPage()

    // Only load the HTML documents; skip images, styles and scripts.
    await page.route('**/*', route => route.request().resourceType() === 'document' ? route.continue() : route.abort())

    for (let databaseName in databases) {
        console.log(databaseName)
        let finalList = []
        for (let url of databases[databaseName]) {
            console.log(url)
            const entries = await retrieveList(url, page)

            for (let entry of entries) {
                entry.name = cleanTitle(entry.name)
                if (entry.name === null) {
                    // TODO: Figure out what to do with defunked requests?
                    continue
                }
                let serials = entry.serial.split('\n')
                let discNum = 0
                for (let ser of serials) {
                    if (discNum == 0) {
                        entry = await retrieveMeta(entry, url, page)
                        // The detail page's title replaces the list's, so clean it again.
                        entry.name = cleanTitle(entry.name)
                    }

                    let title = entry.name + regionSuffix(url)
                    if (serials.length > 1) {
                        title += ` (Disc ${++discNum} of ${serials.length})`
                    }

                    finalList.push({
                        serial: ser,
                        name: overrides.name(title),
                        description: entry.description,
                        releaseyear: entry.releaseyear,
                        releasemonth: entry.releasemonth,
                        releaseday: entry.releaseday,
                        developer: entry.developer,
                        publisher: entry.publisher,
                        users: entry.users,
                        genre: entry.genre
                    })
                }
            }
        }

        let outputDat = header(databaseName, version(), pkg.homepage)
        finalList = sortArray(finalList, ['name', 'serial'])
        for (let entry of finalList) {
            outputDat += datEntry(entry)
        }

        fs.mkdirSync(outputDir, { recursive: true })
        fs.writeFileSync(`${outputDir}/${databaseName}.dat`, outputDat)
    }

    await browser.close()
}

module.exports = { databases, retrieveList, retrieveMeta }

if (require.main === module) {
    constructDats()
}
