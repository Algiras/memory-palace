/**
 * Times lib/storage-adapter.js with JSON and with SQLite on the palaces of the skill.
 *
 *     npm install better-sqlite3 && node adapter-benchmark.js
 *
 * Prints the results and saves them in adapter-benchmark-results.json.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { StorageAdapter } = require('../../lib/storage-adapter');

const PALACES = path.join(__dirname, '../../skills/memory-palace-red-queen/palaces');
const median = times => Number(times.sort((a, b) => a - b)[times.length >> 1].toPrecision(3));

async function quietly(run) {
    const log = console.log;
    console.log = () => {};
    try { return await run(); } finally { console.log = log; }
}

async function measure(backend) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'adapter-'));
    fs.cpSync(PALACES, dir, { recursive: true });
    const open = async () => quietly(() => new StorageAdapter({
        backend,
        embeddings: { enabled: false },
        performance: { indexing: true, caching: false },
        sqlite: { enabled: true, dbPath: path.join(dir, 'palace.db'), walMode: true, busyTimeout: 5000 },
        paths: { global: dir, project: dir }
    }).initialize());

    (await open()).close(); // the first start copies JSON to SQLite
    const openTimes = [];
    for (let i = 0; i < 10; i++) {
        const start = performance.now();
        const storage = await open();
        openTimes.push(performance.now() - start);
        storage.close();
    }

    const storage = await open();
    const memories = await storage.getAllMemories();
    const time = async query => {
        const samples = [];
        for (let s = 0; s < 10; s++) {
            const start = performance.now();
            for (let i = 0; i < 300; i++) await query(memories[i % memories.length]);
            samples.push((performance.now() - start) / 300);
        }
        return median(samples);
    };
    const text = 'cache consistency';
    const result = {
        memories: memories.length,
        openMs: median(openTimes),
        topicMs: await time(m => storage.getByTopic(m.subject)),
        textSearchMs: await time(() => storage.search(text)),
        textSearchFound: (await storage.search(text)).length,
        idMs: await time(m => storage.getMemory(m.id))
    };
    storage.close();
    const files = backend === 'sqlite' ? ['palace.db']
        : JSON.parse(fs.readFileSync(path.join(dir, 'palace-registry.json'), 'utf8')).palaces.map(p => p.file);
    result.kilobytes = Math.round(files.reduce((sum, f) => sum + fs.statSync(path.join(dir, f)).size, 0) / 1024);
    fs.rmSync(dir, { recursive: true });
    return result;
}

(async () => {
    const results = { json: await measure('json'), sqlite: await measure('sqlite') };
    console.table(results);
    fs.writeFileSync(path.join(__dirname, 'adapter-benchmark-results.json'), JSON.stringify(results, null, 2) + '\n');
})();
