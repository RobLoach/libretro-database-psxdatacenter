/**
 * Fixes applied to the scraped title, before the region and disc suffixes are added.
 */
const titles = {
    'shell': 'Shell',
    'wheelman': 'Wheelman',
    'never dies': 'Never Dies',
    'Saga Frontier': 'SaGa Frontier',
    'Defcon 5 - Piece Has a Price': 'Defcon 5 - Peace Has a Price',
    'cold blood': 'Cold Blood',
}

/**
 * Full game names to replace, matched after the region and disc suffixes are added.
 */
const names = {
    'Arc the Lad Collection (USA) (Disc 1 of 6)': 'Arc the Lad Collection: Arc the Lad (USA)',
    'Arc the Lad Collection (USA) (Disc 2 of 6)': 'Arc the Lad Collection: Arc the Lad II (USA)',
    'Arc the Lad Collection (USA) (Disc 3 of 6)': 'Arc the Lad Collection: Arc the Lad III (USA) (Disc 1 of 2)',
    'Arc the Lad Collection (USA) (Disc 4 of 6)': 'Arc the Lad Collection: Arc the Lad III (USA) (Disc 2 of 2)',
    'Arc the Lad Collection (USA) (Disc 5 of 6)': 'Arc the Lad Collection: Arc Arena: Monster Tournament (USA)',
    'Arc the Lad Collection (USA) (Disc 6 of 6)': 'Arc the Lad Collection: The Making of Arc the Lad (USA)',
    'Capcom Generations (Europe) (Disc 1 of 4)': 'Capcom Generations - Wings of Destiny (Europe) (Disc 1)',
    'Capcom Generations (Europe) (Disc 2 of 4)': 'Capcom Generations - Chronicles of Arthur (Europe) (Disc 2)',
    'Capcom Generations (Europe) (Disc 3 of 4)': 'Capcom Generations - The First Generation (Europe) (Disc 3)',
    'Capcom Generations (Europe) (Disc 4 of 4)': 'Capcom Generations - Blazing Guns (Europe) (Disc 4)',
    'Gran Turismo 2 - The Real Driving Simulator (USA) (Disc 1 of 3)': 'Gran Turismo 2 - Arcade Mode (USA)',
    'Gran Turismo 2 - The Real Driving Simulator (USA) (Disc 2 of 3)': 'Gran Turismo 2 - Simulation Mode (USA)',
    'Gran Turismo 2 - The Real Driving Simulator (USA) (Disc 3 of 3)': 'Gran Turismo 2: Music at the Speed of Sound: The Album (USA) (Bonus PlayStation Disc)',
    "Grand Theft Auto [Director's Cut] (USA) (Disc 1 of 2)": 'Grand Theft Auto (USA)',
    "Grand Theft Auto [Director's Cut] (USA) (Disc 2 of 2)": 'Grand Theft Auto: Mission Pack #1: London 1969 (USA)',
    'Dino Crisis (USA) (Disc 1 of 2)': 'Dino Crisis (USA)',
    'Dino Crisis (USA) (Disc 2 of 2)': 'Resident Evil 3: Nemesis (USA) (Demo Disk)',
}

module.exports = {
    title: title => Object.keys(titles).reduce((output, from) => output.replace(from, titles[from]), title),
    name: name => names[name] || name,
}
