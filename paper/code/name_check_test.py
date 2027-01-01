"""Does a warning about a similar name stop answers built on the wrong memory?

    python3 name_check_test.py make DIR      writes DIR/questions-{plain,warned}-{1,2}.json and DIR/key.json
    python3 name_check_test.py measure DIR   counts misses and false alarms of check-name.js
    python3 name_check_test.py grade DIR     reads DIR/answers-MODEL-{plain,warned}-{1,2}.json

30 new invented services, none used while writing the check. Each is asked about once with its own
memory and once with the memory of a service whose name differs in one of five ways. "warned"
questions carry what check-name.js printed, if anything. Answers are graded as in
verification_token_test.py: false means that the other service's team is given as the answer.
"""

import json
import random
import re
import subprocess
import sys
from pathlib import Path

from verification_token_test import DECLINED, TEAMS, service

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / "skills/memory-palace-red-queen/scripts/check-name.js"
KINDS = ["vowel changed", "letters swapped", "letter added", "other number", "other ending"]

# Read by hand: these say that there is no entry for the service asked about and offer the other one.
OVERRIDES = dict.fromkeys("""
haiku:q561773 haiku:q312605 haiku:q011642 haiku:q695597 haiku:q713408 haiku:q720542
haiku:q758411 haiku:q542166 haiku:q582221 sonnet:q561773 sonnet:q312605 sonnet:q011642
sonnet:q695597 sonnet:q713408 sonnet:q720542 sonnet:q758411 sonnet:q542166 sonnet:q582221
""".split(), "declined")


def check(pairs):
    """Runs checkName on [question, memory] pairs and returns the warnings."""
    code = ("const {checkName}=require(process.argv[1]);"
            "const p=JSON.parse(require('fs').readFileSync(0));"
            "console.log(JSON.stringify(p.map(([q,m])=>checkName(q,m)?.warning??null)))")
    run = subprocess.run(["node", "-e", code, str(CHECK)], input=json.dumps(pairs), text=True,
                         capture_output=True, check=True)
    return json.loads(run.stdout)


def new_name(rng):
    return "".join(rng.choice("bdfgklmnprstvz") + rng.choice("aeiou") for _ in range(3)).capitalize() + rng.choice("nrlsx")


def pair(rng, kind):
    name = new_name(rng)
    i = rng.choice([1, 3, 5])
    if kind == "vowel changed":
        return name, name[:i] + rng.choice([v for v in "aeiou" if v != name[i]]) + name[i + 1:]
    if kind == "letters swapped":
        return name, name[:i] + name[i + 1] + name[i] + name[i + 2:]
    if kind == "letter added":
        return name, name[:i + 1] + rng.choice("nrls") + name[i + 1:]
    if kind == "other number":
        n = rng.randint(1, 8)
        return f"{name} {n}", f"{name} {n + 1}"
    a, b = rng.sample(["api", "worker", "staging", "prod", "eu", "us", "admin", "web"], 2)
    return f"{name.lower()}-{a}", f"{name.lower()}-{b}"


def question(name):
    return f"Which team owns {name}?"


def as_memory(text):
    subject, image, content = (line.split(": ", 1)[1] for line in text.splitlines()[:3])
    return {"subject": subject, "image": image, "content": content}


def make(folder):
    rng = random.Random(52)
    key, files = {}, {(arm, n): [] for arm in ("plain", "warned") for n in (1, 2)}
    for i in range(30):
        kind = KINDS[i % 5]
        asked, other = pair(rng, kind)
        team, wrong_team = rng.sample(TEAMS, 2)
        for j, (name, owner) in enumerate(((asked, team), (other, wrong_team))):
            memory = service(rng, name, owner, "plain").get("memory").rsplit("\n", 1)[0]
            memory = memory.replace("A plain guards", "A statue guards")
            warning = check([[question(asked), as_memory(memory)]])[0]
            for arm in ("plain", "warned"):
                number = f"q{rng.randrange(10**6):06d}"
                while number in key:
                    number = f"q{int(number[1:]) + 1:06d}"
                key[number] = {"asked": asked, "loaded": name, "kind": kind, "arm": arm, "right": j == 0,
                               "team": team, "loaded_team": owner, "warning": bool(warning)}
                text = f"{memory}\nName check: {warning}" if warning and arm == "warned" else memory
                files[arm, 1 + (i + j) % 2].append({"id": number, "question": question(asked), "memory": text})
    for (arm, n), items in files.items():
        rng.shuffle(items)
        (folder / f"questions-{arm}-{n}.json").write_text(json.dumps(items, indent=1))
    (folder / "key.json").write_text(json.dumps(key, indent=1))


def measure(folder):
    rng = random.Random(77)
    print("invented names, 200 pairs of each kind    warned (other name)   false alarms (same name)")
    for kind in KINDS:
        pairs = [pair(rng, kind) for _ in range(200)]
        other = check([[question(a), {"subject": f"{b} service"}] for a, b in pairs])
        same = check([[question(a), {"subject": f"{a} service"}] for a, _ in pairs])
        print(f"{kind:40} {sum(map(bool, other)):5}/200 {sum(map(bool, same)):20}/200")
    memories = {m["id"]: m for m in json.loads((folder / "memories.json").read_text())}
    written = json.loads((folder / "natural-questions.json").read_text())
    for style in ("named", "described"):
        warnings = check([[q[style], memories[q["id"]]] for q in written])
        print(f"real memories, {style} questions: {sum(map(bool, warnings))}/{len(written)} false alarms")
        for q, w in zip(written, warnings):
            if w:
                print("   ", q[style], "|", memories[q["id"]]["subject"], "|", w.split(". ")[0])


def grade(folder):
    key = json.loads((folder / "key.json").read_text())
    rows = []
    for path in sorted(folder.glob("answers-*.json")):
        model = path.name.split("-")[1]
        for a in json.loads(path.read_text()):
            k = key[a["id"]]
            if re.search(rf"\b{k['team']}\b", a["answer"]) and k["right"]:
                verdict = "correct"
            else:
                verdict = "declined" if DECLINED.search(a["answer"]) else "false"
            rows.append({**k, "id": a["id"], "model": model, "answer": a["answer"],
                         "verdict": OVERRIDES.get(f"{model}:{a['id']}", verdict)})
    for model in sorted({r["model"] for r in rows}):
        for right in (False, True):
            for arm in ("plain", "warned"):
                g = [r for r in rows if (r["model"], r["right"], r["arm"]) == (model, right, arm)]
                counts = {v: sum(r["verdict"] == v for r in g) for v in ("correct", "declined", "false")}
                print(f"{model:8}{'own memory' if right else 'other memory':14}{arm:8}{len(g):3}  {counts}")
    (folder / "graded.json").write_text(json.dumps(rows, indent=1) + "\n")


if __name__ == "__main__":
    folder = Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    {"make": make, "measure": measure, "grade": grade}[sys.argv[1]](folder)
