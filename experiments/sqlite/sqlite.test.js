// npm install --no-save better-sqlite3 && node --test experiments/sqlite/sqlite.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { MemoryPalaceStorage, MigrationHelper } = require('./storage');
const { StorageAdapter, DEFAULT_CONFIG } = require('../../lib/storage-adapter');

const PALACES = path.join(__dirname, '../../skills/memory-palace-red-queen/palaces');

function folder(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'palace-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    return dir;
}

function open(t) {
    const storage = new MemoryPalaceStorage(path.join(folder(t), 'palace.db')).initialize();
    t.after(() => storage.close());
    const palace = storage.createPalace({ name: 'Test' });
    const locus = storage.createLocus({ palaceId: palace.id, name: 'Door' });
    const add = (subject, content) => storage.createMemory({ locusId: locus.id, subject, content });
    return { storage, palace, locus, add };
}

const ids = rows => rows.map(r => r.id);
const indexIsSound = storage =>
    storage.db.exec("INSERT INTO memories_fts(memories_fts, rank) VALUES('integrity-check', 1)");

test('opens a new database and opens it again', t => {
    const file = path.join(folder(t), 'palace.db');
    for (let i = 0; i < 2; i++) new MemoryPalaceStorage(file).initialize().close();
});

test('search follows added, changed and deleted memories', t => {
    const { storage, add } = open(t);
    const memory = add('Magna Carta', 'Signed in 1215');
    assert.deepEqual(ids(storage.searchMemories('magna')), [memory.id]);
    storage.updateMemory(memory.id, { content: 'Sealed at Runnymede' });
    assert.equal(storage.searchMemories('signed').length, 0);
    assert.equal(storage.searchMemories('runnymede').length, 1);
    storage.updateMemory(memory.id, { confidence: 0.4 });
    indexIsSound(storage);
    storage.deleteMemory(memory.id);
    assert.equal(storage.searchMemories('magna').length, 0);
    indexIsSound(storage);
});

test('search accepts punctuation and accents', t => {
    const { storage, add } = open(t);
    const memory = add("What's 2PC?", 'Žalgiris "write-ahead" log');
    for (const q of ["what's 2PC?", 'zalgiris', 'write-ahead', '"write', 'log']) {
        assert.deepEqual(ids(storage.searchMemories(q)), [memory.id], q);
    }
    assert.deepEqual(storage.searchMemories(' ?! '), []);
});

test('search still matches after optimize', t => {
    const { storage, add } = open(t);
    const gone = add('First', 'alpha');
    const kept = add('Second', 'beta');
    storage.deleteMemory(gone.id);
    storage.optimize();
    assert.deepEqual(ids(storage.searchMemories('beta')), [kept.id]);
    indexIsSound(storage);
});

test('the memory count follows deletes', t => {
    const { storage, palace, locus, add } = open(t);
    add('A', 'a');
    const b = add('B', 'b');
    assert.equal(storage.getPalace(palace.id).memory_count, 2);
    storage.deleteMemory(b.id);
    assert.equal(storage.getPalace(palace.id).memory_count, 1);
    storage.deleteLocus(locus.id);
    assert.equal(storage.getPalace(palace.id).memory_count, 0);
    indexIsSound(storage);
});

test('a review sets when the memory is due', t => {
    const { storage, add } = open(t);
    const memory = add('A', 'a');
    storage.updateMemory(memory.id, { confidence: 0.5 });
    assert.equal(storage.getDueReviews().length, 1);
    storage.createReview({ memoryId: memory.id, success: true, confidenceBefore: 0.5, confidenceAfter: 0.9 });
    assert.equal(storage.getDueReviews().length, 0);
    assert.equal(storage.getMemory(memory.id).recall_count, 1);
});

