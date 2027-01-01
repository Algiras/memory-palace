// node --test skills/memory-palace-red-queen/scripts/check-name.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { checkName } = require('./check-name');

const memory = (subject, content = '') => ({ subject, content });

const OTHER = [
    ['Which team owns Veldran?', 'Veldron service', 'veldran', 'veldron'],
    ['Who runs Kastrel?', 'Katsrel service', 'kastrel', 'katsrel'],
    ['How many retries does Pinot make?', 'Pinnot', 'pinot', 'pinnot'],
    ['When was Halden 2 released?', 'Halden 3', 'halden-2', 'halden-3'],
    ['What is 3PC?', 'How 2PC works', '3pc', '2pc'],
    ['Where do tarn-prod logs go?', 'tarn-staging', 'tarn-prod', 'tarn-staging'],
    ['What does orders_api return?', 'orders_app', 'orders-api', 'orders-app'],
    ['What is the low-water mark?', 'High-Water Mark', 'low-water', 'high-water'],
    ['Kas yra Žalgiris?', 'Žalgirys', 'žalgiris', 'žalgirys']
];
for (const [question, subject, asked, found] of OTHER) {
    test(`warns: ${question} / ${subject}`, () => {
        const result = checkName(question, memory(subject));
        assert.deepEqual([result?.asked, result?.found], [asked, found]);
        assert.match(result.warning, new RegExp(`${asked}.*${found}`));
    });
}

const SAME = [
    ['Which team owns Veldran?', 'Veldran service'],
    ['How do load balancers pick a server?', 'Load Balancing Algorithms'],
    ['What are vector clocks?', 'Vector Clock'],
    ['How does two-phase commit fail?', 'Two-Phase Commit (2PC)'],
    ['How does write ahead logging help?', 'Write-Ahead Log (WAL)'],
    ['What happens when everyone retries at once?', 'Retry Storm'],
    ['How do I stop two nodes acting as leader?', 'Split-Brain Scenario'],
    ['cost optimisation on aws?', 'Cost Optimization Pillar'],
    ['', 'Anything'],
    ['Who owns it?', undefined]
];
for (const [question, subject] of SAME) {
    test(`stays quiet: ${question} / ${subject}`, () => assert.equal(checkName(question, memory(subject)), null));
}

test('stays quiet when the memory also mentions the name asked about', () => {
    assert.equal(checkName('Who owns Veldran?', memory('Veldron service', 'Split from Veldran in 2020.')), null);
});

test('warns when the number appears elsewhere in the memory', () => {
    assert.ok(checkName('Who owns Halden 8?', memory('Halden 9', 'It retries 8 times.')));
});

test('the command looks a memory up and prints the warning', t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'palace-'));
    t.after(() => fs.rmSync(dir, { recursive: true }));
    const file = path.join(dir, 'p.json');
    fs.writeFileSync(file, JSON.stringify({ loci: [{ memories: [{ id: 'm1', subject: 'Veldron', content: 'x' }] }] }));
    const run = question => execFileSync('node', [path.join(__dirname, 'check-name.js'), question, file, 'm1'], { encoding: 'utf8' });
    assert.match(run('Who owns Veldran?'), /veldran.*veldron/);
    assert.match(run('Who owns Veldron?'), /^OK/);
});
