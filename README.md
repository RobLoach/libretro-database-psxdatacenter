# libretro-database-psxdatacenter

[PlayStation Datacenter](https://psxdatacenter.com/) scraper for [libretro-database](https://github.com/libretro/libretro-database).

It adds games to libretro-database's Sony - PlayStation, PlayStation 2 and PlayStation Portable DATs in `libretro-database/metadat`. For the PlayStation, it also adds the games with analog and vibration support to `metadat/analog` and `metadat/rumble`.

libretro-database curates these DATs by hand, so their existing entries are kept as they are, and only games with new serials are added. PlayStation 2 games are only added when they have a developer.

## Install

Requires [Node.js](https://nodejs.org/) 20.4 or later.

```
git submodule update --init
npm install
npx playwright install chromium
```

## Usage

Scrape everything (this loads thousands of pages and takes hours):

```
npm run scrape
```

Or scrape some databases or regions (`usa`, `japan`, `europe`). Note that a region filter writes a DAT with only those regions:

```
npm run scrape -- "Sony - PlayStation"
npm run scrape -- "Sony - PlayStation 2" --region japan
```

Downloaded pages are cached in `cache/`, so later runs only fetch what's new. Use `--refresh` to download everything again:

```
npm run scrape -- --refresh
```

Pages that fail to load are retried, then listed at the end and the command exits non-zero. A database whose list page fails is not written.

Title fixes live in `overrides.js`.

## Updating libretro-database

1. Update the submodule, so new games are added to the latest DATs: `git submodule update --remote libretro-database`
2. Run the scrape
3. Review the added games with `git -C libretro-database diff`
4. Open a pull request to [libretro-database](https://github.com/libretro/libretro-database)

## Tests

```
npm test
```