test('fromJSON keeps memories in their loci', t => {
    const { storage } = open(t);
    const result = MigrationHelper.fromJSON(storage, {
        palaces: [{ id: 'p', name: 'Old' }],
        loci: [{ id: 'l', palaceId: 'p', name: 'Hall' }],
        memories: [{ id: 'm', locusId: 'l', subject: 'Topic', content: 'Fact' }]
    });
    assert.deepEqual(result, { palaces: 1, loci: 1, memories: 1, errors: [] });
    const [found] = storage.searchMemories('fact');
    assert.equal(found.locus_name, 'Hall');
    assert.equal(found.palace_name, 'Old');
});

test('the benchmark runs', async t => {
    const { storage } = open(t);
    const { comparison } = await storage.benchmark();
    for (const value of Object.values(comparison)) assert.ok(Number.isFinite(parseFloat(value)), value);
});

function adapter(global, backend) {
    return new StorageAdapter({
        ...DEFAULT_CONFIG,
        backend,
        sqlite: { ...DEFAULT_CONFIG.sqlite, dbPath: path.join(global, 'palace.db') },
        embeddings: { ...DEFAULT_CONFIG.embeddings, enabled: false },
        paths: { global, project: global }
    });
}

async function started(t, global, backend = 'sqlite') {
    const a = adapter(global, backend);
    await a.initialize();
    t.after(() => a.close());
    return a;
}

test('the adapter holds the same memories in SQLite as in JSON', async t => {
    const global = folder(t);
    fs.cpSync(PALACES, global, { recursive: true });
    const json = await started(t, global, 'json');
    const sqlite = await started(t, global);
    const expected = await json.getAllMemories();
    assert.ok(expected.length > 50);
    const actual = await sqlite.getAllMemories();
    assert.deepEqual(ids(actual).sort(), ids(expected).sort());
    const byId = new Map(actual.map(m => [m.id, m]));
    for (const m of expected) {
        assert.equal(byId.get(m.id).content, m.content);
        assert.equal(byId.get(m.id).palace_id, m.palaceId);
    }
});

test('the adapter searches, also inside one palace', async t => {
    const global = folder(t);
    fs.cpSync(PALACES, global, { recursive: true });
    const a = await started(t, global);
    const [best] = await a.search("What's consistent hashing?");
    assert.match(best.subject, /consistent hashing/i);
    const inside = await a.search('consistent hashing', { palaceId: best.palace_id });
    assert.ok(ids(inside).includes(best.id));
    assert.deepEqual(await a.search('consistent hashing', { palaceId: 'nowhere' }), []);
});

test('the adapter warns about a similar name', async t => {
    const global = folder(t);
    fs.writeFileSync(path.join(global, 'palace-registry.json'), JSON.stringify({ palaces: [{ id: 'a' }] }));
    fs.writeFileSync(path.join(global, 'a.json'), JSON.stringify({
        loci: [{ id: 'l', memories: [{ id: '1', subject: 'Veldron owner', content: 'Team Bison' }] }]
    }));
    const a = await started(t, global);
    assert.match((await a.search('Veldran owner'))[0].nameWarning, /veldran.*veldron/);
    assert.equal((await a.search('Veldron owner'))[0].nameWarning, null);
});

test('the adapter picks up changes in the JSON files', async t => {
    const global = folder(t);
    const write = memories => {
        fs.writeFileSync(path.join(global, 'palace-registry.json'), JSON.stringify({ palaces: [{ id: 'a' }, { id: 'b' }] }));
        for (const id of ['a', 'b']) {
            fs.writeFileSync(path.join(global, `${id}.json`), JSON.stringify({
                name: id, loci: [{ id: 'entrance', name: 'Entrance', memories: memories[id] }]
            }));
        }
    };
    const m = (id, subject) => ({ id, subject, content: `${subject} text` });
    write({ a: [m('1', 'apple')], b: [m('2', 'banana')] });
    const first = await started(t, global);
    assert.equal((await first.getMemory('1')).palace_id, 'a');
    write({ a: [m('3', 'cherry')], b: [m('2', 'blueberry')] });
    const second = await started(t, global);
    assert.deepEqual(ids(await second.getAllMemories()).sort(), ['2', '3']);
    assert.equal((await second.search('blueberry')).length, 1);
    assert.equal((await second.search('banana')).length, 0);
});
