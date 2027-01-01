const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { OptimizedPalace } = require('./optimizations');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'palace-test-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const source = path.join(__dirname, '../../skills/memory-palace-red-queen/palaces/system-design-citadel.json');
fs.copyFileSync(source, path.join(dir, 'citadel.json'));
const original = JSON.parse(fs.readFileSync(source, 'utf8'));
const open = async () => new OptimizedPalace({ basePath: dir }).load('citadel');

test('a compressed copy of a lazily loaded palace is complete', async () => {
    const { path: file } = await (await open()).saveCompressed();
    assert.deepStrictEqual((await new OptimizedPalace().loadCompressed(file)).palaceData, original);
});

test('saving a lazily loaded palace over its own file keeps every memory', async () => {
    await (await open()).streamSave();
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'citadel.json'), 'utf8')), original);
});

test('a memory in a locus that is not loaded can be found', async () => {
    const palace = await open();
    const memory = original.loci.find(l => l.id !== original.activeLocus && l.memories.length).memories[0];
    assert.strictEqual(palace.getMemoryById(memory.id).content, memory.content);
    assert.strictEqual(palace.queryByTopic(memory.subject)[0].memory.id, memory.id);
});

test('a locus loads from the palace, and from chunks once they exist', async () => {
    const locus = original.loci.find(l => l.id !== original.activeLocus && l.memories.length);
    assert.deepStrictEqual((await (await open()).loadLocus(locus.id)).memories, locus.memories);
    await (await open()).createChunks();
    assert.deepStrictEqual((await (await open()).loadLocus(locus.id)).memories, locus.memories);
});
