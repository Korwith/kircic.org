type ProjectCategory = 'app' | 'game' | 'mod';

interface ProjectEntry {
    description: string;
    image: IconEntry;
    href: string;
    category: ProjectCategory;
    featured?: number;
    video?: string;
    background?: string;
    external_repo?: string;
    button?: string;
}

interface ProjectEntryList {
    [key: string]: ProjectEntry;
}

const Project_Data: ProjectEntryList = {
    'Wordle': {
        description: 'Recreation of Wordle. Use the clues to figure out the select word and solve the puzzle.',
        image: { icon: '../icon/wordle.png', size: '75%' },
        href: 'https://www.kircic.org/sub/wordle/game.html',
        video: '../icon/wordle_preview.mp4',
        featured: 4,
        category: 'game',
    },
    'Infinisweeper': {
        description: 'An infinite minesweeper sandbox. Just like the original minesweeper, but with proceduraly generating terrain.',
        image: { icon: '../icon/infinisweeper.png', size: '75%' },
        href: 'https://www.kircic.org/infinisweeper',
        video: '../icon/infinite_preview.mp4',
        featured: 3,
        category: 'game'
    },
    'Minesweeper': {
        description: 'Recreation of the Windows game minesweeper. Has normal and expert modes, 10x10 and 20x20.',
        image: { icon: '../icon/minesweeper.png', size: '75%' },
        href: 'https://www.kircic.org/sub/minesweeper.html',
        video: '../icon/minesweeper_preview.mp4',
        featured: 6,
        category: 'game'
    },
    '3D Viewer': {
        description: '3D File Viewer, supporting OBJ, MTL, OBJ files.',
        image: { icon: '../icon/3dviewer.svg', size: '80%' },
        href: 'https://www.kircic.org/3d/view.html',
        category: 'app'
    },
    'CompTIA Study Tool': {
        description: 'A simple study assistant for the A+ and Security+ exams with practice tests, a study quiz for ports, and a study quiz for the six troubleshooting steps.',
        image: { icon: '../icon/certification1.png', size: '105%' },
        href: 'https://www.kircic.org/exam',
        category: 'app'
    },
    'Connections': {
        description: 'Match all the groups of four like terms to solve the puzzle',
        image: { icon: '../icon/connections.svg', size: '105%' },
        href: 'https://www.kircic.org/sub/connections/game.html',
        category: 'game'
    },
    'Letter Boxed': {
        description: 'Solve the puzzle by using all letters on different sides to make words.',
        image: { icon: '../icon/letterboxed.svg', size: '105%' },
        href: 'https://www.kircic.org/sub/letter-boxed.html',
        category: 'game'
    },
    'Notilify': {
        description: 'Collaboration with Ariel Araya, a web port of the iOS application Notilify.',
        image: { icon: '../icon/notilify.png', size: '90%' },
        href: 'https://arielaraya.xyz/notilifyPWA/index.html',
        featured: 4,
        background: '../icon/notilifyweb.jpg',
        category: 'app'
    },
    'QR Generator': {
        description: 'Create custom QR codes for any text or URL',
        image: { icon: '../icon/qr.svg', size: '85%' },
        href: 'https://www.kircic.org/qr/gen.html',
        category: 'app'
    },
    'Snake': {
        description: 'Collect apples without running into the edge or yourself.',
        image: { icon: '../icon/snake.png', size: '80%' },
        href: 'https://www.kircic.org/sub/snake/game.html',
        category: 'game'
    },
    'Stock Tracker': {
        description: 'Provides real time stock graphs and detailed statistics about the market.',
        image: { icon: '../icon/stock.svg', size: '90%' },
        href: 'https://finance.kircic.org/#news',
        background: '../icon/stocktracker.jpg',
        featured: 1,
        category: 'app',
        external_repo: 'stock-watch'
    },
    'Word Hunt': {
        description: 'Swipe the letters together to create words.',
        image: { icon: '../icon/wordhunt.png', size: '76%' },
        href: 'https://www.kircic.org/wordhunt',
        category: 'app',
    },
    'File Explorer': {
        description: 'Uses the File System Access API to let you view and edit your local files.',
        image: { icon: '../icon/openfolder.svg', size: '77%' },
        href: 'https://files.kircic.org',
        video: '../icon/files_preview.mp4',
        featured: 2,
        category: 'app',
        external_repo: 'file-manager',
    },
    'Legacy Tabs': {
        description: 'Classic pre-2018 Chrome tabs for Firefox and every Gecko fork, installed with a single script.',
        image: { icon: '../icon/globe.svg', size: '75%' },
        href: 'https://github.com/Korwith/Legacy-Chrome-Tabs',
        background: '../icon/legacychrometabs.jpg',
        category: 'app',
        button: 'GitHub',
    },
    'Kirmod': {
        description: 'Performance and quality of life mod for Minecraft Beta 1.7.3 through 1.7.10.',
        image: { icon: '../icon/cube.svg', size: '80%' },
        href: 'https://github.com/Korwith/Kirmod',
        category: 'mod',
        button: 'GitHub',
    },
    'Kirmod Extras': {
        description: 'Plugin for Kirmod that adds extra features, including the Recipe Book.',
        image: { icon: '../icon/plugin.svg', size: '75%' },
        href: 'https://github.com/Korwith/Kirmod-Extras',
        category: 'mod',
        button: 'GitHub',
    },
    'Storage Spaces': {
        description: 'Kirmod plugin: name areas of your world that hold chests and see what is stored in them.',
        image: { icon: '../icon/plugin.svg', size: '75%' },
        href: 'https://github.com/Korwith/Storage-Spaces',
        category: 'mod',
        button: 'GitHub',
    },
    'MCPCommit': {
        description: 'Shared GitHub Action that decompiles, patches, and builds Minecraft mods straight from a repo.',
        image: { icon: '../icon/code.svg', size: '80%' },
        href: 'https://github.com/Korwith/MCPCommit',
        category: 'mod',
        button: 'GitHub',
    }
};
