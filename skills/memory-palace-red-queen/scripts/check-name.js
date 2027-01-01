#!/usr/bin/env node
/**
 * Warns when a loaded memory is about something with a similar name to what was asked.
 *
 *     node check-name.js "Who owns Veldran?" palace.json memory-id
 *
 * It compares spelling only. Different words for different things ("strong" and
 * "eventual" consistency) are not noticed.
 */

const ENDINGS = /(?:ations?|ings?|ers?|ors?|ed|es|s|e)$/;
const stem = word => (word.length > 4
    ? word.replace(/is(?=(?:e|ed|es|ing|ers?|ations?)$)/, 'iz').replace(ENDINGS, '')  // optimise = optimize
    : word.replace(/s$/, ''));

// "Halden 2" and "orders_api" count as one name: halden-2, orders-api
function names(text) {
    const joined = String(text ?? '').toLowerCase().replace(/(\p{L}) (?=\d+\b)/gu, '$1-').replace(/_/g, '-');
    return [...new Set(joined.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [])];
}

// Number of letters to add, remove, change or swap to get from a to b
function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
    }
    return d[a.length][b.length];
}

function similar(a, b) {
    if (a.includes('-') && b.includes('-')) {
        const other = b.split('-').map(stem);
        return a.split('-').some(part => other.includes(stem(part)));
    }
    if (/\d/.test(a) && a.replace(/\d+/g, '#') === b.replace(/\d+/g, '#')) return true;
    const length = Math.min(a.length, b.length);
    if (length < 4) return false;
    return distance(a, b) <= (length < 8 ? 1 : 2);
}

function checkName(question, memory) {
    const parts = list => new Set(list.flatMap(name => [name, ...name.split('-')]).map(stem));
    // "write ahead" also counts as write-ahead, but an 8 elsewhere does not make halden-8
    const has = (set, name) => set.has(stem(name)) ||
        (!/-\d+$/.test(name) && name.split('-').every(part => set.has(stem(part))));

    const asked = names(question);
    const subject = names(memory.subject);
    const inQuestion = parts(asked);
    const inMemory = parts(names(Object.values(memory).filter(v => typeof v === 'string').join(' ')));

    for (const a of asked) {
        if (has(inMemory, a)) continue;
        for (const b of subject) {
            if (!has(inQuestion, b) && similar(a, b)) {
                return {
                    asked: a,
                    found: b,
                    warning: `The question is about "${a}", but this memory is about "${b}". They may be different things. ` +
                        `Do not answer about "${a}" from this memory. Say that no memory of "${a}" was found, and ask whether "${b}" was meant.`
                };
            }
        }
    }
    return null;
}

module.exports = { checkName };

if (require.main === module) {
    const [question, file, id] = process.argv.slice(2);
    if (!id) {
        console.error('Usage: node check-name.js "question" palace.json memory-id');
        process.exit(2);
    }
    const palace = JSON.parse(require('fs').readFileSync(file, 'utf8'));
    const memory = (palace.loci || []).flatMap(locus => locus.memories || []).find(m => m.id === id);
    if (!memory) {
        console.error(`No memory ${id} in ${file}`);
        process.exit(2);
    }
    console.log(checkName(question, memory)?.warning || 'OK: no similar but different name found');
}
