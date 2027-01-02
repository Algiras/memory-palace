#!/usr/bin/env node
/**
 * Integration test: installs the skill into an empty home folder and uses it there.
 *
 *     node red-queen-integration-test.js
 */

const test = require('node:test');
const assert = require('node:assert');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { StorageAdapter } = require('./lib/storage-adapter');

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'memory-palace-'));
const skill = path.join(home, '.claude/skills/memory-palace-red-queen');
const palaces = path.join(skill, 'palaces');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

test.before(() => {
  execFileSync(process.execPath, [path.join(__dirname, 'bin/cli.js'), 'install', '--silent'], { env: { ...process.env, HOME: home, USERPROFILE: home } });
});
test.after(() => fs.rmSync(home, { recursive: true, force: true }));

test('the installer copies every file of the skill and creates the memory folders', () => {
  const files = dir => fs.readdirSync(dir, { recursive: true }).map(String).sort();
  assert.deepStrictEqual(files(skill), files(path.join(__dirname, 'skills/memory-palace-red-queen')));
  assert.ok(fs.existsSync(path.join(home, 'memory/global')));
  assert.ok(fs.existsSync(path.join(home, 'memory/project')));
});

test('every listed command has instructions, and every instruction is listed', () => {
  const files = fs.readdirSync(path.join(skill, 'commands')).map(f => path.basename(f, '.md')).sort();
  const listed = new Set([...fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8').matchAll(/^\| `\/memory-palace ([a-z-]+)/gm)].map(m => m[1]));
  assert.deepStrictEqual([...listed].sort(), files);
  assert.deepStrictEqual(Object.keys(read(path.join(skill, 'claude-plugin.json')).commands).sort(), files);
  for (const { handler } of Object.values(read(path.join(__dirname, 'claude-plugin.json')).commands)) assert.ok(fs.existsSync(path.join(__dirname, handler)), handler);
  for (const doc of ['README.md', 'DOCS.md', 'docs/src/pages/getting-started.html']) {
    for (const [, name] of fs.readFileSync(path.join(__dirname, doc), 'utf8').matchAll(/\/memory-palace ([a-z][a-z-]*)/g)) {
      assert.ok(files.includes(name), `${doc} mentions ${name}`);
    }
  }
});

test('the registry matches the palaces', () => {
  for (const entry of read(path.join(palaces, 'palace-registry.json')).palaces) {
    const { loci } = read(path.join(palaces, entry.file));
    assert.strictEqual(loci.length, entry.lociCount, `${entry.file}: loci`);
    assert.strictEqual(loci.flatMap(l => l.memories).length, entry.memoryCount, `${entry.file}: memories`);
  }
});

test('every memory is complete and has its own id', () => {
  const seen = new Set();
  for (const { file } of read(path.join(palaces, 'palace-registry.json')).palaces) {
    const palace = read(path.join(palaces, file));
    assert.ok(palace.loci.some(l => l.id === palace.activeLocus), `${file}: active locus`);
    for (const m of palace.loci.flatMap(l => l.memories)) {
      for (const field of ['id', 'subject', 'image', 'content']) assert.ok(m[field], `${file} ${m.id}: ${field}`);
      assert.ok(!seen.has(m.id), `${m.id} is used twice`);
      seen.add(m.id);
    }
  }
});

test('the installed name check warns about a similar name only', () => {
  const file = path.join(home, 'memory/global/services.json');
  fs.writeFileSync(file, JSON.stringify({ loci: [{ memories: [{ id: 'svc-1', subject: 'orders-api service', content: 'orders-api is owned by team Kestrel.' }] }] }));
  const check = question => spawnSync(process.execPath, [path.join(skill, 'scripts/check-name.js'), question, file, 'svc-1'], { encoding: 'utf8' }).stdout;
  assert.match(check('who owns orders-worker?'), /Do not answer/);
  assert.match(check('who owns orders-api?'), /^OK/);
  fs.rmSync(file);
});

test('the storage adapter finds a memory in the installed palaces', async () => {
  const storage = new StorageAdapter({
    backend: 'json',
    embeddings: { enabled: false },
    paths: { global: palaces, project: path.join(home, 'memory/project') }
  });
  await storage.initialize();
  const expected = read(path.join(palaces, 'system-design-citadel.json')).loci[0].memories[0];
  const results = await storage.search(expected.subject);
  assert.ok(results.some(r => r.id === expected.id), `"${expected.subject}" was not found`);
  storage.close();
});
