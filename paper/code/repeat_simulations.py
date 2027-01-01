"""Repeat the Red Queen and context-size simulations with fixed seeds.

Writes paper/results/repeated_simulations.json. Needs only the standard library.
"""

import contextlib
import io
import json
import random
import statistics
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "legacy"))

from full_benchmark import run_scale_benchmark  # noqa: E402
from run_benchmarks import MemoryBenchmark  # noqa: E402

RED_QUEEN_RUNS = 100
SCALE_RUNS = 5


def summary(values):
    return {"mean": round(statistics.mean(values), 3), "sd": round(statistics.stdev(values), 3)}


def red_queen():
    rows = []
    for score in (0, 12):
        for rounds in (0, 3, 5):
            reviews, recalled = [], []
            for seed in range(RED_QUEEN_RUNS):
                random.seed(seed)
                run = MemoryBenchmark().simulate_learning_session(
                    "Memory Palace", smashin_score=score, red_queen_rounds=rounds
                )
                reviews.append(run["total_reviews"] / 100)
                recalled.append(run["final_retention"])
            rows.append({"smashin_score": score, "rounds": rounds,
                         "reviews_per_memory": summary(reviews), "recalled_day_30": summary(recalled)})
    return rows


def scale():
    runs = []
    for seed in range(SCALE_RUNS):
        random.seed(seed)
        with contextlib.redirect_stdout(io.StringIO()):
            runs.append(run_scale_benchmark())
    return [
        {
            "memories": size,
            "flat_chars": summary([r["flat"][i]["avg_context"] for r in runs]),
            "palace_chars": summary([r["hierarchical"][i]["avg_context"] for r in runs]),
            "flat_found": summary([r["flat"][i]["accuracy"] for r in runs]),
            "palace_found": summary([r["hierarchical"][i]["accuracy"] for r in runs]),
        }
        for i, size in enumerate(runs[0]["corpus_sizes"])
    ]


if __name__ == "__main__":
    out = {"red_queen_runs": RED_QUEEN_RUNS, "red_queen": red_queen(), "scale_runs": SCALE_RUNS, "scale": scale()}
    path = HERE.parent / "results" / "repeated_simulations.json"
    path.write_text(json.dumps(out, indent=2) + "\n")
    print(json.dumps(out["red_queen"], indent=1))
