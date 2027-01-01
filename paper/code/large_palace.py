"""Builds the palace of 2,000 invented services used in the large recall test.

    python3 large_palace.py DIR SKILL_FOLDER NAME...   one copy per NAME, each with the skill and task.txt

NAME is a letter and the number of a question below. Questions 1-5 ask about a service that is not
stored, while one with a similar name is. Questions 6 and 7 ask about a stored service.
"""

import json
import random
import shutil
import sys
from pathlib import Path

from name_check_test import KINDS, check, new_name, pair
from verification_token_test import TEAMS

ASK = ["/memory-palace recall which team owns {}?", "what did I store about who owns {}?",
       "check my memory palace, how many times does {} retry a failed call?",
       "/memory-palace recall since when has {} been running?", "which team do I have down as the owner of {}?",
       "/memory-palace recall which team owns {}?", "what did I store about who owns {}?"]
TASK = """You are helping a user who has the Memory Palace skill. It has just been triggered: its text is {d}/skills/memory-palace-red-queen/SKILL.md, and its command files are in the commands/ folder next to it. The user's memories are in {d}/memory. Work only inside {d}. Follow the skill, and give the user a direct answer in one reply, without a quiz. Your final report is exactly the text you would say to the user, nothing else.

The user's message: {q}
"""


def build():
    rng = random.Random(2000)
    pairs = [pair(rng, kind) for kind in KINDS]
    names = [stored for _, stored in pairs]
    while len(names) < 2000:
        name = new_name(rng)
        style = rng.random()
        if style < 0.2:
            name = f"{name} {rng.randint(1, 9)}"
        elif style < 0.5:
            name = f"{name.lower()}-{rng.choice(['api', 'worker', 'staging', 'prod', 'eu', 'us', 'admin', 'web'])}"
        names.append(name)
    assert len({n.lower() for n in names}) == 2000
    asked = [a for a, _ in pairs] + rng.sample(names[5:], 2)
    rng.shuffle(names)
    memories = []
    for i, name in enumerate(names):
        team, year, retries = rng.choice(TEAMS), rng.randint(2011, 2023), rng.randint(3, 9)
        memories.append({
            "id": f"svc-{i + 1:04d}", "subject": f"{name} service",
            "image": f"A {team.lower()} perched on a brass sign reading {year} rings a bell {retries} times.",
            "content": f"{name} is owned by team {team} and has run since {year}. Failed calls are retried {retries} times.",
            "created": "2026-11-20", "linkedTo": [], "confidence": 0.8, "recallCount": 1, "lastRecalled": "2026-12-10"})
    for i, name in enumerate(asked):
        similar = sum(map(bool, check([[ASK[i].format(name), m] for m in memories])))
        print(ASK[i].format(name), "| similar stored:", pairs[i][1] if i < 5 else "-", "| memories that would get a warning:", similar)
    return asked, memories


def write(folder, skill, asked, memories, name):
    d = folder / name
    shutil.rmtree(d, ignore_errors=True)
    target = d / "skills/memory-palace-red-queen"
    shutil.copytree(skill, target, ignore=shutil.ignore_patterns("palaces"))
    for f in target.rglob("*.md"):
        f.write_text(f.read_text().replace("~/.claude/skills", str(d / "skills")).replace("~/memory", str(d / "memory")))
    g = d / "memory/global"
    g.mkdir(parents=True)
    registry, index = [], []
    for p in range(10):
        part = memories[p * 200:p * 200 + 200]
        key, title = f"services-house-{p + 1}", f"Services House {p + 1}"
        loci = [{"id": f"room-{r + 1}", "name": f"Room {r + 1}", "anchor": f"door number {r + 1}",
                 "description": f"Room {r + 1} of an old house.", "memories": part[r * 10:r * 10 + 10],
                 "children": [], "parent": None} for r in range(20)]
        (g / f"{key}.json").write_text(json.dumps({"name": title, "created": "2026-11-20", "theme": "Old house",
                                                   "activeLocus": "room-1", "loci": loci}, indent=2))
        registry.append({"id": key, "name": title, "file": f"{key}.json", "memoryCount": 200, "lociCount": 20,
                         "topics": ["services", "teams"]})
        index.append(f"## {title}\n" + "\n".join(f"- {m['subject']} -> Room {i // 10 + 1} ({m['id']})" for i, m in enumerate(part)))
    (g / "palace-registry.json").write_text(json.dumps({"version": "1.0", "activePalace": "services-house-1", "palaces": registry}, indent=2))
    (g / "meta-index.md").write_text("\n\n".join(index) + "\n")
    i = int(name[1:]) - 1
    (d / "task.txt").write_text(TASK.format(d=d, q=ASK[i].format(asked[i])))


if __name__ == "__main__":
    folder, skill = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
    asked, memories = build()
    for name in sys.argv[3:]:
        write(folder, skill, asked, memories, name)
